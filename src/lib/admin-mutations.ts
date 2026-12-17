import { createServiceRoleClient } from "./supabase/admin";
import type { AuthenticatedAdmin } from "./auth";
import type {
  AcademicStream,
  AdmissionStatus,
  Announcement,
  Batch,
  CommunicationLog,
  InstitutionSettings,
  Payment,
  ReminderSettings,
  ScholarshipApplicationStatus,
  ScholarshipExam,
  ScholarshipPaymentStatus,
  ScholarshipPopupSettings,
  Student,
  Subject,
  WebsiteContentBundle,
} from "./types";

function requireServiceClient() {
  const client = createServiceRoleClient();
  if (!client) {
    throw new Error(
      "Supabase server credentials are not configured. Set SUPABASE_SERVICE_ROLE_KEY."
    );
  }
  return client;
}

async function logAudit(
  admin: AuthenticatedAdmin,
  action: string,
  entity_type: string,
  entity_id: string | null,
  details: Record<string, unknown> = {}
) {
  const supabase = requireServiceClient();
  await supabase.from("audit_logs").insert({
    actor_id: admin.id,
    actor_email: admin.email,
    action,
    entity_type,
    entity_id,
    details,
  });
}

// =============================================================================
// STUDENTS
// =============================================================================
export async function createStudent(
  admin: AuthenticatedAdmin,
  input: Omit<
    Student,
    "id" | "student_code" | "created_at" | "updated_at" | "source_application_id"
  >
): Promise<Student> {
  const supabase = requireServiceClient();
  const { count } = await supabase
    .from("students")
    .select("*", { count: "exact", head: true });
  const code = `ENL-${new Date().getFullYear()}-${String((count ?? 0) + 1).padStart(
    4,
    "0"
  )}`;
  const { data, error } = await supabase
    .from("students")
    .insert({ ...input, student_code: code })
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  await logAudit(admin, "student.create", "student", data.id, { student_code: code });
  return data;
}

export async function updateStudent(
  admin: AuthenticatedAdmin,
  id: string,
  patch: Partial<Student>
): Promise<Student> {
  const supabase = requireServiceClient();
  const { data, error } = await supabase
    .from("students")
    .update(patch)
    .eq("id", id)
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  await logAudit(admin, "student.update", "student", id, patch as Record<string, unknown>);
  return data;
}

// =============================================================================
// BATCHES
// =============================================================================
export async function createBatch(
  admin: AuthenticatedAdmin,
  input: Omit<Batch, "id" | "archived_at">
): Promise<Batch> {
  if (input.end_time <= input.start_time) {
    throw new Error("End time must be after start time.");
  }

  const supabase = requireServiceClient();
  const { subject_ids, ...batchRow } = input;
  const { data, error } = await supabase
    .from("batches")
    .insert(batchRow)
    .select("*")
    .single();
  if (error) throw new Error(error.message);

  if (subject_ids?.length) {
    await supabase.from("batch_subjects").insert(
      subject_ids.map((sid) => ({ batch_id: data.id, subject_id: sid }))
    );
  }
  await logAudit(admin, "batch.create", "batch", data.id, { name: data.name });
  return { ...data, subject_ids };
}

export async function updateBatch(
  admin: AuthenticatedAdmin,
  id: string,
  patch: Partial<Batch>
): Promise<Batch> {
  const supabase = requireServiceClient();
  if (patch.archived_at) {
    const { count } = await supabase
      .from("students")
      .select("*", { count: "exact", head: true })
      .eq("batch_id", id)
      .eq("status", "active");
    if ((count ?? 0) > 0) {
      throw new Error(
        "Cannot archive a batch that currently has active students. Transfer students first."
      );
    }
  }
  const { subject_ids, ...batchPatch } = patch;
  const { data, error } = await supabase
    .from("batches")
    .update(batchPatch)
    .eq("id", id)
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  if (subject_ids) {
    await supabase.from("batch_subjects").delete().eq("batch_id", id);
    if (subject_ids.length) {
      await supabase
        .from("batch_subjects")
        .insert(subject_ids.map((sid) => ({ batch_id: id, subject_id: sid })));
    }
  }
  await logAudit(admin, "batch.update", "batch", id, batchPatch as Record<string, unknown>);
  return data;
}

// =============================================================================
// ADMISSIONS & TRANSACTIONAL CONVERSION
// =============================================================================
export async function updateAdmissionStatus(
  admin: AuthenticatedAdmin,
  id: string,
  status: AdmissionStatus,
  admin_notes?: string
) {
  const supabase = requireServiceClient();
  const { data, error } = await supabase
    .from("admission_applications")
    .update({
      status,
      admin_notes,
      reviewed_by: admin.id,
      reviewed_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  await logAudit(admin, "admission.status", "admission_application", id, { status });
  return data;
}

export async function convertAdmissionToStudent(
  admin: AuthenticatedAdmin,
  params: {
    application_id: string;
    batch_id: string;
    monthly_fee_paise: number;
    fee_due_day: number;
  }
): Promise<string> {
  const supabase = requireServiceClient();
  const { data, error } = await supabase.rpc("convert_admission_to_student", {
    p_application_id: params.application_id,
    p_batch_id: params.batch_id,
    p_monthly_fee_paise: params.monthly_fee_paise,
    p_fee_due_day: params.fee_due_day,
    p_admin_id: admin.id,
  });
  if (error) throw new Error(error.message);
  return data as string;
}

// =============================================================================
// FEES & PAYMENTS
// =============================================================================
export async function generateMonthlyFees(
  admin: AuthenticatedAdmin,
  billing_month: string
): Promise<{ created: number; skipped: number }> {
  const supabase = requireServiceClient();
  const { data: activeStudents, error } = await supabase
    .from("students")
    .select("*")
    .eq("status", "active");
  if (error) throw new Error(error.message);

  let created = 0;
  let skipped = 0;
  for (const st of activeStudents ?? []) {
    const dueDay = String(Math.min(Math.max(st.fee_due_day || 10, 1), 28)).padStart(
      2,
      "0"
    );
    const dueDate = `${billing_month}-${dueDay}`;
    const { error: insErr } = await supabase.from("monthly_fees").insert({
      student_id: st.id,
      billing_month,
      original_amount_paise: st.monthly_fee_paise,
      concession_paise: 0,
      final_payable_paise: st.monthly_fee_paise,
      paid_amount_paise: 0,
      due_date: dueDate,
      status: st.monthly_fee_paise === 0 ? "paid" : "unpaid",
    });
    if (insErr) {
      if (insErr.code === "23505") skipped += 1;
      else throw new Error(insErr.message);
    } else {
      created += 1;
    }
  }
  await logAudit(admin, "fees.generate_month", "monthly_fee", billing_month, {
    created,
    skipped,
  });
  return { created, skipped };
}

export async function recordPayment(
  admin: AuthenticatedAdmin | null,
  params: {
    monthly_fee_id: string;
    amount_paise: number;
    payment_method: "cash" | "upi" | "bank_transfer" | "razorpay";
    payment_date: string;
    transaction_ref?: string | null;
    notes?: string | null;
    razorpay_payment_id?: string | null;
    razorpay_webhook_event_id?: string | null;
  }
): Promise<Payment> {
  if (params.amount_paise <= 0) {
    throw new Error("Payment amount must be positive.");
  }

  const supabase = requireServiceClient();
  const { data: paymentId, error } = await supabase.rpc("record_payment_atomic", {
    p_monthly_fee_id: params.monthly_fee_id,
    p_amount_paise: params.amount_paise,
    p_payment_method: params.payment_method,
    p_payment_date: params.payment_date,
    p_transaction_ref: params.transaction_ref ?? null,
    p_notes: params.notes ?? null,
    p_admin_id: admin?.id ?? null,
    p_razorpay_payment_id: params.razorpay_payment_id ?? null,
    p_razorpay_webhook_event_id: params.razorpay_webhook_event_id ?? null,
  });
  if (error) throw new Error(error.message);

  const { data: payment } = await supabase
    .from("payments")
    .select("*")
    .eq("id", paymentId)
    .single();
  return payment;
}

// =============================================================================
// SCHOLARSHIPS, POPUP, ANNOUNCEMENTS, WEBSITE CONTENT & SETTINGS
// =============================================================================
export async function upsertScholarshipExam(
  admin: AuthenticatedAdmin,
  exam: Partial<ScholarshipExam> & { title: string; slug: string }
): Promise<ScholarshipExam> {
  const supabase = requireServiceClient();
  const { data, error } = await supabase
    .from("scholarship_exams")
    .upsert(exam)
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  await logAudit(admin, "scholarship.exam_save", "scholarship_exam", data.id, {
    title: data.title,
  });
  return data;
}

export async function updateScholarshipApplicationStatus(
  admin: AuthenticatedAdmin,
  id: string,
  status: ScholarshipApplicationStatus,
  admin_notes?: string
) {
  const supabase = requireServiceClient();
  const { data, error } = await supabase
    .from("scholarship_applications")
    .update({ status, admin_notes })
    .eq("id", id)
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return data;
}

export async function verifyScholarshipPayment(
  admin: AuthenticatedAdmin,
  id: string,
  decision: ScholarshipPaymentStatus,
  admin_notes?: string
) {
  const now = new Date().toISOString();
  const supabase = requireServiceClient();
  const { data: existing } = await supabase
    .from("scholarship_applications")
    .select("*")
    .eq("id", id)
    .single();
  if (!existing) throw new Error("Scholarship application not found");

  let admitNumber = existing.admit_card_number as string | null;
  if (decision === "verified" && !admitNumber) {
    const { count } = await supabase
      .from("scholarship_applications")
      .select("*", { count: "exact", head: true })
      .not("admit_card_number", "is", null);
    admitNumber = `ENL-AC-${new Date().getFullYear()}-${String((count ?? 0) + 1).padStart(
      4,
      "0"
    )}`;
  }

  const { data, error } = await supabase
    .from("scholarship_applications")
    .update({
      payment_status: decision,
      status: decision === "verified" ? "verified" : "rejected",
      payment_verified_by: admin.id,
      payment_verified_at: now,
      admit_card_number: decision === "verified" ? admitNumber : null,
      admit_card_generated_at:
        decision === "verified" ? existing.admit_card_generated_at || now : null,
      admin_notes: admin_notes ?? existing.admin_notes,
    })
    .eq("id", id)
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  await logAudit(admin, "scholarship.payment_verify", "scholarship_application", id, {
    decision,
    admit_card_number: admitNumber,
  });
  return data;
}

export async function saveAcademicStream(
  admin: AuthenticatedAdmin,
  stream: Partial<AcademicStream> & { name: string; code: string }
): Promise<AcademicStream> {
  const supabase = requireServiceClient();
  const { data, error } = await supabase
    .from("academic_streams")
    .upsert(stream)
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  await logAudit(admin, "academics.stream_save", "academic_stream", data.id, {
    name: data.name,
  });
  return data;
}

export async function createSubject(
  admin: AuthenticatedAdmin,
  subject: { name: string; code: string; description: string }
): Promise<Subject> {
  const supabase = requireServiceClient();
  const { data, error } = await supabase
    .from("subjects")
    .insert({ ...subject, code: subject.code.toUpperCase(), is_active: true })
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  await logAudit(admin, "academics.subject_create", "subject", data.id, {
    name: data.name,
  });
  return data;
}

export async function updateStreamSubjects(
  admin: AuthenticatedAdmin,
  stream_id: string,
  programme_id: string,
  subject_ids: string[]
) {
  const supabase = requireServiceClient();
  await supabase
    .from("stream_subjects")
    .delete()
    .eq("stream_id", stream_id)
    .eq("programme_id", programme_id);
  if (subject_ids.length) {
    await supabase.from("stream_subjects").insert(
      subject_ids.map((sid) => ({ stream_id, programme_id, subject_id: sid }))
    );
  }
  await logAudit(admin, "academics.stream_subjects", "stream_subjects", stream_id, {
    programme_id,
    count: subject_ids.length,
  });
}

export async function updatePopupSettings(
  admin: AuthenticatedAdmin,
  patch: Partial<ScholarshipPopupSettings>
) {
  const supabase = requireServiceClient();
  const { data, error } = await supabase
    .from("scholarship_popup_settings")
    .update(patch)
    .eq("id", 1)
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  await logAudit(admin, "scholarship.popup_update", "scholarship_popup_settings", "1", {});
  return data;
}

export async function saveAnnouncement(
  admin: AuthenticatedAdmin,
  item: Partial<Announcement> & { title: string; description: string }
): Promise<Announcement> {
  const supabase = requireServiceClient();
  const { data, error } = await supabase
    .from("announcements")
    .upsert(item)
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  await logAudit(admin, "announcement.save", "announcement", data.id, {
    title: data.title,
  });
  return data;
}

export async function deleteAnnouncement(admin: AuthenticatedAdmin, id: string) {
  const supabase = requireServiceClient();
  const { error } = await supabase.from("announcements").delete().eq("id", id);
  if (error) throw new Error(error.message);
  await logAudit(admin, "announcement.delete", "announcement", id, {});
}

export async function updateWebsiteContentSection<K extends keyof WebsiteContentBundle>(
  admin: AuthenticatedAdmin,
  sectionKey: K,
  content: WebsiteContentBundle[K]
) {
  const supabase = requireServiceClient();
  const { error } = await supabase
    .from("website_content")
    .upsert({ section_key: sectionKey, content }, { onConflict: "section_key" });
  if (error) throw new Error(error.message);
  await logAudit(admin, "website.update", "website_content", sectionKey, {});
}

export async function updateInstitutionSettings(
  admin: AuthenticatedAdmin,
  patch: Partial<InstitutionSettings>
) {
  const supabase = requireServiceClient();
  const { data, error } = await supabase
    .from("institution_settings")
    .update(patch)
    .eq("id", 1)
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  await logAudit(admin, "settings.institution_update", "institution_settings", "1", {});
  return data;
}

export async function updateReminderSettings(
  admin: AuthenticatedAdmin,
  patch: Partial<ReminderSettings>
) {
  const supabase = requireServiceClient();
  const { data, error } = await supabase
    .from("reminder_settings")
    .update(patch)
    .eq("id", 1)
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  await logAudit(admin, "settings.reminders_update", "reminder_settings", "1", {});
  return data;
}

export async function insertCommunicationLog(
  log: Omit<CommunicationLog, "id" | "created_at">
) {
  const supabase = requireServiceClient();
  const { data, error } = await supabase
    .from("communication_logs")
    .insert(log)
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return data;
}
