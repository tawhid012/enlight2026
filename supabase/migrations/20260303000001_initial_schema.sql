-- =============================================================================
-- ENLIGHT 2.0 - INITIAL DATABASE SCHEMA
-- Money values are stored in integer paise (INR * 100) to avoid floating-point errors.
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Timestamp trigger helper
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 1. Admin Profiles (Linked to auth.users; no public registration)
CREATE TABLE public.admin_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('super_admin', 'admin')),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_admin_profiles_updated_at
  BEFORE UPDATE ON public.admin_profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 2. Institution Settings (Singleton row id = 1)
CREATE TABLE public.institution_settings (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  institution_name TEXT NOT NULL DEFAULT 'Enlight Coaching Centre',
  tagline TEXT NOT NULL DEFAULT 'Building strong foundations for a brighter future.',
  logo_url TEXT NOT NULL DEFAULT '/images/enlight-logo.png',
  address TEXT NOT NULL DEFAULT 'Bhatirkupa Part One, Near MRC High School, Hailakandi, Assam 788170',
  phone_primary TEXT NOT NULL DEFAULT '+91 80114 22499',
  phone_alternate TEXT DEFAULT '+91 93651 34030',
  phone_discrepancy_confirmed BOOLEAN NOT NULL DEFAULT FALSE,
  email TEXT DEFAULT 'info@enlightcoaching.in',
  academic_session TEXT NOT NULL DEFAULT '2026-2027',
  default_monthly_fee_paise INTEGER NOT NULL DEFAULT 100000 CHECK (default_monthly_fee_paise >= 0),
  default_fee_due_day INTEGER NOT NULL DEFAULT 10 CHECK (default_fee_due_day BETWEEN 1 AND 28),
  receipt_prefix TEXT NOT NULL DEFAULT 'ENL-RCP',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_institution_settings_updated_at
  BEFORE UPDATE ON public.institution_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 3. Academic Programmes (Classes VI - X)
CREATE TABLE public.academic_programmes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  class_code TEXT NOT NULL UNIQUE,
  class_label TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  description TEXT NOT NULL DEFAULT '',
  eligibility TEXT NOT NULL DEFAULT '',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_academic_programmes_updated_at
  BEFORE UPDATE ON public.academic_programmes
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 4. Subjects
CREATE TABLE public.subjects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  code TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_subjects_updated_at
  BEFORE UPDATE ON public.subjects
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 5. Programme <-> Subjects Mapping
CREATE TABLE public.programme_subjects (
  programme_id UUID NOT NULL REFERENCES public.academic_programmes(id) ON DELETE CASCADE,
  subject_id UUID NOT NULL REFERENCES public.subjects(id) ON DELETE CASCADE,
  PRIMARY KEY (programme_id, subject_id)
);

-- 6. Batches
CREATE TABLE public.batches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  programme_id UUID NOT NULL REFERENCES public.academic_programmes(id) ON DELETE RESTRICT,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  class_days TEXT[] NOT NULL DEFAULT ARRAY['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  capacity INTEGER CHECK (capacity IS NULL OR capacity > 0),
  teacher_name TEXT,
  monthly_fee_paise INTEGER NOT NULL DEFAULT 100000 CHECK (monthly_fee_paise >= 0),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  archived_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (end_time > start_time)
);

CREATE INDEX idx_batches_programme_active ON public.batches(programme_id, is_active);

CREATE TRIGGER trg_batches_updated_at
  BEFORE UPDATE ON public.batches
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 7. Batch <-> Subjects Mapping
CREATE TABLE public.batch_subjects (
  batch_id UUID NOT NULL REFERENCES public.batches(id) ON DELETE CASCADE,
  subject_id UUID NOT NULL REFERENCES public.subjects(id) ON DELETE CASCADE,
  PRIMARY KEY (batch_id, subject_id)
);

-- 8. Admission Applications (Must be created before students for FK, or altered after)
CREATE TABLE public.admission_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  application_ref TEXT NOT NULL UNIQUE,
  student_name TEXT NOT NULL,
  class_applying_for TEXT NOT NULL,
  current_school TEXT NOT NULL DEFAULT '',
  guardian_name TEXT NOT NULL,
  guardian_phone TEXT NOT NULL,
  guardian_email TEXT,
  preferred_batch_id UUID REFERENCES public.batches(id) ON DELETE SET NULL,
  message TEXT,
  guardian_consent BOOLEAN NOT NULL DEFAULT FALSE CHECK (guardian_consent = TRUE),
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'under_review', 'approved', 'rejected')),
  is_walk_in BOOLEAN NOT NULL DEFAULT FALSE,
  reviewed_by UUID REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  reviewed_at TIMESTAMPTZ,
  converted_student_id UUID UNIQUE,
  admin_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_admission_apps_status ON public.admission_applications(status, created_at DESC);

CREATE TRIGGER trg_admission_applications_updated_at
  BEFORE UPDATE ON public.admission_applications
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 9. Students
CREATE TABLE public.students (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_code TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  programme_id UUID REFERENCES public.academic_programmes(id) ON DELETE SET NULL,
  class_label TEXT NOT NULL,
  school_name TEXT DEFAULT '',
  guardian_name TEXT NOT NULL,
  guardian_phone TEXT NOT NULL,
  guardian_email TEXT,
  batch_id UUID REFERENCES public.batches(id) ON DELETE SET NULL,
  admission_date DATE NOT NULL DEFAULT CURRENT_DATE,
  monthly_fee_paise INTEGER NOT NULL CHECK (monthly_fee_paise >= 0),
  fee_due_day INTEGER NOT NULL DEFAULT 10 CHECK (fee_due_day BETWEEN 1 AND 28),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'archived')),
  notes TEXT,
  source_application_id UUID UNIQUE REFERENCES public.admission_applications(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_students_status_batch ON public.students(status, batch_id);
CREATE INDEX idx_students_name ON public.students(full_name);

ALTER TABLE public.admission_applications
  ADD CONSTRAINT fk_converted_student
  FOREIGN KEY (converted_student_id) REFERENCES public.students(id) ON DELETE SET NULL;

CREATE TRIGGER trg_students_updated_at
  BEFORE UPDATE ON public.students
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 10. Monthly Fees
CREATE TABLE public.monthly_fees (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE RESTRICT,
  billing_month TEXT NOT NULL CHECK (billing_month ~ '^\d{4}-\d{2}$'),
  original_amount_paise INTEGER NOT NULL CHECK (original_amount_paise >= 0),
  concession_paise INTEGER NOT NULL DEFAULT 0 CHECK (concession_paise >= 0),
  final_payable_paise INTEGER NOT NULL CHECK (final_payable_paise >= 0),
  paid_amount_paise INTEGER NOT NULL DEFAULT 0 CHECK (paid_amount_paise >= 0),
  outstanding_paise INTEGER GENERATED ALWAYS AS (GREATEST(final_payable_paise - paid_amount_paise, 0)) STORED,
  due_date DATE NOT NULL,
  status TEXT NOT NULL DEFAULT 'unpaid' CHECK (status IN ('unpaid', 'partially_paid', 'paid', 'overdue')),
  razorpay_payment_link_id TEXT,
  razorpay_payment_link_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (student_id, billing_month),
  CHECK (concession_paise <= original_amount_paise),
  CHECK (paid_amount_paise <= final_payable_paise)
);

CREATE INDEX idx_monthly_fees_status_due ON public.monthly_fees(status, due_date);

CREATE TRIGGER trg_monthly_fees_updated_at
  BEFORE UPDATE ON public.monthly_fees
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 11. Payments (Immutable ledger; corrections via reversal entries)
CREATE TABLE public.payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  receipt_number TEXT NOT NULL UNIQUE,
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE RESTRICT,
  monthly_fee_id UUID NOT NULL REFERENCES public.monthly_fees(id) ON DELETE RESTRICT,
  amount_paise INTEGER NOT NULL CHECK (amount_paise <> 0),
  payment_method TEXT NOT NULL CHECK (payment_method IN ('cash', 'upi', 'bank_transfer', 'razorpay')),
  payment_date DATE NOT NULL DEFAULT CURRENT_DATE,
  transaction_ref TEXT,
  razorpay_payment_id TEXT UNIQUE,
  razorpay_webhook_event_id TEXT UNIQUE,
  entry_type TEXT NOT NULL DEFAULT 'payment' CHECK (entry_type IN ('payment', 'reversal', 'adjustment')),
  reverses_payment_id UUID REFERENCES public.payments(id) ON DELETE RESTRICT,
  notes TEXT,
  recorded_by UUID REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_payments_student_date ON public.payments(student_id, payment_date DESC);

-- 12. Scholarship Examinations
CREATE TABLE public.scholarship_exams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  short_description TEXT NOT NULL DEFAULT '',
  eligible_classes TEXT NOT NULL DEFAULT 'Classes VI - X',
  registration_open_at TIMESTAMPTZ,
  registration_deadline TIMESTAMPTZ,
  exam_datetime TIMESTAMPTZ,
  venue TEXT DEFAULT '',
  instructions TEXT DEFAULT '',
  benefits TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'registration_open', 'registration_closed', 'completed', 'archived')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_scholarship_exams_updated_at
  BEFORE UPDATE ON public.scholarship_exams
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 13. Scholarship Applications
CREATE TABLE public.scholarship_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  application_code TEXT NOT NULL UNIQUE,
  exam_id UUID NOT NULL REFERENCES public.scholarship_exams(id) ON DELETE RESTRICT,
  student_name TEXT NOT NULL,
  current_class TEXT NOT NULL,
  applying_class TEXT NOT NULL,
  current_school TEXT NOT NULL DEFAULT '',
  guardian_name TEXT NOT NULL,
  guardian_phone TEXT NOT NULL,
  guardian_email TEXT,
  address TEXT,
  guardian_consent BOOLEAN NOT NULL DEFAULT FALSE CHECK (guardian_consent = TRUE),
  status TEXT NOT NULL DEFAULT 'submitted' CHECK (status IN ('submitted', 'verified', 'rejected')),
  is_walk_in BOOLEAN NOT NULL DEFAULT FALSE,
  admin_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (exam_id, guardian_phone, student_name)
);

CREATE INDEX idx_scholarship_apps_exam_status ON public.scholarship_applications(exam_id, status);

CREATE TRIGGER trg_scholarship_applications_updated_at
  BEFORE UPDATE ON public.scholarship_applications
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 14. Scholarship Popup Settings (Singleton row id = 1)
CREATE TABLE public.scholarship_popup_settings (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  is_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  exam_id UUID REFERENCES public.scholarship_exams(id) ON DELETE SET NULL,
  poster_url TEXT NOT NULL DEFAULT '/images/scholarship-banner.jpeg',
  title TEXT NOT NULL DEFAULT 'Scholarship Examination',
  description TEXT NOT NULL DEFAULT 'Applications are open for eligible students of Classes VI to X.',
  cta_label TEXT NOT NULL DEFAULT 'Apply for Scholarship',
  start_at TIMESTAMPTZ,
  end_at TIMESTAMPTZ,
  delay_seconds INTEGER NOT NULL DEFAULT 2 CHECK (delay_seconds BETWEEN 0 AND 30),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_scholarship_popup_settings_updated_at
  BEFORE UPDATE ON public.scholarship_popup_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 15. Announcements
CREATE TABLE public.announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  published_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ,
  attachment_url TEXT,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_announcements_published ON public.announcements(is_published, published_at DESC);

CREATE TRIGGER trg_announcements_updated_at
  BEFORE UPDATE ON public.announcements
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 16. Website Content (Structured JSONB sections)
CREATE TABLE public.website_content (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  section_key TEXT NOT NULL UNIQUE,
  content JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_website_content_updated_at
  BEFORE UPDATE ON public.website_content
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 17. Reminder Settings (Singleton row id = 1)
CREATE TABLE public.reminder_settings (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  is_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  days_before_due INTEGER NOT NULL DEFAULT 3 CHECK (days_before_due BETWEEN 0 AND 15),
  overdue_frequency_days INTEGER NOT NULL DEFAULT 3 CHECK (overdue_frequency_days BETWEEN 1 AND 30),
  send_time_ist TEXT NOT NULL DEFAULT '10:00',
  preferred_channel TEXT NOT NULL DEFAULT 'manual' CHECK (preferred_channel IN ('whatsapp', 'sms', 'manual')),
  upcoming_template TEXT NOT NULL DEFAULT 'Dear {{guardian_name}}, monthly tuition fee of Rs. {{amount}} for {{student_name}} ({{month}}) is due on {{due_date}}. - Enlight Coaching Centre',
  due_today_template TEXT NOT NULL DEFAULT 'Dear {{guardian_name}}, monthly tuition fee of Rs. {{amount}} for {{student_name}} ({{month}}) is due today. - Enlight Coaching Centre',
  overdue_template TEXT NOT NULL DEFAULT 'Dear {{guardian_name}}, monthly tuition fee of Rs. {{amount}} for {{student_name}} ({{month}}) is overdue. Kindly clear at your earliest convenience. - Enlight Coaching Centre',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_reminder_settings_updated_at
  BEFORE UPDATE ON public.reminder_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 18. Communication Logs
CREATE TABLE public.communication_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID REFERENCES public.students(id) ON DELETE SET NULL,
  monthly_fee_id UUID REFERENCES public.monthly_fees(id) ON DELETE SET NULL,
  channel TEXT NOT NULL CHECK (channel IN ('whatsapp', 'sms', 'manual', 'email')),
  recipient TEXT NOT NULL,
  message_body TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'manual' CHECK (status IN ('queued', 'sent', 'failed', 'manual')),
  failure_reason TEXT,
  provider_reference TEXT,
  sent_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_comm_logs_fee_sent ON public.communication_logs(monthly_fee_id, sent_at DESC);

-- 19. Audit Logs
CREATE TABLE public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  actor_email TEXT,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT,
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_audit_logs_created ON public.audit_logs(created_at DESC);
