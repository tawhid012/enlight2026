-- ============================================================================
-- Enlight 2.0 - Grant table privileges for anon/authenticated/service_role
-- RLS policies in 0002 and 0003 still enforce row-level security.
-- ============================================================================

GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

-- Publicly readable tables (filtered by RLS policies)
GRANT SELECT ON TABLE
  public.institution_settings,
  public.academic_programmes,
  public.subjects,
  public.programme_subjects,
  public.academic_streams,
  public.stream_subjects,
  public.batches,
  public.batch_subjects,
  public.scholarship_exams,
  public.scholarship_popup_settings,
  public.announcements,
  public.website_content
TO anon, authenticated;

-- Admin-accessible tables for authenticated admins (protected by is_enlight_admin() RLS)
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated, service_role;
