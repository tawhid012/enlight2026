-- =============================================================================
-- ENLIGHT 2.0 - ROW LEVEL SECURITY & TRANSACTIONAL FUNCTIONS
-- =============================================================================

-- Helper: Check if current authenticated user is an active administrator
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.admin_profiles
    WHERE id = auth.uid() AND is_active = TRUE
  );
$$;

-- Enable RLS on every table
ALTER TABLE public.admin_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.institution_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.academic_programmes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.programme_subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.batch_subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admission_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.monthly_fees ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scholarship_exams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scholarship_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scholarship_popup_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.website_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reminder_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.communication_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- =============================================================================
-- PUBLIC READ POLICIES (Published institutional content only)
-- =============================================================================
CREATE POLICY "Public read institution_settings"
  ON public.institution_settings FOR SELECT USING (TRUE);

CREATE POLICY "Public read active academic_programmes"
  ON public.academic_programmes FOR SELECT USING (is_active = TRUE);

CREATE POLICY "Public read active subjects"
  ON public.subjects FOR SELECT USING (is_active = TRUE);

CREATE POLICY "Public read programme_subjects"
  ON public.programme_subjects FOR SELECT USING (TRUE);

CREATE POLICY "Public read active batches"
  ON public.batches FOR SELECT USING (is_active = TRUE AND archived_at IS NULL);

CREATE POLICY "Public read batch_subjects"
  ON public.batch_subjects FOR SELECT USING (TRUE);

CREATE POLICY "Public read published scholarship_exams"
  ON public.scholarship_exams FOR SELECT
  USING (status IN ('registration_open', 'registration_closed', 'completed'));

CREATE POLICY "Public read scholarship_popup_settings"
  ON public.scholarship_popup_settings FOR SELECT USING (TRUE);

CREATE POLICY "Public read published announcements"
  ON public.announcements FOR SELECT
  USING (is_published = TRUE AND (expires_at IS NULL OR expires_at > NOW()));

CREATE POLICY "Public read website_content"
  ON public.website_content FOR SELECT USING (TRUE);

-- =============================================================================
-- ADMIN POLICIES (Full access only for verified active admins)
-- Note: Sensitive tables (students, admission_applications, monthly_fees,
-- payments, scholarship_applications, reminder_settings, communication_logs,
-- audit_logs, admin_profiles) have ZERO public policies.
-- =============================================================================
CREATE POLICY "Admins read own or all admin_profiles"
  ON public.admin_profiles FOR SELECT USING (public.is_admin());

CREATE POLICY "Admins manage institution_settings"
  ON public.institution_settings FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Admins manage academic_programmes"
  ON public.academic_programmes FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Admins manage subjects"
  ON public.subjects FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Admins manage programme_subjects"
  ON public.programme_subjects FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Admins manage batches"
  ON public.batches FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Admins manage batch_subjects"
  ON public.batch_subjects FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Admins manage admission_applications"
  ON public.admission_applications FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Admins manage students"
  ON public.students FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Admins manage monthly_fees"
  ON public.monthly_fees FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Admins read/insert payments (immutable)"
  ON public.payments FOR SELECT USING (public.is_admin());

CREATE POLICY "Admins insert payments"
  ON public.payments FOR INSERT WITH CHECK (public.is_admin());

CREATE POLICY "Admins manage scholarship_exams"
  ON public.scholarship_exams FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Admins manage scholarship_applications"
  ON public.scholarship_applications FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Admins manage scholarship_popup_settings"
  ON public.scholarship_popup_settings FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Admins manage announcements"
  ON public.announcements FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Admins manage website_content"
  ON public.website_content FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Admins manage reminder_settings"
  ON public.reminder_settings FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Admins manage communication_logs"
  ON public.communication_logs FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Admins read/insert audit_logs"
  ON public.audit_logs FOR SELECT USING (public.is_admin());

CREATE POLICY "Admins insert audit_logs"
  ON public.audit_logs FOR INSERT WITH CHECK (public.is_admin());

-- =============================================================================
-- TRANSACTIONAL RPC: Convert Admission Application -> Student (Idempotent)
-- =============================================================================
CREATE OR REPLACE FUNCTION public.convert_admission_to_student(
  p_application_id UUID,
  p_batch_id UUID,
  p_monthly_fee_paise INTEGER,
  p_fee_due_day INTEGER,
  p_admin_id UUID
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_app RECORD;
  v_batch RECORD;
  v_student_id UUID;
  v_student_code TEXT;
  v_seq INTEGER;
BEGIN
  SELECT * INTO v_app FROM public.admission_applications WHERE id = p_application_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Admission application not found';
  END IF;

  IF v_app.converted_student_id IS NOT NULL THEN
    RAISE EXCEPTION 'Application has already been converted to a student record';
  END IF;

  SELECT * INTO v_batch FROM public.batches WHERE id = p_batch_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Target batch not found';
  END IF;

  SELECT COALESCE(COUNT(*), 0) + 1 INTO v_seq FROM public.students;
  v_student_code := 'ENL-' || TO_CHAR(NOW(), 'YYYY') || '-' || LPAD(v_seq::TEXT, 4, '0');

  INSERT INTO public.students (
    student_code, full_name, programme_id, class_label, school_name,
    guardian_name, guardian_phone, guardian_email, batch_id,
    monthly_fee_paise, fee_due_day, status, source_application_id
  ) VALUES (
    v_student_code, v_app.student_name, v_batch.programme_id, v_app.class_applying_for, v_app.current_school,
    v_app.guardian_name, v_app.guardian_phone, v_app.guardian_email, p_batch_id,
    p_monthly_fee_paise, COALESCE(p_fee_due_day, 10), 'active', p_application_id
  )
  RETURNING id INTO v_student_id;

  UPDATE public.admission_applications
  SET status = 'approved',
      converted_student_id = v_student_id,
      reviewed_by = p_admin_id,
      reviewed_at = NOW()
  WHERE id = p_application_id;

  INSERT INTO public.audit_logs (actor_id, action, entity_type, entity_id, details)
  VALUES (p_admin_id, 'admission.convert_to_student', 'student', v_student_id::TEXT,
          jsonb_build_object('application_id', p_application_id, 'student_code', v_student_code));

  RETURN v_student_id;
END;
$$;

-- =============================================================================
-- TRANSACTIONAL RPC: Record Payment Atomically
-- =============================================================================
CREATE OR REPLACE FUNCTION public.record_payment_atomic(
  p_monthly_fee_id UUID,
  p_amount_paise INTEGER,
  p_payment_method TEXT,
  p_payment_date DATE,
  p_transaction_ref TEXT,
  p_notes TEXT,
  p_admin_id UUID,
  p_razorpay_payment_id TEXT DEFAULT NULL,
  p_razorpay_webhook_event_id TEXT DEFAULT NULL
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_fee RECORD;
  v_prefix TEXT;
  v_receipt TEXT;
  v_payment_id UUID;
  v_new_paid INTEGER;
  v_new_status TEXT;
  v_seq INTEGER;
BEGIN
  IF p_amount_paise <= 0 THEN
    RAISE EXCEPTION 'Payment amount must be positive';
  END IF;

  IF p_razorpay_webhook_event_id IS NOT NULL THEN
    SELECT id INTO v_payment_id FROM public.payments WHERE razorpay_webhook_event_id = p_razorpay_webhook_event_id;
    IF FOUND THEN
      RETURN v_payment_id; -- Idempotent webhook handling
    END IF;
  END IF;

  SELECT * INTO v_fee FROM public.monthly_fees WHERE id = p_monthly_fee_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Monthly fee record not found';
  END IF;

  IF p_amount_paise > (v_fee.final_payable_paise - v_fee.paid_amount_paise) THEN
    RAISE EXCEPTION 'Payment amount exceeds outstanding balance';
  END IF;

  SELECT receipt_prefix INTO v_prefix FROM public.institution_settings WHERE id = 1;
  SELECT COALESCE(COUNT(*), 0) + 1 INTO v_seq FROM public.payments;
  v_receipt := COALESCE(v_prefix, 'ENL-RCP') || '-' || TO_CHAR(NOW(), 'YYYYMM') || '-' || LPAD(v_seq::TEXT, 4, '0');

  INSERT INTO public.payments (
    receipt_number, student_id, monthly_fee_id, amount_paise,
    payment_method, payment_date, transaction_ref,
    razorpay_payment_id, razorpay_webhook_event_id, notes, recorded_by
  ) VALUES (
    v_receipt, v_fee.student_id, p_monthly_fee_id, p_amount_paise,
    p_payment_method, COALESCE(p_payment_date, CURRENT_DATE), p_transaction_ref,
    p_razorpay_payment_id, p_razorpay_webhook_event_id, p_notes, p_admin_id
  )
  RETURNING id INTO v_payment_id;

  v_new_paid := v_fee.paid_amount_paise + p_amount_paise;
  IF v_new_paid >= v_fee.final_payable_paise THEN
    v_new_status := 'paid';
  ELSE
    v_new_status := 'partially_paid';
  END IF;

  UPDATE public.monthly_fees
  SET paid_amount_paise = v_new_paid,
      status = v_new_status
  WHERE id = p_monthly_fee_id;

  RETURN v_payment_id;
END;
$$;
