export type AdminRole = "super_admin" | "admin";

export interface AdminProfile {
  id: string;
  email: string;
  full_name: string;
  role: AdminRole;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface InstitutionSettings {
  id: number;
  institution_name: string;
  tagline: string;
  logo_url: string;
  address: string;
  phone_primary: string;
  phone_alternate: string | null;
  phone_discrepancy_confirmed: boolean;
  email: string | null;
  academic_session: string;
  default_monthly_fee_paise: number;
  default_fee_due_day: number;
  receipt_prefix: string;
  updated_at: string;
}

export interface AcademicProgramme {
  id: string;
  class_code: string;
  class_label: string;
  sort_order: number;
  description: string;
  eligibility: string;
  is_active: boolean;
  subject_ids?: string[];
}

export interface Subject {
  id: string;
  name: string;
  code: string;
  description: string;
  sort_order: number;
  is_active: boolean;
}

export interface AcademicStream {
  id: string;
  name: string;
  code: string;
  description: string;
  is_active: boolean;
  sort_order: number;
  subject_ids?: string[];
}

export interface StreamSubjectMapping {
  stream_id: string;
  programme_id: string;
  subject_id: string;
}

export interface Batch {
  id: string;
  name: string;
  programme_id: string;
  stream_id?: string | null;
  start_time: string; // HH:MM
  end_time: string;   // HH:MM
  class_days: string[];
  capacity: number | null;
  teacher_name: string | null;
  monthly_fee_paise: number;
  is_active: boolean;
  archived_at: string | null;
  subject_ids?: string[];
}

export type StudentStatus = "active" | "inactive" | "archived";

export interface Student {
  id: string;
  student_code: string;
  full_name: string;
  programme_id: string | null;
  stream_id?: string | null;
  class_label: string;
  school_name: string;
  guardian_name: string;
  guardian_phone: string;
  guardian_email: string | null;
  batch_id: string | null;
  admission_date: string;
  monthly_fee_paise: number;
  fee_due_day: number;
  status: StudentStatus;
  notes: string | null;
  source_application_id: string | null;
  created_at: string;
  updated_at: string;
}

export type AdmissionStatus = "new" | "under_review" | "approved" | "rejected";

export interface AdmissionApplication {
  id: string;
  application_ref: string;
  student_name: string;
  class_applying_for: string;
  current_school: string;
  guardian_name: string;
  guardian_phone: string;
  guardian_email: string | null;
  preferred_batch_id: string | null;
  stream_id?: string | null;
  message: string | null;
  guardian_consent: boolean;
  status: AdmissionStatus;
  is_walk_in: boolean;
  reviewed_by: string | null;
  reviewed_at: string | null;
  converted_student_id: string | null;
  admin_notes: string | null;
  created_at: string;
  updated_at: string;
}

export type FeeStatus = "unpaid" | "partially_paid" | "paid" | "overdue";

export interface MonthlyFee {
  id: string;
  student_id: string;
  billing_month: string; // YYYY-MM
  original_amount_paise: number;
  concession_paise: number;
  final_payable_paise: number;
  paid_amount_paise: number;
  outstanding_paise: number;
  due_date: string; // YYYY-MM-DD
  status: FeeStatus;
  razorpay_payment_link_id: string | null;
  razorpay_payment_link_url: string | null;
  created_at: string;
  updated_at: string;
}

export type PaymentMethod = "cash" | "upi" | "bank_transfer" | "razorpay";
export type PaymentEntryType = "payment" | "reversal" | "adjustment";

export interface Payment {
  id: string;
  receipt_number: string;
  student_id: string;
  monthly_fee_id: string;
  amount_paise: number;
  payment_method: PaymentMethod;
  payment_date: string;
  transaction_ref: string | null;
  razorpay_payment_id: string | null;
  razorpay_webhook_event_id: string | null;
  entry_type: PaymentEntryType;
  reverses_payment_id: string | null;
  notes: string | null;
  recorded_by: string | null;
  created_at: string;
}

export type ScholarshipExamStatus =
  | "draft"
  | "registration_open"
  | "registration_closed"
  | "completed"
  | "archived";

export interface ScholarshipExam {
  id: string;
  title: string;
  slug: string;
  short_description: string;
  eligible_classes: string;
  registration_open_at: string | null;
  registration_deadline: string | null;
  exam_datetime: string | null;
  venue: string;
  instructions: string;
  benefits: string;
  status: ScholarshipExamStatus;
  registration_fee_paise: number;
  upi_id: string;
  upi_recipient_name: string;
  upi_payment_note: string;
  upi_recipient_confirmed: boolean;
  created_at: string;
  updated_at: string;
}

export type ScholarshipApplicationStatus = "submitted" | "verified" | "rejected";
export type ScholarshipPaymentStatus = "pending_verification" | "verified" | "rejected";

export interface ScholarshipApplication {
  id: string;
  application_code: string;
  exam_id: string;
  student_name: string;
  current_class: string;
  applying_class: string;
  current_school: string;
  guardian_name: string;
  guardian_phone: string;
  whatsapp_number: string;
  guardian_email: string | null;
  address: string | null;
  upi_transaction_ref: string;
  payment_screenshot_url: string;
  payment_status: ScholarshipPaymentStatus;
  payment_verified_by: string | null;
  payment_verified_at: string | null;
  admit_card_number: string | null;
  admit_card_generated_at: string | null;
  guardian_consent: boolean;
  status: ScholarshipApplicationStatus;
  is_walk_in: boolean;
  admin_notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface ScholarshipPopupSettings {
  id: number;
  is_enabled: boolean;
  exam_id: string | null;
  poster_url: string;
  title: string;
  description: string;
  cta_label: string;
  start_at: string | null;
  end_at: string | null;
  delay_seconds: number;
  updated_at: string;
}

export interface Announcement {
  id: string;
  title: string;
  description: string;
  published_at: string;
  expires_at: string | null;
  attachment_url: string | null;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface WebsiteHeroContent {
  headline: string;
  description: string;
  primaryCta: string;
  secondaryCta: string;
}

export interface WebsiteAboutContent {
  title: string;
  intro: string;
  philosophy: string;
  pillars: Array<{ title: string; description: string }>;
}

export interface WebsiteDirectorContent {
  name: string;
  designation: string;
  photoUrl: string;
  bio: string;
  vision: string;
  quote: string;
}

export interface WebsiteAdmissionsStatus {
  isOpen: boolean;
  sessionLabel: string;
  note: string;
}

export interface WebsiteFaqItem {
  question: string;
  answer: string;
}

export interface WebsiteSocialLinks {
  facebookUrl: string;
  instagramUrl: string;
}

export interface WebsiteSeoContent {
  siteTitle: string;
  metaDescription: string;
}

export interface WebsiteContentBundle {
  hero: WebsiteHeroContent;
  about: WebsiteAboutContent;
  director: WebsiteDirectorContent;
  admissions_status: WebsiteAdmissionsStatus;
  faqs: WebsiteFaqItem[];
  social: WebsiteSocialLinks;
  seo: WebsiteSeoContent;
}

export interface ReminderSettings {
  id: number;
  is_enabled: boolean;
  days_before_due: number;
  overdue_frequency_days: number;
  send_time_ist: string;
  preferred_channel: "whatsapp" | "sms" | "manual";
  upcoming_template: string;
  due_today_template: string;
  overdue_template: string;
  updated_at: string;
}

export interface CommunicationLog {
  id: string;
  student_id: string | null;
  monthly_fee_id: string | null;
  channel: "whatsapp" | "sms" | "manual" | "email";
  recipient: string;
  message_body: string;
  status: "queued" | "sent" | "failed" | "manual";
  failure_reason: string | null;
  provider_reference: string | null;
  sent_at: string;
  created_at: string;
}

export interface AuditLog {
  id: string;
  actor_id: string | null;
  actor_email: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  details: Record<string, unknown>;
  created_at: string;
}

export interface AdminBundle {
  institution_settings: InstitutionSettings;
  academic_programmes: AcademicProgramme[];
  academic_streams: AcademicStream[];
  stream_subjects: StreamSubjectMapping[];
  subjects: Subject[];
  batches: Batch[];
  students: Student[];
  admission_applications: AdmissionApplication[];
  monthly_fees: MonthlyFee[];
  payments: Payment[];
  scholarship_exams: ScholarshipExam[];
  scholarship_applications: ScholarshipApplication[];
  scholarship_popup_settings: ScholarshipPopupSettings;
  announcements: Announcement[];
  website_content: WebsiteContentBundle;
  reminder_settings: ReminderSettings;
  communication_logs: CommunicationLog[];
  audit_logs: AuditLog[];
}
