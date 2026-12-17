# Security & Maintenance Policy — Enlight 2.0

## 1. Access Control & Authorization
- **Admin Authentication:** Powered by Supabase Auth + `public.admin_profiles` (`is_active = TRUE`). Public admin sign-up is disabled.
- **Server-Side Enforcement:** Every `/api/admin/*` route and `/admin` page enforces `requireAdmin()` / `getAuthenticatedAdmin()` on the server.
- **Row Level Security (RLS):** Enabled on all 21 database tables. Anonymous visitors can only read published institutional content and submit rate-limited, Zod-validated public forms (`/api/public/admissions`, `/api/public/scholarships`, `/api/public/scholarship-proof`).
- **Private Storage:** Scholarship payment screenshots are stored in `private-documents` (or `.next/private-uploads/proofs/` in local test mode) and served exclusively via `/api/admin/scholarships/proof` after admin verification.

---

## 2. Minor Student Data Privacy & Retention
- Student records, guardian phone numbers, and payment proofs belong to minors (Classes VI–XII).
- **Minimization:** Public forms collect only essential contact and academic fields with explicit guardian consent.
- **Retention & Deletion:** Inactive students should be marked `archived` rather than deleted to preserve financial ledger integrity. Guardian deletion requests for enquiry records may be processed via the administration office.

---

## 3. Backup & Disaster Recovery
- **Source Code:** Version-controlled on Git (`main` branch; original static site preserved on `legacy-v1`).
- **Database:** Enable Supabase automated daily backups (or Point-in-Time Recovery on Pro plan). Export critical CSVs (Students, Payment History, Scholarship Applications) periodically from the Admin Dashboard.
- **Secret Rotation:** Rotate `SUPABASE_SERVICE_ROLE_KEY`, `CRON_SECRET`, and Razorpay webhook secrets immediately if staff access changes.

---

## 4. External Integration Requirements
- **Scholarship UPI:** Manual UPI verification only (`8011422499-3@ybl` initially). Confirm the registered recipient name in **Admin → Scholarship → Examinations**.
- **Student Tuition Online Payments (Optional):** Requires Razorpay merchant onboarding (`RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`).
- **Automated Reminders (Optional):** Requires official WhatsApp Business Cloud API or authorized SMS provider credentials; defaults safely to `manual` outreach logging.
