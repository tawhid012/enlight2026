# Enlight Coaching Centre — Platform 2.0

Production-ready institutional website, native admission & scholarship platform, and private administrative dashboard for **Enlight Coaching Centre** (Hailakandi, Assam).

> **Legacy Backup:** The original static HTML website (`index.html`, `enroll.html`, `style.css`, and original assets) is preserved untouched on the `legacy-v1` git branch (`git checkout legacy-v1`).

---

## 1. Architecture & Stack

- **Framework:** Next.js 15 (App Router) + TypeScript (strict)
- **Styling:** Tailwind CSS with custom Enlight institutional design system (`#102C50` Institutional Navy, `#07549E` Enlight Blue, `#F5C518` Academic Gold, `Manrope` headings + `Inter` body)
- **Database, Auth & Storage:** Supabase PostgreSQL (with Row Level Security), Supabase Auth, Supabase Storage
- **Payments:** Razorpay Payment Links + server-side HMAC-SHA256 webhook verification
- **PDF Receipts:** Server-side A4 PDF generation via `pdf-lib`
- **Testing:** Playwright E2E, API authorization, and responsive viewport tests

---

## 2. Database Setup (Supabase)

1. Create a new Supabase project.
2. Run the SQL migrations in order in the Supabase SQL Editor (or via `supabase db push`):
   - `supabase/migrations/20260303000001_initial_schema.sql`
   - `supabase/migrations/20260303000002_rls_and_functions.sql`
3. Run `supabase/seed.sql` to populate verified institutional settings, Classes VI–X programmes, the 5 verified subjects, initial batches, and default website content.
4. Create a **public** Storage bucket named `public-media` for scholarship posters and announcement attachments.

### Initial Authorized Admin Account Setup
Public admin registration is disabled. To provision the first administrator:
1. In **Supabase Dashboard → Authentication → Users**, invite or create the administrator's email/password account.
2. Copy the user's `UUID` and insert a row into `public.admin_profiles`:
   ```sql
   INSERT INTO public.admin_profiles (id, email, full_name, role, is_active)
   VALUES ('<USER_UUID>', 'admin@enlightcoaching.in', 'Murshidul Alom Laskar', 'super_admin', TRUE);
   ```

---

## 3. Environment Variables

Copy `.env.example` to `.env.local` (or configure in Vercel Project Settings):

- `NEXT_PUBLIC_SITE_URL`: `https://enlightcoaching.in`
- `NEXT_PUBLIC_SUPABASE_URL` & `NEXT_PUBLIC_SUPABASE_ANON_KEY`: From Supabase Project Settings → API
- `SUPABASE_SERVICE_ROLE_KEY`: Server-only secret (never expose to browser)
- `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `RAZORPAY_MODE`: Optional until merchant onboarding is complete
- `COMMUNICATION_PROVIDER`: `manual` (default) | `whatsapp_cloud` | `sms_twilio`
- `CRON_SECRET`: Random 32+ character secret for `/api/cron/reminders`
- `ENLIGHT_LOCAL_TEST_MODE`: Must be `false` (or omitted) in production

---

## 4. Razorpay & Automated Reminders

### Razorpay Setup
1. Complete Razorpay merchant onboarding and KYC in Test Mode first.
2. Configure webhook URL in Razorpay Dashboard: `https://enlightcoaching.in/api/webhooks/razorpay`
3. Subscribe to events: `payment_link.paid` and `payment.captured`.
4. Set `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, and `RAZORPAY_WEBHOOK_SECRET` in Vercel.
5. Switch `RAZORPAY_MODE=live` only after institution representative sign-off.

### Scheduled Fee Reminders (`Asia/Kolkata`)
Configure a Vercel Cron Job (or Supabase scheduled edge function) to `POST /api/cron/reminders` with header `Authorization: Bearer <CRON_SECRET>` daily at `04:30 UTC` (`10:00 AM IST`).

---

## 5. Deployment (Vercel)

1. Push the `main` branch to GitHub/GitLab.
2. Import the repository in **Vercel**.
3. Add all environment variables from `.env.example` (with `ENLIGHT_LOCAL_TEST_MODE=false`).
4. Deploy and attach custom domain `enlightcoaching.in` in Vercel Domains (configure DNS `A` / `CNAME` records as instructed by Vercel).

---

## 6. Minor Student Data Protection

- Student records, guardian phone numbers, and fee ledgers are protected by Supabase RLS and server-side `requireAdmin()` checks.
- Public forms require explicit guardian consent and privacy acknowledgement.
- Retention & deletion: Guardians may request deletion of enquiry records via the centre's verified contact number; inactive/graduated student records should be archived rather than exposed.
