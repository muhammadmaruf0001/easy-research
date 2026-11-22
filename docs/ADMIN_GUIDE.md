# Admin guide

Sign in at `/admin/login`, then enter the 6-digit code from your authenticator app. Sessions last 8 hours. Five wrong passwords, or five wrong codes, lock the account for 15 minutes.

## Two-step verification

On your first sign-in you are taken to **Security**. Add the setup key to a free authenticator app, enter the current code, and confirm. Until this is done the dashboard stays locked.

To move to a new phone, open **Security**, enter your password and a current code, and turn it off. You will be signed out and must set it up again. If you lose your phone entirely, ask the site owner to reset your account (there are no recovery codes yet).

## Roles

| Role | Can do |
|---|---|
| Super Admin | Everything |
| Enrollment Manager | Enrollments, inquiries |
| Finance Manager | Payment verification and the revenue figure |
| Content Manager | Programs, team profiles, inquiries |

## Everyday tasks

- **Find an applicant:** Enrollments → search by name, email, phone, or ID.
- **Update status and notes:** open the applicant → Enrollment status → Save. Notes are internal.
- **Verify a payment:** see docs/PAYMENT_GUIDE.md.
- **Change a price or schedule:** Programs → open the program → edit → Save. Changes apply to new enrollments only.
- **Change team details:** Team → open the person → edit position, biography, links → Save. Photos are file replacements in `public/images/` (see Customization).
- **Change contact details or payment numbers:** Settings.
- **Reply to a contact message:** Contact inquiries → open the email link → mark in progress or closed.
- **Export enrollments:** Enrollments → Export CSV. Treat the file as confidential.
- **Retry Google sync:** Logs and sync → Retry all pending syncs.

## Things the dashboard does not do yet

Upload photos or documents, edit articles, testimonials, or resources, edit homepage text visually, change colours from a panel, and manage admin accounts. These need a developer for now, as listed in Getting started.
