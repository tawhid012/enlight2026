# Enlight Coaching Centre — Deployment Guide

## 1. Hosting & Architecture
- **Recommended Host:** Vercel (Next.js 15 App Router + Serverless API routes)
- **Database, Auth & Storage:** Supabase (PostgreSQL + Auth + Storage)
- **Custom Domain:** `enlightcoaching.in`

---

## 2. Supabase Project Setup

### A. Run Database Migrations (In Order)
Execute these three SQL files in the Supabase SQL Editor (never skip or reorder):
1. `supabase/migrations/20260303000001_initial_schema.sql`
2. `supabase/migrations/20260303000002_rls_and_functions.sql`
3. `supabase/migrations/20260303000003_scholarship_upi_and_senior_secondary.sql`

### B. Seed Verified Institutional Data
Run `supabase/seed.sql` once on a fresh database to populate Classes VI–XII programmes, the 5 core subjects, initial batches, and default website content.

### C. Storage Buckets
1. Create a **public** bucket named `public-media` (used for scholarship posters and announcement attachments).
2. Create a **private** bucket named `private-documents` (used for scholarship UPI payment screenshots; accessed strictly via `/api/admin/scholarships/proof` after `requireAdmin()`).

### D. Provision Initial Administrator
Public admin registration is disabled.
1. In **Supabase → Authentication → Users**, create the administrator account.
2. Copy the user UUID and run:
   ```sql
   INSERT INTO public.admin_profiles (id, email, full_name, role, is_active)
   VALUES ('<USER_UUID>', 'admin@enlightcoaching.in', 'Murshidul Alom Laskar', 'super_admin', TRUE);
   ```
3. In **Supabase → Authentication → URL Configuration**, set:
   - **Site URL:** `https://enlightcoaching.in`
   - **Redirect URLs:** `https://enlightcoaching.in/admin/login`, `https://enlightcoaching.in/admin`

---

## 3. Environment Variables (Vercel)
Configure these in **Vercel → Project Settings → Environment Variables** (never commit secrets to git):

| Variable | Visibility | Purpose |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Public | `https://enlightcoaching.in` |
| `NEXT_PUBLIC_SUPABASE_URL` | Public | Supabase Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public | Supabase Anonymous Key |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only | Privileged server-side Supabase operations |
| `CRON_SECRET` | Server-only | Bearer token for `/api/cron/reminders` |
| `ENLIGHT_LOCAL_TEST_MODE` | Server-only | **Must be `false`** in production |
| `RAZORPAY_KEY_ID` | Server-only | Optional (student tuition online links) |
| `RAZORPAY_KEY_SECRET` | Server-only | Optional |
| `RAZORPAY_WEBHOOK_SECRET` | Server-only | Optional |
| `RAZORPAY_MODE` | Server-only | `test` or `live` |
| `COMMUNICATION_PROVIDER` | Server-only | `manual` (default), `whatsapp_cloud`, or `sms_twilio` |

---

## 4. Scheduled Fee Reminders (Cron)
Configure a daily cron job (Vercel Cron or external scheduler) calling:
- **URL:** `POST https://enlightcoaching.in/api/cron/reminders`
- **Header:** `Authorization: Bearer <CRON_SECRET>`
- **Schedule:** `30 4 * * *` (10:00 AM `Asia/Kolkata`)

---

## 5. Rollback & Migration Safety
- All migrations are additive (`CREATE TABLE IF NOT EXISTS`, `ADD COLUMN IF NOT EXISTS`, `ON CONFLICT DO NOTHING`) and never drop or truncate existing tables.
- Before applying future schema changes, take a Supabase database backup/snapshot and test on a staging branch first.
