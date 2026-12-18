import crypto from "node:crypto";
import { unstable_cache } from "next/cache";
import { createServiceRoleClient } from "./supabase/admin";
import { createPublicAnonClient } from "./supabase/public";
import type {
  AcademicProgramme,
  AcademicStream,
  AdminBundle,
  AdmissionApplication,
  Announcement,
  Batch,
  InstitutionSettings,
  ScholarshipApplication,
  ScholarshipExam,
  ScholarshipPopupSettings,
  StreamSubjectMapping,
  Subject,
  WebsiteContentBundle,
} from "./types";

const EMPTY_INSTITUTION: InstitutionSettings = {
  id: 1,
  institution_name: "Enlight Coaching Centre",
  tagline: "Building strong foundations for a brighter future.",
  logo_url: "/images/enlight-logo.png",
  address: "",
  phone_primary: "",
  phone_alternate: null,
  phone_discrepancy_confirmed: false,
  email: null,
  academic_session: "",
  default_monthly_fee_paise: 100000,
  default_fee_due_day: 10,
  receipt_prefix: "ENL-RCP",
  updated_at: "",
};

const EMPTY_POPUP: ScholarshipPopupSettings = {
  id: 1,
  is_enabled: false,
  exam_id: null,
  poster_url: "",
  title: "",
  description: "",
  cta_label: "Apply for Scholarship",
  start_at: null,
  end_at: null,
  delay_seconds: 2,
  updated_at: "",
};

const EMPTY_CONTENT: WebsiteContentBundle = {
  hero: {
    headline: "",
    description: "",
    primaryCta: "Explore Academic Programmes",
    secondaryCta: "Apply for Admission",
  },
  about: { title: "", intro: "", philosophy: "", pillars: [] },
  director: {
    name: "",
    designation: "",
    photoUrl: "/images/director-murshidul.png",
    bio: "",
    vision: "",
    quote: "",
  },
  admissions_status: { isOpen: false, sessionLabel: "", note: "" },
  faqs: [],
  social: { facebookUrl: "", instagramUrl: "" },
  seo: { siteTitle: "Enlight Coaching Centre", metaDescription: "" },
};

function requireServiceClient() {
  const client = createServiceRoleClient();
  if (!client) {
    throw new Error(
      "Supabase server credentials are not configured. Set SUPABASE_SERVICE_ROLE_KEY in environment variables."
    );
  }
  return client;
}

// =============================================================================
// PUBLIC READS (Directly from Supabase via Service Role or Anon RLS)
// =============================================================================
async function fetchPublicSiteData(): Promise<{
  institution: InstitutionSettings;
  programmes: AcademicProgramme[];
  streams: AcademicStream[];
  streamSubjects: StreamSubjectMapping[];
  subjects: Subject[];
  batches: Batch[];
  announcements: Announcement[];
  scholarshipExams: ScholarshipExam[];
  popupSettings: ScholarshipPopupSettings;
  content: WebsiteContentBundle;
}> {
  const supabase = createServiceRoleClient() ?? createPublicAnonClient();
  if (!supabase) {
    console.warn(
      "Supabase is not configured. Returning empty public site state until NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are set."
    );
    return {
      institution: EMPTY_INSTITUTION,
      programmes: [],
      streams: [],
      streamSubjects: [],
      subjects: [],
      batches: [],
      announcements: [],
      scholarshipExams: [],
      popupSettings: EMPTY_POPUP,
      content: EMPTY_CONTENT,
    };
  }

  const [
    instRes,
    progRes,
    subjRes,
    progSubjRes,
    batchRes,
    batchSubjRes,
    annRes,
    examRes,
    popupRes,
    contentRes,
    streamRes,
    streamSubjRes,
  ] = await Promise.all([
    supabase.from("institution_settings").select("*").eq("id", 1).maybeSingle(),
    supabase
      .from("academic_programmes")
      .select("*")
      .eq("is_active", true)
      .order("sort_order"),
    supabase
      .from("subjects")
      .select("*")
      .eq("is_active", true)
      .order("sort_order"),
    supabase.from("programme_subjects").select("*"),
    supabase
      .from("batches")
      .select("*")
      .eq("is_active", true)
      .is("archived_at", null),
    supabase.from("batch_subjects").select("*"),
    supabase
      .from("announcements")
      .select("*")
      .eq("is_published", true)
      .order("published_at", { ascending: false }),
    supabase
      .from("scholarship_exams")
      .select("*")
      .in("status", ["registration_open", "registration_closed", "completed"])
      .order("created_at", { ascending: false }),
    supabase
      .from("scholarship_popup_settings")
      .select("*")
      .eq("id", 1)
      .maybeSingle(),
    supabase.from("website_content").select("*"),
    supabase
      .from("academic_streams")
      .select("*")
      .eq("is_active", true)
      .order("sort_order"),
    supabase.from("stream_subjects").select("*"),
  ]);

  const now = Date.now();
  const progSubjMap = new Map<string, string[]>();
  for (const row of progSubjRes.data ?? []) {
    const arr = progSubjMap.get(row.programme_id) ?? [];
    arr.push(row.subject_id);
    progSubjMap.set(row.programme_id, arr);
  }
  const batchSubjMap = new Map<string, string[]>();
  for (const row of batchSubjRes.data ?? []) {
    const arr = batchSubjMap.get(row.batch_id) ?? [];
    arr.push(row.subject_id);
    batchSubjMap.set(row.batch_id, arr);
  }

  const contentMap = new Map<string, unknown>();
  for (const row of contentRes.data ?? []) {
    contentMap.set(row.section_key, row.content);
  }

  return {
    institution: instRes.data ?? EMPTY_INSTITUTION,
    programmes: (progRes.data ?? []).map((p) => ({
      ...p,
      subject_ids: progSubjMap.get(p.id) ?? [],
    })),
    streams: streamRes.data ?? [],
    streamSubjects: streamSubjRes.data ?? [],
    subjects: subjRes.data ?? [],
    batches: (batchRes.data ?? []).map((b) => ({
      ...b,
      subject_ids: batchSubjMap.get(b.id) ?? [],
    })),
    announcements: (annRes.data ?? []).filter(
      (a) => !a.expires_at || new Date(a.expires_at).getTime() > now
    ),
    scholarshipExams: examRes.data ?? [],
    popupSettings: popupRes.data ?? EMPTY_POPUP,
    content: {
      hero:
        (contentMap.get("hero") as WebsiteContentBundle["hero"]) ??
        EMPTY_CONTENT.hero,
      about:
        (contentMap.get("about") as WebsiteContentBundle["about"]) ??
        EMPTY_CONTENT.about,
      director:
        (contentMap.get("director") as WebsiteContentBundle["director"]) ??
        EMPTY_CONTENT.director,
      admissions_status:
        (contentMap.get(
          "admissions_status"
        ) as WebsiteContentBundle["admissions_status"]) ??
        EMPTY_CONTENT.admissions_status,
      faqs:
        (contentMap.get("faqs") as WebsiteContentBundle["faqs"]) ??
        EMPTY_CONTENT.faqs,
      social:
        (contentMap.get("social") as WebsiteContentBundle["social"]) ??
        EMPTY_CONTENT.social,
      seo:
        (contentMap.get("seo") as WebsiteContentBundle["seo"]) ??
        EMPTY_CONTENT.seo,
    },
  };
}

export const getPublicSiteData = unstable_cache(
  fetchPublicSiteData,
  ["public-site-data"],
  { revalidate: 60, tags: ["public-site-data"] }
);

// =============================================================================
// PUBLIC SUBMISSIONS (Controlled server-side endpoints)
// =============================================================================
export async function submitPublicAdmission(input: {
  student_name: string;
  class_applying_for: string;
  current_school: string;
  guardian_name: string;
  guardian_phone: string;
  guardian_email?: string;
  preferred_batch_id?: string;
  stream_id?: string;
  message?: string;
  guardian_consent: boolean;
  is_walk_in?: boolean;
}): Promise<AdmissionApplication> {
  const supabase = requireServiceClient();
  const ref = `ADM-${new Date().getFullYear()}-${crypto
    .randomBytes(3)
    .toString("hex")
    .toUpperCase()}`;

  if (!input.is_walk_in) {
    const { data: admStatus } = await supabase
      .from("website_content")
      .select("content")
      .eq("section_key", "admissions_status")
      .maybeSingle();
    if (
      admStatus?.content &&
      (admStatus.content as { isOpen?: boolean }).isOpen === false
    ) {
      throw new Error("Online admissions are currently closed.");
    }
  }

  const { data, error } = await supabase
    .from("admission_applications")
    .insert({
      application_ref: ref,
      student_name: input.student_name,
      class_applying_for: input.class_applying_for,
      current_school: input.current_school,
      guardian_name: input.guardian_name,
      guardian_phone: input.guardian_phone,
      guardian_email: input.guardian_email || null,
      preferred_batch_id: input.preferred_batch_id || null,
      stream_id: input.stream_id || null,
      message: input.message || null,
      guardian_consent: input.guardian_consent,
      status: "new",
      is_walk_in: Boolean(input.is_walk_in),
    })
    .select("*")
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function submitPublicScholarshipApplication(input: {
  exam_id: string;
  student_name: string;
  current_class: string;
  applying_class: string;
  current_school: string;
  guardian_name: string;
  guardian_phone: string;
  whatsapp_number: string;
  guardian_email?: string;
  address?: string;
  upi_transaction_ref?: string;
  payment_screenshot_url?: string;
  guardian_consent: boolean;
  is_walk_in?: boolean;
}): Promise<ScholarshipApplication> {
  const supabase = requireServiceClient();
  const code = `SCH-${new Date().getFullYear()}-${crypto
    .randomBytes(3)
    .toString("hex")
    .toUpperCase()}`;

  const { data: exam, error: examErr } = await supabase
    .from("scholarship_exams")
    .select("*")
    .eq("id", input.exam_id)
    .single();

  if (examErr || !exam) throw new Error("Scholarship examination not found.");
  if (exam.status !== "registration_open") {
    throw new Error("Registration for this examination is currently closed.");
  }
  if (
    exam.registration_deadline &&
    new Date(exam.registration_deadline).getTime() < Date.now()
  ) {
    throw new Error("Registration deadline has passed.");
  }
  if (exam.registration_fee_paise > 0 && !input.payment_screenshot_url) {
    throw new Error("Payment screenshot upload is required for this examination.");
  }

  const { data, error } = await supabase
    .from("scholarship_applications")
    .insert({
      application_code: code,
      exam_id: input.exam_id,
      student_name: input.student_name,
      current_class: input.current_class,
      applying_class: input.applying_class,
      current_school: input.current_school,
      guardian_name: input.guardian_name,
      guardian_phone: input.guardian_phone,
      whatsapp_number: input.whatsapp_number,
      guardian_email: input.guardian_email || null,
      address: input.address || null,
      upi_transaction_ref: input.upi_transaction_ref || "",
      payment_screenshot_url: input.payment_screenshot_url || "",
      payment_status:
        exam.registration_fee_paise === 0 ? "verified" : "pending_verification",
      guardian_consent: input.guardian_consent,
      status: "submitted",
      is_walk_in: Boolean(input.is_walk_in),
    })
    .select("*")
    .single();

  if (error) {
    if (error.code === "23505") {
      throw new Error(
        "An application for this student and guardian phone already exists for this examination."
      );
    }
    throw new Error(error.message);
  }
  return data;
}

// =============================================================================
// ADMIN DATA ACCESS (Only called after requireAdmin())
// =============================================================================
export async function getAdminBundle(): Promise<AdminBundle> {
  const supabase = requireServiceClient();
  const [
    inst,
    progs,
    subjs,
    batches,
    students,
    admissions,
    fees,
    payments,
    exams,
    schApps,
    popup,
    anns,
    contentRows,
    reminders,
    commLogs,
    auditLogs,
    streams,
    streamSubjs,
  ] = await Promise.all([
    supabase.from("institution_settings").select("*").eq("id", 1).maybeSingle(),
    supabase.from("academic_programmes").select("*").order("sort_order"),
    supabase.from("subjects").select("*").order("sort_order"),
    supabase.from("batches").select("*").order("created_at", { ascending: false }),
    supabase.from("students").select("*").order("created_at", { ascending: false }),
    supabase
      .from("admission_applications")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase.from("monthly_fees").select("*").order("due_date", { ascending: false }),
    supabase.from("payments").select("*").order("created_at", { ascending: false }),
    supabase
      .from("scholarship_exams")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase
      .from("scholarship_applications")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase
      .from("scholarship_popup_settings")
      .select("*")
      .eq("id", 1)
      .maybeSingle(),
    supabase
      .from("announcements")
      .select("*")
      .order("published_at", { ascending: false }),
    supabase.from("website_content").select("*"),
    supabase.from("reminder_settings").select("*").eq("id", 1).maybeSingle(),
    supabase
      .from("communication_logs")
      .select("*")
      .order("sent_at", { ascending: false })
      .limit(100),
    supabase
      .from("audit_logs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100),
    supabase.from("academic_streams").select("*").order("sort_order"),
    supabase.from("stream_subjects").select("*"),
  ]);

  const contentMap = new Map<string, unknown>();
  for (const r of contentRows.data ?? []) contentMap.set(r.section_key, r.content);

  return {
    institution_settings: inst.data ?? EMPTY_INSTITUTION,
    academic_programmes: progs.data ?? [],
    academic_streams: streams.data ?? [],
    stream_subjects: streamSubjs.data ?? [],
    subjects: subjs.data ?? [],
    batches: batches.data ?? [],
    students: students.data ?? [],
    admission_applications: admissions.data ?? [],
    monthly_fees: fees.data ?? [],
    payments: payments.data ?? [],
    scholarship_exams: exams.data ?? [],
    scholarship_applications: schApps.data ?? [],
    scholarship_popup_settings: popup.data ?? EMPTY_POPUP,
    announcements: anns.data ?? [],
    website_content: {
      hero:
        (contentMap.get("hero") as WebsiteContentBundle["hero"]) ??
        EMPTY_CONTENT.hero,
      about:
        (contentMap.get("about") as WebsiteContentBundle["about"]) ??
        EMPTY_CONTENT.about,
      director:
        (contentMap.get("director") as WebsiteContentBundle["director"]) ??
        EMPTY_CONTENT.director,
      admissions_status:
        (contentMap.get(
          "admissions_status"
        ) as WebsiteContentBundle["admissions_status"]) ??
        EMPTY_CONTENT.admissions_status,
      faqs:
        (contentMap.get("faqs") as WebsiteContentBundle["faqs"]) ??
        EMPTY_CONTENT.faqs,
      social:
        (contentMap.get("social") as WebsiteContentBundle["social"]) ??
        EMPTY_CONTENT.social,
      seo:
        (contentMap.get("seo") as WebsiteContentBundle["seo"]) ??
        EMPTY_CONTENT.seo,
    },
    reminder_settings: reminders.data ?? {
      id: 1,
      is_enabled: false,
      days_before_due: 3,
      overdue_frequency_days: 3,
      send_time_ist: "10:00",
      preferred_channel: "manual",
      upcoming_template: "",
      due_today_template: "",
      overdue_template: "",
      updated_at: "",
    },
    communication_logs: commLogs.data ?? [],
    audit_logs: auditLogs.data ?? [],
  };
}
