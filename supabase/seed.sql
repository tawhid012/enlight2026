-- =============================================================================
-- ENLIGHT 2.0 - VERIFIED INSTITUTIONAL SEED DATA
-- Contains ONLY verified institutional facts from the existing repository.
-- No fabricated student records, payments, ratings, or testimonials.
-- =============================================================================

INSERT INTO public.institution_settings (
  id, institution_name, tagline, logo_url, address,
  phone_primary, phone_alternate, phone_discrepancy_confirmed,
  email, academic_session, default_monthly_fee_paise, default_fee_due_day, receipt_prefix
) VALUES (
  1,
  'Enlight Coaching Centre',
  'Building strong foundations for a brighter future.',
  '/images/enlight-logo.png',
  'Bhatirkupa Part One, Near MRC High School, Hailakandi, Assam 788170',
  '+91 80114 22499',
  '+91 93651 34030',
  FALSE,
  'info@enlightcoaching.in',
  '2026-2027',
  100000,
  10,
  'ENL-RCP'
) ON CONFLICT (id) DO NOTHING;

-- Academic Programmes (Classes VI - X)
INSERT INTO public.academic_programmes (class_code, class_label, sort_order, description, eligibility) VALUES
  ('VI', 'Class VI', 6, 'Foundation building with core subjects and conceptual clarity.', 'Students entering Class VI (CBSE / ASSEB)'),
  ('VII', 'Class VII', 7, 'Strengthening core concepts and structured academic skills.', 'Students entering Class VII (CBSE / ASSEB)'),
  ('VIII', 'Class VIII', 8, 'Building analytical depth and readiness for higher secondary classes.', 'Students entering Class VIII (CBSE / ASSEB)'),
  ('IX', 'Class IX', 9, 'Strong board examination foundation and disciplined assessment.', 'Students entering Class IX (CBSE / ASSEB)'),
  ('X', 'Class X', 10, 'Focused board examination preparation with regular doubt-clearing.', 'Students entering Class X (CBSE / ASSEB)')
ON CONFLICT (class_code) DO NOTHING;

-- Subjects (Verified from existing website)
INSERT INTO public.subjects (name, code, description, sort_order) VALUES
  ('English', 'ENG', 'Reading comprehension, literature, and structured writing.', 1),
  ('English Grammar', 'EGR', 'Core grammar, syntax, composition, and usage.', 2),
  ('Mathematics', 'MATH', 'Conceptual problem solving, algebra, geometry, and arithmetic.', 3),
  ('Science', 'SCI', 'Physics, Chemistry, and Biology fundamentals with clarity.', 4),
  ('Social Science', 'SST', 'History, Geography, Civics, and Economics.', 5)
ON CONFLICT (code) DO NOTHING;

-- Link all 5 verified subjects to Classes VI - X
INSERT INTO public.programme_subjects (programme_id, subject_id)
SELECT p.id, s.id FROM public.academic_programmes p CROSS JOIN public.subjects s
ON CONFLICT DO NOTHING;

-- Initial Batches reflecting verified timings (7:00 AM - 9:00 AM and 3:00 PM - 5:00 PM)
INSERT INTO public.batches (name, programme_id, start_time, end_time, class_days, monthly_fee_paise)
SELECT 'Morning Batch (Classes VI–X)', id, '07:00', '09:00', ARRAY['Mon','Tue','Wed','Thu','Fri','Sat'], 100000
FROM public.academic_programmes WHERE class_code = 'VI'
ON CONFLICT DO NOTHING;

INSERT INTO public.batches (name, programme_id, start_time, end_time, class_days, monthly_fee_paise)
SELECT 'Evening Batch (Classes VI–X)', id, '15:00', '17:00', ARRAY['Mon','Tue','Wed','Thu','Fri','Sat'], 100000
FROM public.academic_programmes WHERE class_code = 'X'
ON CONFLICT DO NOTHING;

-- Default Popup Settings (Linked to poster; disabled until an active exam is published)
INSERT INTO public.scholarship_popup_settings (
  id, is_enabled, poster_url, title, description, cta_label, delay_seconds
) VALUES (
  1,
  TRUE,
  '/images/scholarship-banner.jpeg',
  'Scholarship Test 2026',
  'Limited seats available for our scholarship test. Apply now and showcase your potential.',
  'Apply for Scholarship',
  2
) ON CONFLICT (id) DO NOTHING;

-- Reminder Settings (Manual by default until provider credentials are configured)
INSERT INTO public.reminder_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

-- Website Content Sections
INSERT INTO public.website_content (section_key, content) VALUES
  ('hero', '{
    "headline": "Building strong foundations for a brighter future.",
    "description": "Structured academic learning and personalized guidance for students of Classes VI–X in Hailakandi.",
    "primaryCta": "Explore Academic Programmes",
    "secondaryCta": "Apply for Admission"
  }'::jsonb),
  ('about', '{
    "title": "About Enlight Coaching Centre",
    "intro": "Enlight Coaching Centre provides quality education for students from Class VI to Class X. We believe in nurturing young minds through structured, concept-based learning.",
    "philosophy": "Our approach prioritizes conceptual clarity over rote learning, disciplined study habits with regular assessments, and small batch sizes so every student receives individual attention.",
    "pillars": [
      {"title": "Conceptual Clarity", "description": "Deep understanding of core subjects rather than rote memorization."},
      {"title": "Disciplined Learning", "description": "Structured curriculum and regular assessments to track progress."},
      {"title": "Small Batches", "description": "Limited strength per class ensures individual attention and care."},
      {"title": "Student Support", "description": "Dedicated doubt-clearing sessions and personalized academic guidance."}
    ]
  }'::jsonb),
  ('director', '{
    "name": "Murshidul Alom Laskar",
    "designation": "Managing Director",
    "photoUrl": "/images/director-murshidul.png",
    "bio": "Murshidul Alom Laskar is the Managing Director of Enlight Coaching Centre. With years of experience in education and a passion for student development, he has built Enlight on the principles of quality, integrity, and excellence.",
    "vision": "His vision is to create a learning environment where every student feels valued, understood, and capable of achieving their academic goals.",
    "quote": "Education is not just about marks; it is about building confident, knowledgeable individuals ready to face the world."
  }'::jsonb),
  ('admissions_status', '{
    "isOpen": true,
    "sessionLabel": "Academic Session 2026–2027",
    "note": "Admissions are open for Classes VI–X (CBSE & ASSEB)."
  }'::jsonb),
  ('seo', '{
    "siteTitle": "Enlight Coaching Centre | Classes VI–X Academic Coaching, Hailakandi",
    "metaDescription": "Enlight Coaching Centre in Hailakandi offers structured CBSE & ASSEB academic coaching for Classes VI–X in English, Mathematics, Science, and Social Science."
  }'::jsonb)
ON CONFLICT (section_key) DO NOTHING;
