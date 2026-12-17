# Final QA & Production Readiness Report — Enlight 2.0

## 1. Test Environment
- **Runtime:** Next.js 15.5.31 production build (`next build` + `next start`), TypeScript 5 (`tsc --noEmit`), Playwright Chromium.
- **Mode:** Isolated `ENLIGHT_LOCAL_TEST_MODE=true` (local JSON database + private upload directory), with zero live payments or production mutations.

---

## 2. Automated Test Suite Results (`tests/enlight.spec.ts`)
- **Total Tests:** 9 / 9 Passed
- **Security & Access Control:**
  - Verified `401 Unauthorized` on unauthenticated requests to `/api/admin/overview`, `/api/admin/students`, `/api/admin/batches`, `/api/admin/admissions`, `/api/admin/fees`, `/api/admin/academics`, `/api/admin/scholarships/admit-card/...`, `/api/webhooks/razorpay` (invalid signature), and `/api/cron/reminders`.
  - Verified unauthenticated `/admin` redirects to `/admin/login`.
- **Public Website & Classes VI–XII:**
  - Verified `200 OK` on `/`, `/about`, `/academics`, `/admissions`, `/scholarship`, `/announcements`, `/contact`, `/privacy-policy`.
  - Verified Class XI on `/academics` does not inherit Classes VI–X subjects.
  - Verified scholarship popup session suppression and `Escape` dismissal.
  - Verified Class XII admission application (`ADM-...`) and scholarship registration (`SCH-...`) with `upi://pay?pa=8011422499-3%40ybl&pn=Enlight%20Coaching%20Centre&am=50.00&cu=INR&tn=Scholarship%20Registration`, QR code, PNG proof upload, and optional UTR.
- **Admin Workflows & PDFs:**
  - Verified admin login, scholarship UPI payment approval → automatic PDF Admit Card generation (`ENL-AC-...`, `application/pdf`, `%PDF-`), Senior Secondary `Science` stream activation, admission-to-student conversion, idempotent monthly fee generation, partial offline payment, and PDF receipt generation (`ENL-RCP-...`, `%PDF-`).
- **Responsive Verification:**
  - Verified zero horizontal overflow (`scrollWidth <= innerWidth`) at `375px`, `768px`, `1024px`, `1440px`, and `1920px`, plus mobile navigation drawer and `375px` overflow across all 8 public routes.

---

## 3. Issues Identified & Resolved During Final Audit
1. **Free vs. Paid Scholarship Validation:** Fixed `scholarshipApplicationSchema` and `/api/public/scholarships` so `payment_screenshot_url` is required only when `exam.registration_fee_paise > 0` (allowing free examinations to work cleanly).
2. **Private Proof Storage:** Moved scholarship payment screenshots out of `public/uploads/proofs/` into private storage served exclusively via admin-authenticated `/api/admin/scholarships/proof`.
3. **Server-Side Admission Availability:** Enforced `admissions_status.isOpen` server-side in `submitPublicAdmission()`.
4. **Hardcoded Hero & Footer Values:** Replaced hardcoded address and batch timings in `page.tsx` and `SiteFooter.tsx` with live `institution` and `batches` data from the database.
5. **Legacy URL Redirect & Revalidation:** Added permanent redirects for `/enroll.html` → `/admissions` and `/index.html` → `/` in `next.config.ts`, and added `revalidatePath("/", "layout")` to admin CMS/settings routes.

---

## 4. Remaining Limitations (External Credentials Required)
- Live Supabase PostgreSQL/Auth/Storage, live Razorpay payment links, and live WhatsApp Business/SMS delivery have **not** been executed against live external accounts in this workspace because production credentials are not yet configured.
- Before go-live, the institution administrator must provision the initial Supabase admin user, confirm the verified contact phone number in **Admin → Settings**, and confirm the registered UPI recipient name in **Admin → Scholarship → Examinations**.
