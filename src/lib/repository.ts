import crypto from "node:crypto";
import { createServiceRoleClient } from "./supabase/admin";
import { isLocalTestMode, isSupabaseConfigured } from "./supabase/config";
import { readLocalDb, writeLocalDb } from "./local-db";
import type {
  AcademicProgramme,
  AcademicStream,
  AdmissionApplication,
  Announcement,
  AuditLog,
  Batch,
  CommunicationLog,
  InstitutionSettings,
  MonthlyFee,
  Payment,
  ReminderSettings,
  ScholarshipApplication,
  ScholarshipExam,
  ScholarshipPopupSettings,
  StreamSubjectMapping,
  Student,
  Subject,
  WebsiteContentBundle,
} from "./types";

function useSupabase() {
  if (isSupabaseConfigured()) return true;
  if (isLocalTestMode()) return false;
  throw new Error(
    "Database not configured. Configure Supabase environment variables or enable ENLIGHT_LOCAL_TEST_MODE=true for isolated testing."
  );
}

// =============================================================================
// PUBLIC READS (Only published institutional content — NEVER private records)
// =============================================================================
export async function getPublicSiteData(): Promise<{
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
  if (!useSupabase()) {
    const db = readLocalDb();
    const now = Date.now();
    return {
      institution: db.institution_settings,
      programmes: db.academic_programmes
        .filter((p) => p.is_active)
        .sort((a, b) => a.sort_order - b.sort_order),
      streams: (db.academic_streams ?? [])
        .filter((s) => s.is_active)
        .sort((a, b) => a.sort_order - b.sort_order),
      streamSubjects: db.stream_subjects ?? [],
      subjects: db.subjects
        .filter((s) => s.is_active)
        .sort((a, b) => a.sort_order - b.sort_order),
      batches: db.batches.filter((b) => b.is_active && !b.archived_at),
      announcements: db.announcements
        .filter(
          (a) =>
            a.is_published &&
            (!a.expires_at || new Date(a.expires_at).getTime() > now)
        )
        .sort(
          (a, b) =>
            new Date(b.published_at).getTime() -
            new Date(a.published_at).getTime()
        ),
      scholarshipExams: db.scholarship_exams.filter((e) =>
        ["registration_open", "registration_closed", "completed"].includes(
          e.status
        )
      ),
      popupSettings: db.scholarship_popup_settings,
      content: db.website_content,
    };
  }

  const supabase = createServiceRoleClient()!;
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
    supabase.from("institution_settings").select("*").eq("id", 1).single(),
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
    supabase.from("scholarship_popup_settings").select("*").eq("id", 1).single(),
    supabase.from("website_content").select("*"),
    supabase.from("academic_streams").select("*").eq("is_active", true).order("sort_order"),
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

  const fallbackDefaults = (await import("./local-db")).getInitialVerifiedDatabase();

  return {
    institution: instRes.data ?? fallbackDefaults.institution_settings,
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
    popupSettings: popupRes.data ?? fallbackDefaults.scholarship_popup_settings,
    content: {
      hero: (contentMap.get("hero") as WebsiteContentBundle["hero"]) ?? fallbackDefaults.website_content.hero,
      about: (contentMap.get("about") as WebsiteContentBundle["about"]) ?? fallbackDefaults.website_content.about,
      director: (contentMap.get("director") as WebsiteContentBundle["director"]) ?? fallbackDefaults.website_content.director,
      admissions_status: (contentMap.get("admissions_status") as WebsiteContentBundle["admissions_status"]) ?? fallbackDefaults.website_content.admissions_status,
      faqs: (contentMap.get("faqs") as WebsiteContentBundle["faqs"]) ?? fallbackDefaults.website_content.faqs,
      social: (contentMap.get("social") as WebsiteContentBundle["social"]) ?? fallbackDefaults.website_content.social,
      seo: (contentMap.get("seo") as WebsiteContentBundle["seo"]) ?? fallbackDefaults.website_content.seo,
    },
  };
}

// =============================================================================
// PUBLIC SUBMISSIONS (Controlled write-only endpoints)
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
  const ref = `ADM-${new Date().getFullYear()}-${crypto
    .randomBytes(3)
    .toString("hex")
    .toUpperCase()}`;

  if (!useSupabase()) {
    const db = readLocalDb();
    if (!input.is_walk_in && !db.website_content.admissions_status.isOpen) {
      throw new Error("Online admissions are currently closed.");
    }
    const now = new Date().toISOString();
    const app: AdmissionApplication = {
      id: crypto.randomUUID(),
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
      reviewed_by: null,
      reviewed_at: null,
      converted_student_id: null,
      admin_notes: null,
      created_at: now,
      updated_at: now,
    };
    db.admission_applications.unshift(app);
    writeLocalDb(db);
    return app;
  }

  const supabase = createServiceRoleClient()!;
  if (!input.is_walk_in) {
    const { data: admStatus } = await supabase
      .from("website_content")
      .select("content")
      .eq("section_key", "admissions_status")
      .single();
    if (admStatus?.content && (admStatus.content as { isOpen?: boolean }).isOpen === false) {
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
  const code = `SCH-${new Date().getFullYear()}-${crypto
    .randomBytes(3)
    .toString("hex")
    .toUpperCase()}`;

  if (!useSupabase()) {
    const db = readLocalDb();
    const exam = db.scholarship_exams.find((e) => e.id === input.exam_id);
    if (!exam) throw new Error("Scholarship examination not found.");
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
    const duplicate = db.scholarship_applications.find(
      (a) =>
        a.exam_id === input.exam_id &&
        a.guardian_phone.replace(/\D/g, "").slice(-10) ===
          input.guardian_phone.replace(/\D/g, "").slice(-10) &&
        a.student_name.trim().toLowerCase() ===
          input.student_name.trim().toLowerCase()
    );
    if (duplicate) {
      throw new Error(
        "An application for this student and guardian phone already exists for this examination."
      );
    }

    const now = new Date().toISOString();
    const app: ScholarshipApplication = {
      id: crypto.randomUUID(),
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
      payment_status: exam.registration_fee_paise === 0 ? "verified" : "pending_verification",
      payment_verified_by: null,
      payment_verified_at: null,
      admit_card_number: null,
      admit_card_generated_at: null,
      guardian_consent: input.guardian_consent,
      status: "submitted",
      is_walk_in: Boolean(input.is_walk_in),
      admin_notes: null,
      created_at: now,
      updated_at: now,
    };
    db.scholarship_applications.unshift(app);
    writeLocalDb(db);
    return app;
  }

  const supabase = createServiceRoleClient()!;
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
      payment_status: exam.registration_fee_paise === 0 ? "verified" : "pending_verification",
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
export async function getAdminBundle() {
  if (!useSupabase()) {
    return readLocalDb();
  }
  const supabase = createServiceRoleClient()!;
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
    supabase.from("institution_settings").select("*").eq("id", 1).single(),
    supabase.from("academic_programmes").select("*").order("sort_order"),
    supabase.from("subjects").select("*").order("sort_order"),
    supabase.from("batches").select("*").order("created_at", { ascending: false }),
    supabase.from("students").select("*").order("created_at", { ascending: false }),
    supabase.from("admission_applications").select("*").order("created_at", { ascending: false }),
    supabase.from("monthly_fees").select("*").order("due_date", { ascending: false }),
    supabase.from("payments").select("*").order("created_at", { ascending: false }),
    supabase.from("scholarship_exams").select("*").order("created_at", { ascending: false }),
    supabase.from("scholarship_applications").select("*").order("created_at", { ascending: false }),
    supabase.from("scholarship_popup_settings").select("*").eq("id", 1).single(),
    supabase.from("announcements").select("*").order("published_at", { ascending: false }),
    supabase.from("website_content").select("*"),
    supabase.from("reminder_settings").select("*").eq("id", 1).single(),
    supabase.from("communication_logs").select("*").order("sent_at", { ascending: false }).limit(100),
    supabase.from("audit_logs").select("*").order("created_at", { ascending: false }).limit(100),
    supabase.from("academic_streams").select("*").order("sort_order"),
    supabase.from("stream_subjects").select("*"),
  ]);

  const fallback = (await import("./local-db")).getInitialVerifiedDatabase();
  const contentMap = new Map<string, unknown>();
  for (const r of contentRows.data ?? []) contentMap.set(r.section_key, r.content);

  return {
    institution_settings: inst.data ?? fallback.institution_settings,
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
    scholarship_popup_settings: popup.data ?? fallback.scholarship_popup_settings,
    announcements: anns.data ?? [],
    website_content: {
      hero: (contentMap.get("hero") as WebsiteContentBundle["hero"]) ?? fallback.website_content.hero,
      about: (contentMap.get("about") as WebsiteContentBundle["about"]) ?? fallback.website_content.about,
      director: (contentMap.get("director") as WebsiteContentBundle["director"]) ?? fallback.website_content.director,
      admissions_status: (contentMap.get("admissions_status") as WebsiteContentBundle["admissions_status"]) ?? fallback.website_content.admissions_status,
      faqs: (contentMap.get("faqs") as WebsiteContentBundle["faqs"]) ?? fallback.website_content.faqs,
      social: (contentMap.get("social") as WebsiteContentBundle["social"]) ?? fallback.website_content.social,
      seo: (contentMap.get("seo") as WebsiteContentBundle["seo"]) ?? fallback.website_content.seo,
    },
    reminder_settings: reminders.data ?? fallback.reminder_settings,
    communication_logs: commLogs.data ?? [],
    audit_logs: auditLogs.data ?? [],
  };
}
