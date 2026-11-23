import type { APIRoute } from 'astro';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { encode } from 'uqr';
import { safeFirst } from '../../../../lib/db';
import { loadImage } from '../../../../lib/media';

export const prerender = false;

const PAGE_W = 841.89; // A4 landscape, in points
const PAGE_H = 595.28;
const NAVY = rgb(0.06, 0.1, 0.18);
const SLATE = rgb(0.23, 0.29, 0.37);
const TEAL = rgb(0.12, 0.37, 0.34);
const GOLD = rgb(0.72, 0.6, 0.3);

/** Keeps only characters the built-in PDF fonts can draw; other characters become "?". */
function safeText(s: string): string {
  return s.replace(/[^\x20-\x7e -ÿ]/g, '?');
}

function wrap(text: string, font: { widthOfTextAtSize(t: string, size: number): number }, size: number, maxWidth: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const next = line ? `${line} ${w}` : w;
    if (font.widthOfTextAtSize(next, size) <= maxWidth) line = next;
    else { if (line) lines.push(line); line = w; }
  }
  if (line) lines.push(line);
  return lines;
}

function centre(page: any, text: string, font: any, size: number, y: number, color = NAVY) {
  const w = font.widthOfTextAtSize(text, size);
  page.drawText(text, { x: (PAGE_W - w) / 2, y, size, font, color });
}

export const GET: APIRoute = async ({ params, locals, request }) => {
  const env = locals.runtime.env;
  const cert = await safeFirst<any>(env, 'SELECT * FROM certificates WHERE id = ?', [Number(params.id)]);
  if (!cert) return new Response('Certificate not found.', { status: 404 });

  const pdf = await PDFDocument.create();
  pdf.setTitle(safeText(`Certificate - ${cert.recipient_name}`));
  pdf.setAuthor('Easy Research');
  const page = pdf.addPage([PAGE_W, PAGE_H]);

  const fontRegular = await pdf.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdf.embedFont(StandardFonts.TimesRomanBold);
  const fontSerif = await pdf.embedFont(StandardFonts.TimesRoman);
  const fontItalic = await pdf.embedFont(StandardFonts.TimesRomanItalic);
  const fontMono = await pdf.embedFont(StandardFonts.Courier);

  // Frame: navy outer border and thin gold inner border.
  page.drawRectangle({ x: 28, y: 28, width: PAGE_W - 56, height: PAGE_H - 56, borderColor: NAVY, borderWidth: 3 });
  page.drawRectangle({ x: 40, y: 40, width: PAGE_W - 80, height: PAGE_H - 80, borderColor: GOLD, borderWidth: 0.8 });

  // Logo (PNG, bundled with the site).
  try {
    const logoRes = await fetch(new URL('/images/certificate-logo.png', request.url));
    if (logoRes.ok) {
      const logo = await pdf.embedPng(new Uint8Array(await logoRes.arrayBuffer()));
      const h = 84;
      const w = (logo.width / logo.height) * h;
      page.drawImage(logo, { x: (PAGE_W - w) / 2, y: PAGE_H - 120, width: w, height: h });
    }
  } catch { /* logo is decorative; the certificate still prints without it */ }

  centre(page, 'CERTIFICATE OF ACHIEVEMENT', fontRegular, 12, PAGE_H - 150, TEAL);
  centre(page, 'This certifies that', fontItalic, 14, PAGE_H - 186, SLATE);
  const name = safeText(cert.recipient_name);
  const nameSize = name.length > 34 ? 26 : 34;
  centre(page, name, fontBold, nameSize, PAGE_H - 226);
  centre(page, '-------------------------------', fontMono, 12, PAGE_H - 244, SLATE);
  centre(page, safeText(`${cert.recipient_role}, Easy Research`), fontRegular, 13, PAGE_H - 268, SLATE);

  const achievement = safeText(`In recognition of ${cert.achievement}`);
  const lines = wrap(achievement, fontSerif, 14, 620);
  lines.forEach((l, i) => centre(page, l, fontSerif, 14, PAGE_H - 308 - i * 20));
  const afterBody = PAGE_H - 308 - (lines.length - 1) * 20;
  centre(page, 'Easy Research · Research mentorship from Barishal, Bangladesh', fontRegular, 10, afterBody - 30, TEAL);

  // Signature (PNG or JPEG only; the PDF library cannot embed WebP).
  const sigSetting = await safeFirst<{ value: string }>(env, "SELECT value FROM site_settings WHERE key = 'certificate_signature'");
  const sigId = sigSetting?.value?.match(/\/media\/(\d+)/)?.[1];
  if (sigId) {
    const sig = await loadImage(env, Number(sigId));
    if (sig && (sig.mime === 'image/png' || sig.mime === 'image/jpeg')) {
      const img = sig.mime === 'image/png' ? await pdf.embedPng(sig.bytes) : await pdf.embedJpg(sig.bytes);
      const h = 50;
      const w = (img.width / img.height) * h;
      page.drawImage(img, { x: (PAGE_W - w) / 2, y: 128, width: w, height: h });
    }
  }
  centre(page, safeText(cert.signatory), fontBold, 12, 112);
  const issued = new Date(cert.issued_on + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  centre(page, `Date: ${issued}`, fontRegular, 10.5, 94, SLATE);

  // QR code pointing to the public verification page, drawn as vector squares.
  const origin = new URL(request.url).origin;
  const verifyUrl = `${origin}/verify/${cert.cert_code}`;
  const qr = encode(verifyUrl, { ecc: 'M' });
  const size = 72;
  const quiet = 2;
  const modules = qr.size + quiet * 2;
  const cell = size / modules;
  const qx = PAGE_W - 60 - size;
  const qy = 56;
  page.drawRectangle({ x: qx, y: qy, width: size, height: size, color: rgb(1, 1, 1) });
  qr.data.forEach((row: boolean[], r: number) => row.forEach((dark: boolean, c: number) => {
    if (dark) page.drawRectangle({ x: qx + (c + quiet) * cell, y: qy + size - (r + quiet + 1) * cell, width: cell, height: cell, color: NAVY });
  }));

  const bytes = await pdf.save();
  const safeName = cert.cert_code.replace(/[^A-Za-z0-9-]/g, '');
  return new Response(new Blob([new Uint8Array(bytes)], { type: 'application/pdf' }), {
    headers: {
      'content-type': 'application/pdf',
      'content-disposition': `attachment; filename="certificate-${safeName}.pdf"`,
      'cache-control': 'no-store',
    },
  });
};
