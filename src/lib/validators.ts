import { z } from "zod";

const phoneRegex = /^(\+91[\s-]?)?[6-9]\d{9}$/;

export const SUPPORTED_CLASSES = [
  "Class VI",
  "Class VII",
  "Class VIII",
  "Class IX",
  "Class X",
  "Class XI",
  "Class XII",
] as const;

export const admissionApplicationSchema = z.object({
  student_name: z.string().trim().min(2, "Student's full name is required").max(120),
  class_applying_for: z.enum(SUPPORTED_CLASSES),
  current_school: z.string().trim().min(2, "Current school name is required").max(160),
  guardian_name: z.string().trim().min(2, "Guardian's full name is required").max(120),
  guardian_phone: z
    .string()
    .trim()
    .regex(phoneRegex, "Enter a valid 10-digit Indian mobile number"),
  guardian_email: z
    .string()
    .trim()
    .email("Enter a valid email address")
    .optional()
    .or(z.literal("")),
  preferred_batch_id: z.string().uuid().optional().or(z.literal("")),
  stream_id: z.string().uuid().optional().or(z.literal("")),
  message: z.string().trim().max(1000).optional().or(z.literal("")),
  guardian_consent: z
    .boolean()
    .refine((v) => v === true, {
      message: "Guardian consent and privacy acknowledgement is required",
    }),
  website_hp: z.string().max(0).optional(), // Honeypot field
});

export const scholarshipApplicationSchema = z.object({
  exam_id: z.string().min(1, "Examination selection is required"),
  student_name: z.string().trim().min(2, "Student's full name is required").max(120),
  current_class: z.string().trim().min(1, "Current class is required").max(40),
  applying_class: z.enum(SUPPORTED_CLASSES),
  current_school: z.string().trim().min(2, "Current school name is required").max(160),
  guardian_name: z.string().trim().min(2, "Guardian's full name is required").max(120),
  guardian_phone: z
    .string()
    .trim()
    .regex(phoneRegex, "Enter a valid 10-digit Indian mobile number"),
  whatsapp_number: z
    .string()
    .trim()
    .regex(phoneRegex, "Enter a valid 10-digit WhatsApp number"),
  guardian_email: z
    .string()
    .trim()
    .email("Enter a valid email address")
    .optional()
    .or(z.literal("")),
  address: z.string().trim().max(300).optional().or(z.literal("")),
  upi_transaction_ref: z
    .string()
    .trim()
    .max(80)
    .optional()
    .or(z.literal("")),
  payment_screenshot_url: z
    .string()
    .trim()
    .max(500)
    .optional()
    .or(z.literal("")),
  guardian_consent: z
    .boolean()
    .refine((v) => v === true, {
      message: "Guardian consent and privacy acknowledgement is required",
    }),
  website_hp: z.string().max(0).optional(),
});

export const studentCreateSchema = z.object({
  full_name: z.string().trim().min(2).max(120),
  programme_id: z.string().min(1).nullable().optional(),
  class_label: z.string().trim().min(1).max(40),
  school_name: z.string().trim().max(160).default(""),
  guardian_name: z.string().trim().min(2).max(120),
  guardian_phone: z.string().trim().regex(phoneRegex, "Valid 10-digit mobile number required"),
  guardian_email: z.string().trim().email().nullable().optional().or(z.literal("")),
  batch_id: z.string().min(1).nullable().optional(),
  admission_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  monthly_fee_paise: z.number().int().min(0).max(5000000),
  fee_due_day: z.number().int().min(1).max(28).default(10),
  status: z.enum(["active", "inactive", "archived"]).default("active"),
  notes: z.string().trim().max(1000).nullable().optional(),
});

export const batchSchema = z.object({
  name: z.string().trim().min(2).max(120),
  programme_id: z.string().min(1),
  start_time: z.string().regex(/^\d{2}:\d{2}$/),
  end_time: z.string().regex(/^\d{2}:\d{2}$/),
  class_days: z.array(z.string()).min(1),
  capacity: z.number().int().positive().nullable().optional(),
  teacher_name: z.string().trim().max(120).nullable().optional(),
  monthly_fee_paise: z.number().int().min(0).max(5000000),
  is_active: z.boolean().default(true),
  subject_ids: z.array(z.string()).optional(),
});

export const paymentRecordSchema = z.object({
  monthly_fee_id: z.string().min(1),
  amount_paise: z.number().int().positive("Payment amount must be greater than zero"),
  payment_method: z.enum(["cash", "upi", "bank_transfer"]),
  payment_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  transaction_ref: z.string().trim().max(120).nullable().optional(),
  notes: z.string().trim().max(500).nullable().optional(),
});

export const generateMonthlyFeesSchema = z.object({
  billing_month: z.string().regex(/^\d{4}-\d{2}$/, "Use YYYY-MM format"),
});

export const scholarshipExamSchema = z.object({
  title: z.string().trim().min(3).max(160),
  slug: z.string().trim().min(3).max(100).regex(/^[a-z0-9-]+$/),
  short_description: z.string().trim().min(5, "Description is too short.").max(2000, "Description must be 2000 characters or fewer."),
  eligible_classes: z.string().trim().min(2).max(120),
  registration_open_at: z.string().nullable().optional(),
  registration_deadline: z.string().nullable().optional(),
  exam_datetime: z.string().nullable().optional(),
  venue: z.string().trim().max(240).default(""),
  instructions: z.string().trim().max(2000).default(""),
  benefits: z.string().trim().max(1000).default(""),
  status: z.enum(["draft", "registration_open", "registration_closed", "completed", "archived"]),
  registration_fee_paise: z.number().int().min(0).max(1000000).default(5000),
  upi_id: z.string().trim().min(3).max(120).default("8011422499-3@ybl"),
  upi_recipient_name: z.string().trim().min(2).max(120).default("Enlight Coaching Centre"),
  upi_payment_note: z.string().trim().min(2).max(120).default("Scholarship Registration"),
  upi_recipient_confirmed: z.boolean().default(false),
});

export const popupSettingsSchema = z.object({
  is_enabled: z.boolean(),
  exam_id: z.string().nullable().optional(),
  poster_url: z.string().trim().max(500).default(""),
  title: z.string().trim().min(2).max(140),
  description: z.string().trim().min(2).max(1000, "Popup description must be 1000 characters or fewer."),
  cta_label: z.string().trim().min(2).max(60),
  start_at: z.string().nullable().optional(),
  end_at: z.string().nullable().optional(),
  delay_seconds: z.number().int().min(0).max(30),
});

export const announcementSchema = z.object({
  title: z.string().trim().min(3).max(180),
  description: z.string().trim().min(5).max(2000),
  published_at: z.string().optional(),
  expires_at: z.string().nullable().optional(),
  attachment_url: z.string().trim().max(500).nullable().optional(),
  is_published: z.boolean().default(true),
});
