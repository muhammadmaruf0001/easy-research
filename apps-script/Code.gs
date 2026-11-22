/**
 * Easy Research — Google Apps Script integration (free, runs under the founder's Google account).
 *
 * What it does
 *  - Receives JSON from the Cloudflare Worker (enrollments and contact inquiries).
 *  - Upserts rows in the private Google Sheet, keyed by Enrollment ID (no duplicates on retry).
 *  - Creates the private Drive folder structure and an enrollment summary Google Doc.
 *  - Sends branded notification emails with MailApp, respecting the daily quota.
 *
 * Setup: see docs/GOOGLE_SETUP.md. Run setupWorkspace() once from the editor.
 * Never paste the shared secret into this file. It lives in Script Properties.
 */

var SHEET_NAMES = {
  all: 'All Enrollments',
  regular: 'Regular Mentorship',
  premium: 'Premium Mentorship',
  internship: 'AI Engineering Internship',
  prompt: 'Prompt Engineering',
  payments: 'Payments',
  contact: 'Contact Inquiries',
  refunds: 'Refund Requests',
  testimonials: 'Testimonials',
  logs: 'Synchronization Logs'
};

var ENROLLMENT_COLUMNS = [
  'Enrollment ID', 'Submission date', 'Full name', 'Email', 'Phone', 'Country', 'City', 'Program', 'Price',
  'Payment method', 'Payment status', 'Transaction reference', 'Education', 'University', 'Discovery source',
  'Expectations', 'Problems', 'Research stage', 'LinkedIn', 'GitHub', 'Document references', 'Enrollment status',
  'Admin notes', 'Notice sent'
];

/** Entry point for the Cloudflare Worker. */
function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var payload = JSON.parse(e.postData.contents || '{}');
    var props = PropertiesService.getScriptProperties();
    var expected = props.getProperty('SYNC_SECRET');
    if (!expected || payload.secret !== expected) {
      return json({ ok: false, error: 'Unauthorized' });
    }
    if (payload.action === 'enrollment') return json(syncEnrollment_(payload));
    if (payload.action === 'contact') return json(syncContact_(payload));
    if (payload.action === 'verify_email') return json(sendVerification_(payload));
    return json({ ok: false, error: 'Unknown action' });
  } catch (err) {
    logSync_('error', String(err && err.message ? err.message : err));
    return json({ ok: false, error: 'Script error: ' + (err && err.message ? err.message : err) });
  } finally {
    lock.releaseLock();
  }
}

/** Manual check from the Apps Script editor. Shows whether the config is complete. */
function healthCheck() {
  var props = PropertiesService.getScriptProperties();
  Logger.log('SYNC_SECRET set: ' + !!props.getProperty('SYNC_SECRET'));
  Logger.log('SHEET_ID set: ' + !!props.getProperty('SHEET_ID'));
  Logger.log('ADMIN_EMAIL set: ' + !!props.getProperty('ADMIN_EMAIL'));
  Logger.log('Mail quota remaining today: ' + MailApp.getRemainingDailyQuota());
}

/** Run once: creates sheets, headers and the Drive folder structure. Safe to re-run. */
function setupWorkspace() {
  var props = PropertiesService.getScriptProperties();
  var ss;
  if (props.getProperty('SHEET_ID')) {
    ss = SpreadsheetApp.openById(props.getProperty('SHEET_ID'));
  } else {
    ss = SpreadsheetApp.create('Easy Research — Business Data');
    props.setProperty('SHEET_ID', ss.getId());
  }
  var names = Object.keys(SHEET_NAMES);
  for (var i = 0; i < names.length; i++) {
    var name = SHEET_NAMES[names[i]];
    var sheet = ss.getSheetByName(name) || ss.insertSheet(name);
    if (names[i] === 'contact') {
      ensureHeader_(sheet, ['Received', 'Name', 'Email', 'Phone', 'Category', 'Subject', 'Message']);
    } else if (names[i] === 'logs') {
      ensureHeader_(sheet, ['Time', 'Level', 'Message']);
    } else if (names[i] !== 'refunds' && names[i] !== 'testimonials' && names[i] !== 'payments') {
      ensureHeader_(sheet, ENROLLMENT_COLUMNS);
    } else {
      ensureHeader_(sheet, ['Enrollment ID', 'Date', 'Details']);
    }
  }
  var defaultSheet = ss.getSheetByName('Sheet1');
  if (defaultSheet && ss.getSheets().length > 1) ss.deleteSheet(defaultSheet);
  ensureFolders_();
  Logger.log('Workspace ready: ' + ss.getUrl());
}

/* ---------- Enrollments ---------- */

function syncEnrollment_(p) {
  var ss = SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('SHEET_ID'));
  var all = ss.getSheetByName(SHEET_NAMES.all);
  var row = findRowById_(all, p.enrollmentRef);
  var existingDoc = row ? String(all.getRange(row, indexOf_(ENROLLMENT_COLUMNS, 'Document references') + 1).getValue()) : '';
  var noticeSent = row ? String(all.getRange(row, indexOf_(ENROLLMENT_COLUMNS, 'Notice sent') + 1).getValue()) : '';

  var docUrl = existingDoc;
  if (!docUrl) {
    try { docUrl = createEnrollmentDoc_(p); } catch (e) { logSync_('warn', 'Doc not created for ' + p.enrollmentRef + ': ' + e); }
  }

  var values = [
    p.enrollmentRef, p.submittedAt, p.fullName, p.email, p.phoneE164, p.country, p.city, p.programName,
    p.programPriceBdt, '', p.paymentStatus, '', p.education, p.university, p.discoverySource,
    p.expectations, p.currentProblems, '', p.linkedin || '', p.github || '', docUrl, p.enrollmentStatus, '', noticeSent
  ];
  upsertRow_(all, p.enrollmentRef, values);
  upsertRow_(programSheet_(ss, p.programName), p.enrollmentRef, values);

  var mail = 'skipped';
  if (noticeSent !== 'yes') {
    mail = sendEnrollmentMail_(p);
    if (mail === 'sent' || mail === 'sent-admin-only') {
      var r = findRowById_(all, p.enrollmentRef);
      all.getRange(r, indexOf_(ENROLLMENT_COLUMNS, 'Notice sent') + 1).setValue('yes');
    }
  }
  logSync_('info', 'Synced ' + p.enrollmentRef + ' (mail: ' + mail + ')');
  return { ok: true, mail: mail === 'queued' ? 'queued' : mail, doc: docUrl };
}

function programSheet_(ss, programName) {
  var map = {
    'Regular Research Mentorship': SHEET_NAMES.regular,
    'Premium Research Mentorship': SHEET_NAMES.premium,
    'AI Engineering Internship': SHEET_NAMES.internship,
    'Prompt Engineering': SHEET_NAMES.prompt
  };
  var name = map[programName] || SHEET_NAMES.all;
  return ss.getSheetByName(name);
}

function createEnrollmentDoc_(p) {
  var folder = getOrCreateFolder_('Generated Documents');
  var doc = DocumentApp.create('Enrollment ' + p.enrollmentRef + ' — ' + p.fullName);
  var body = doc.getBody();
  body.appendParagraph('Easy Research — Enrollment Summary').setHeading(DocumentApp.ParagraphHeading.HEADING1);
  body.appendParagraph('Enrollment reference: ' + p.enrollmentRef);
  body.appendParagraph('Submission date: ' + p.submittedAt);
  body.appendParagraph('Participant: ' + p.fullName + ' <' + p.email + '> ' + p.phoneE164 + ', ' + p.city + ', ' + p.country);
  body.appendParagraph('Program: ' + p.programName);
  body.appendParagraph('Fee: BDT ' + p.programPriceBdt);
  body.appendParagraph('Payment status: ' + p.paymentStatus);
  body.appendParagraph('Education: ' + p.education + ' — ' + p.university);
  body.appendParagraph('Expectations: ' + p.expectations);
  body.appendParagraph('Current problems: ' + p.currentProblems);
  body.appendParagraph('Research experience: ' + p.researchExperience);
  doc.saveAndClose();
  var file = DriveApp.getFileById(doc.getId());
  folder.addFile(file);
  DriveApp.getRootFolder().removeFile(file);
  // Private by default: never shared publicly.
  file.setSharing(DriveApp.Access.PRIVATE, DriveApp.Permission.NONE);
  return doc.getUrl();
}

/* ---------- Mail (MailApp, quota aware) ---------- */

function sendEnrollmentMail_(p) {
  var need = p.email ? 2 : 1;
  if (MailApp.getRemainingDailyQuota() < need) {
    logSync_('warn', 'Mail quota reached; queued ' + p.enrollmentRef);
    return 'queued';
  }
  var admin = PropertiesService.getScriptProperties().getProperty('ADMIN_EMAIL');
  var subject = 'Enrollment received: ' + p.enrollmentRef;
  var html = brandedHtml_('Thank you, ' + escapeHtml_(p.fullName) + '.',
    '<p>We have received your enrollment in <strong>' + escapeHtml_(p.programName) + '</strong>.</p>' +
    '<p>Your enrollment ID is <strong>' + escapeHtml_(p.enrollmentRef) + '</strong>. Keep it for payment and status checks.</p>' +
    '<p>Fee: <strong>BDT ' + p.programPriceBdt + '</strong>. Your payment shows as <em>Pending verification</em> until our team confirms it.</p>' +
    '<p>Enrollment does not guarantee publication, employment, or certification.</p>');
  if (p.email) {
    MailApp.sendEmail({ to: p.email, subject: subject, htmlBody: html, name: 'Easy Research', replyTo: admin || undefined });
  }
  if (admin) {
    MailApp.sendEmail({ to: admin, subject: 'New enrollment ' + p.enrollmentRef + ' — ' + p.fullName, htmlBody:
      brandedHtml_('New enrollment', '<p>' + escapeHtml_(p.fullName) + ' · ' + escapeHtml_(p.programName) + ' · ' + escapeHtml_(p.phoneE164) + '</p><p>Review it in the admin dashboard.</p>') });
  }
  return p.email ? 'sent' : 'sent-admin-only';
}

/* ---------- Contact ---------- */

function syncContact_(p) {
  var ss = SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('SHEET_ID'));
  ss.getSheetByName(SHEET_NAMES.contact).appendRow([p.submittedAt, p.name, p.email, p.phone, p.category, p.subject, p.message]);
  var admin = PropertiesService.getScriptProperties().getProperty('ADMIN_EMAIL');
  if (admin && MailApp.getRemainingDailyQuota() > 1) {
    MailApp.sendEmail({ to: admin, subject: 'Contact: ' + p.subject, htmlBody: brandedHtml_('New contact message',
      '<p><strong>' + escapeHtml_(p.name) + '</strong> &lt;' + escapeHtml_(p.email) + '&gt;</p><p>' + escapeHtml_(p.message).replace(/\n/g, '<br>') + '</p>') });
  }
  if (p.email && MailApp.getRemainingDailyQuota() > 0) {
    MailApp.sendEmail({ to: p.email, subject: 'We received your message', htmlBody: brandedHtml_('Thank you, ' + escapeHtml_(p.name) + '.',
      '<p>We have received your message and will reply by email.</p>') });
  }
  return { ok: true, mail: 'attempted' };
}

/* ---------- Helpers ---------- */

function upsertRow_(sheet, id, values) {
  var row = findRowById_(sheet, id);
  if (row) {
    sheet.getRange(row, 1, 1, values.length).setValues([values]);
  } else {
    sheet.appendRow(values);
  }
}

function findRowById_(sheet, id) {
  var last = sheet.getLastRow();
  if (last < 2) return 0;
  var ids = sheet.getRange(2, 1, last - 1, 1).getValues();
  for (var i = 0; i < ids.length; i++) {
    if (ids[i][0] === id) return i + 2;
  }
  return 0;
}

function ensureHeader_(sheet, columns) {
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, columns.length).setValues([columns]).setFontWeight('bold');
    sheet.setFrozenRows(1);
  }
}

function indexOf_(arr, value) { return arr.indexOf(value); }

function ensureFolders_() {
  var root = getOrCreateFolder_('Easy Research');
  ['Enrollments', 'Research Regular', 'Research Premium', 'AI Internship', 'Prompt Engineering', 'Team',
   'Website Assets', 'Reports', 'Generated Documents', 'Backups'].forEach(function (name) {
    var it = root.getFoldersByName(name);
    if (!it.hasNext()) root.createFolder(name);
  });
  return root;
}

function getOrCreateFolder_(name) {
  var root = DriveApp.getRootFolder();
  var it = root.getFoldersByName(name);
  return it.hasNext() ? it.next() : root.createFolder(name);
}

function brandedHtml_(heading, bodyHtml) {
  return '<div style="font-family:Georgia,serif;max-width:600px;margin:auto;color:#2a2d34">' +
    '<div style="background:#0e1b33;padding:20px 24px"><span style="color:#fff;font-size:20px;letter-spacing:.04em">EASY RESEARCH</span></div>' +
    '<div style="padding:24px;background:#fffdf8;border:1px solid #e4ded2">' +
    '<h2 style="color:#0e1b33;margin-top:0">' + heading + '</h2>' + bodyHtml +
    '<p style="color:#5b6070;font-size:13px;margin-top:24px">Research Made Easier. Ideas Into Impact. This is an automated message from Easy Research.</p>' +
    '</div></div>';
}

function escapeHtml_(s) {
  return String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}

function logSync_(level, message) {
  try {
    var ss = SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('SHEET_ID'));
    ss.getSheetByName(SHEET_NAMES.logs).appendRow([new Date(), level, message]);
  } catch (e) { /* logging must never break a sync */ }
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/* ---------- Visitor email confirmation (called from the website) ---------- */
function sendVerification_(p) {
  if (!p.email || !p.link) return { ok: false, error: 'Missing email or link.' };
  if (MailApp.getRemainingDailyQuota() < 1) return { ok: false, error: 'Daily mail quota reached. Try again tomorrow.' };
  var body = '<p>Hello ' + escapeHtml_(p.name || 'there') + ',</p>' +
    '<p>Please confirm your email address to rate and review Easy Research courses.</p>' +
    '<p><a href="' + p.link + '">Confirm my email</a></p>' +
    '<p>This link expires in 24 hours. If you did not sign up, you can ignore this message.</p>';
  MailApp.sendEmail({ to: p.email, subject: 'Confirm your email - Easy Research', htmlBody: brandedHtml_('Confirm your email', body), name: 'Easy Research' });
  return { ok: true, mail: 'sent' };
}
