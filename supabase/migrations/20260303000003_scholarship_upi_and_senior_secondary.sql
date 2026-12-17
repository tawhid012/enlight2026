-- =============================================================================
-- ENLIGHT 2.0 - ADDITIVE MIGRATION: SCHOLARSHIP UPI + CLASSES XI & XII STREAMS
-- Preserves all existing records, batches, applications, and fees.
-- =============================================================================

-- 1. Extend scholarship_exams with configurable UPI payment settings
ALTER TABLE public.scholarship_exams
  ADD COLUMN IF NOT EXISTS registration_fee_paise INTEGER NOT NULL DEFAULT 5000 CHECK (registration_fee_paise >= 0),
  ADD COLUMN IF NOT EXISTS upi_id TEXT NOT NULL DEFAULT '8011422499-3@ybl',
  ADD COLUMN IF NOT EXISTS upi_recipient_name TEXT NOT NULL DEFAULT 'Enlight Coaching Centre',
  ADD COLUMN IF NOT EXISTS upi_payment_note TEXT NOT NULL DEFAULT 'Scholarship Registration',
  ADD COLUMN IF NOT EXISTS upi_recipient_confirmed BOOLEAN NOT NULL DEFAULT FALSE;

-- 2. Extend scholarship_applications with UPI verification & admit card fields
ALTER TABLE public.scholarship_applications
  ADD COLUMN IF NOT EXISTS whatsapp_number TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS upi_transaction_ref TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS payment_screenshot_url TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS payment_status TEXT NOT NULL DEFAULT 'pending_verification'
    CHECK (payment_status IN ('pending_verification', 'verified', 'rejected')),
  ADD COLUMN IF NOT EXISTS payment_verified_by UUID REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS payment_verified_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS admit_card_number TEXT UNIQUE,
  ADD COLUMN IF NOT EXISTS admit_card_generated_at TIMESTAMPTZ;

-- 3. Senior Secondary Streams (Classes XI & XII)
CREATE TABLE IF NOT EXISTS public.academic_streams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  code TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL DEFAULT '',
  is_active BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_academic_streams_updated_at
  BEFORE UPDATE ON public.academic_streams
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public.stream_subjects (
  stream_id UUID NOT NULL REFERENCES public.academic_streams(id) ON DELETE CASCADE,
  programme_id UUID NOT NULL REFERENCES public.academic_programmes(id) ON DELETE CASCADE,
  subject_id UUID NOT NULL REFERENCES public.subjects(id) ON DELETE CASCADE,
  PRIMARY KEY (stream_id, programme_id, subject_id)
);

-- Link optional stream_id to batches, students, and admission_applications
ALTER TABLE public.batches
  ADD COLUMN IF NOT EXISTS stream_id UUID REFERENCES public.academic_streams(id) ON DELETE SET NULL;

ALTER TABLE public.students
  ADD COLUMN IF NOT EXISTS stream_id UUID REFERENCES public.academic_streams(id) ON DELETE SET NULL;

ALTER TABLE public.admission_applications
  ADD COLUMN IF NOT EXISTS stream_id UUID REFERENCES public.academic_streams(id) ON DELETE SET NULL;

-- RLS for new stream tables
ALTER TABLE public.academic_streams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stream_subjects ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read active academic_streams"
  ON public.academic_streams FOR SELECT USING (is_active = TRUE);

CREATE POLICY "Admins manage academic_streams"
  ON public.academic_streams FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Public read stream_subjects"
  ON public.stream_subjects FOR SELECT USING (TRUE);

CREATE POLICY "Admins manage stream_subjects"
  ON public.stream_subjects FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- 4. Add Class XI & Class XII to academic_programmes (without reusing VI-X subjects automatically)
INSERT INTO public.academic_programmes (class_code, class_label, sort_order, description, eligibility) VALUES
  ('XI', 'Class XI', 11, 'Senior Secondary foundation with stream-specific academic guidance.', 'Students entering Class XI (CBSE / ASSEB / AHSEC)'),
  ('XII', 'Class XII', 12, 'Senior Secondary board preparation with stream-focused instruction and assessments.', 'Students entering Class XII (CBSE / ASSEB / AHSEC)')
ON CONFLICT (class_code) DO NOTHING;

-- 5. Seed inactive stream templates (Admin activates only offered streams and assigns subjects)
INSERT INTO public.academic_streams (name, code, description, is_active, sort_order) VALUES
  ('Science', 'SCI-STR', 'Physics, Chemistry, Mathematics / Biology and core languages.', FALSE, 1),
  ('Commerce', 'COM-STR', 'Accountancy, Business Studies, Economics and core languages.', FALSE, 2),
  ('Arts / Humanities', 'ART-STR', 'History, Political Science, Economics, Sociology and core languages.', FALSE, 3)
ON CONFLICT (code) DO NOTHING;
