import crypto from "node:crypto";
import { createServiceRoleClient } from "./supabase/admin";
import { isLocalTestMode, isSupabaseConfigured } from "./supabase/config";
import { readLocalDb, writeLocalDb } from "./local-db";
import type { AuthenticatedAdmin } from "./auth";
import type {
  AcademicStream,
  AdmissionStatus,
  Announcement,
  Batch,
  CommunicationLog,
  InstitutionSettings,
  MonthlyFee,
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

function useSupabase() {
  if (isSupabaseConfigured()) return true;
  if (isLocalTestMode()) return false;
  throw new Error("Database not configured.");
}

async function logAudit(
  admin: AuthenticatedAdmin,
  action: string,
  entity_type: string,
  entity_id: string | null,
  details: Record<string, unknown> = {}
) {
  if (!useSupabase()) {
    const db = readLocalDb();
    db.audit_logs.unshift({
      id: crypto.randomUUID(),
      actor_id: admin.id,
      actor_email: admin.email,
      action,
      entity_type,
      entity_id,
      details,
      created_at: new Date().toISOString(),
    });
    writeLocalDb(db);
    return;
  }
  const supabase = createServiceRoleClient()!;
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
  input: Omit<Student, "id" | "student_code" | "created_at" | "updated_at" | "source_application_id">
): Promise<Student> {
  if (!useSupabase()) {
    const db = readLocalDb();
    const seq = db.students.length + 1;
    const code = `ENL-${new Date().getFullYear()}-${String(seq).padStart(4, "0")}`;
    const now = new Date().toISOString();
    const student: Student = {
      ...input,
      id: crypto.randomUUID(),
      student_code: code,
      source_application_id: null,
      created_at: now,
      updated_at: now,
    };
    db.students.unshift(student);
    writeLocalDb(db);
    await logAudit(admin, "student.create", "student", student.id, { student_code: code });
    return student;
  }

  const supabase = createServiceRoleClient()!;
  const { count } = await supabase
    .from("students")
    .select("*", { count: "exact", head: true });
  const code = `ENL-${new Date().getFullYear()}-${String((count ?? 0) + 1).padStart(4, "0")}`;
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
  if (!useSupabase()) {
    const db = readLocalDb();
    const idx = db.students.findIndex((s) => s.id === id);
    if (idx === -1) throw new Error("Student not found");
    db.students[idx] = {
      ...db.students[idx],
      ...patch,
      updated_at: new Date().toISOString(),
    };
    writeLocalDb(db);
    await logAudit(admin, "student.update", "student", id, patch as Record<string, unknown>);
    return db.students[idx];
  }
  const supabase = createServiceRoleClient()!;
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

  if (!useSupabase()) {
    const db = readLocalDb();
    const conflict = db.batches.find(
      (b) =>
        b.is_active &&
        !b.archived_at &&
        b.programme_id === input.programme_id &&
        b.start_time < input.end_time &&
        b.end_time > input.start_time &&
        b.class_days.some((d) => input.class_days.includes(d))
    );
    if (conflict) {
      throw new Error(`Schedule conflicts with existing batch "${conflict.name}".`);
    }
    const batch: Batch = {
      ...input,
      id: crypto.randomUUID(),
      archived_at: null,
    };
    db.batches.unshift(batch);
    writeLocalDb(db);
    await logAudit(admin, "batch.create", "batch", batch.id, { name: batch.name });
    return batch;
  }

  const supabase = createServiceRoleClient()!;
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
  if (!useSupabase()) {
    const db = readLocalDb();
    const idx = db.batches.findIndex((b) => b.id === id);
    if (idx === -1) throw new Error("Batch not found");
    if (patch.archived_at || patch.is_active === false) {
      const hasActiveStudents = db.students.some(
        (s) => s.batch_id === id && s.status === "active"
      );
      if (hasActiveStudents && patch.archived_at) {
        throw new Error(
          "Cannot archive a batch that currently has active students. Transfer students first."
        );
      }
    }
    db.batches[idx] = { ...db.batches[idx], ...patch };
    writeLocalDb(db);
    await logAudit(admin, "batch.update", "batch", id, patch as Record<string, unknown>);
    return db.batches[idx];
  }

  const supabase = createServiceRoleClient()!;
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
  if (!useSupabase()) {
    const db = readLocalDb();
    const idx = db.admission_applications.findIndex((a) => a.id === id);
    if (idx === -1) throw new Error("Application not found");
    db.admission_applications[idx] = {
      ...db.admission_applications[idx],
      status,
      admin_notes: admin_notes ?? db.admission_applications[idx].admin_notes,
      reviewed_by: admin.id,
      reviewed_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    writeLocalDb(db);
    await logAudit(admin, "admission.status", "admission_application", id, { status });
    return db.admission_applications[idx];
  }

  const supabase = createServiceRoleClient()!;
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
  if (!useSupabase()) {
    const db = readLocalDb();
    const idx = db.admission_applications.findIndex(
      (a) => a.id === params.application_id
    );
    if (idx === -1) throw new Error("Admission application not found");
    const app = db.admission_applications[idx];
    if (app.converted_student_id) {
      throw new Error("Application has already been converted to a student record");
    }
    const batch = db.batches.find((b) => b.id === params.batch_id);
    if (!batch) throw new Error("Target batch not found");

    const seq = db.students.length + 1;
    const code = `ENL-${new Date().getFullYear()}-${String(seq).padStart(4, "0")}`;
    const now = new Date().toISOString();
    const studentId = crypto.randomUUID();

    db.students.unshift({
      id: studentId,
      student_code: code,
      full_name: app.student_name,
      programme_id: batch.programme_id,
      stream_id: app.stream_id ?? batch.stream_id ?? null,
      class_label: app.class_applying_for,
      school_name: app.current_school,
      guardian_name: app.guardian_name,
      guardian_phone: app.guardian_phone,
      guardian_email: app.guardian_email,
      batch_id: params.batch_id,
      admission_date: now.slice(0, 10),
      monthly_fee_paise: params.monthly_fee_paise,
      fee_due_day: params.fee_due_day,
      status: "active",
      notes: app.message,
      source_application_id: app.id,
      created_at: now,
      updated_at: now,
    });

    db.admission_applications[idx] = {
      ...app,
      status: "approved",
      converted_student_id: studentId,
      reviewed_by: admin.id,
      reviewed_at: now,
      updated_at: now,
    };
    writeLocalDb(db);
    await logAudit(admin, "admission.convert_to_student", "student", studentId, {
      application_id: app.id,
      student_code: code,
    });
    return studentId;
  }

  const supabase = createServiceRoleClient()!;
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
  if (!useSupabase()) {
    const db = readLocalDb();
    const activeStudents = db.students.filter((s) => s.status === "active");
    let created = 0;
    let skipped = 0;
    const now = new Date().toISOString();

    for (const st of activeStudents) {
      const exists = db.monthly_fees.some(
        (f) => f.student_id === st.id && f.billing_month === billing_month
      );
      if (exists) {
        skipped += 1;
        continue;
      }
      const dueDay = String(Math.min(Math.max(st.fee_due_day || 10, 1), 28)).padStart(2, "0");
      const dueDate = `${billing_month}-${dueDay}`;
      const isPast = new Date(dueDate).getTime() < Date.now();
      const fee: MonthlyFee = {
        id: crypto.randomUUID(),
        student_id: st.id,
        billing_month,
        original_amount_paise: st.monthly_fee_paise,
        concession_paise: 0,
        final_payable_paise: st.monthly_fee_paise,
        paid_amount_paise: 0,
        outstanding_paise: st.monthly_fee_paise,
        due_date: dueDate,
        status: st.monthly_fee_paise === 0 ? "paid" : isPast ? "overdue" : "unpaid",
        razorpay_payment_link_id: null,
        razorpay_payment_link_url: null,
        created_at: now,
        updated_at: now,
      };
      db.monthly_fees.unshift(fee);
      created += 1;
    }
    writeLocalDb(db);
    await logAudit(admin, "fees.generate_month", "monthly_fee", billing_month, {
      created,
      skipped,
    });
    return { created, skipped };
  }

  const supabase = createServiceRoleClient()!;
  const { data: activeStudents, error } = await supabase
    .from("students")
    .select("*")
    .eq("status", "active");
  if (error) throw new Error(error.message);

  let created = 0;
  let skipped = 0;
  for (const st of activeStudents ?? []) {
    const dueDay = String(Math.min(Math.max(st.fee_due_day || 10, 1), 28)).padStart(2, "0");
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

  if (!useSupabase()) {
    const db = readLocalDb();
    if (params.razorpay_webhook_event_id) {
      const dup = db.payments.find(
        (p) => p.razorpay_webhook_event_id === params.razorpay_webhook_event_id
      );
      if (dup) return dup;
    }
    const feeIdx = db.monthly_fees.findIndex((f) => f.id === params.monthly_fee_id);
    if (feeIdx === -1) throw new Error("Monthly fee record not found");
    const fee = db.monthly_fees[feeIdx];
    const outstanding = fee.final_payable_paise - fee.paid_amount_paise;
    if (params.amount_paise > outstanding) {
      throw new Error("Payment amount exceeds outstanding balance");
    }

    const prefix = db.institution_settings.receipt_prefix || "ENL-RCP";
    const ym = params.payment_date.slice(0, 7).replace("-", "");
    const receipt = `${prefix}-${ym}-${String(db.payments.length + 1).padStart(4, "0")}`;
    const now = new Date().toISOString();

    const payment: Payment = {
      id: crypto.randomUUID(),
      receipt_number: receipt,
      student_id: fee.student_id,
      monthly_fee_id: fee.id,
      amount_paise: params.amount_paise,
      payment_method: params.payment_method,
      payment_date: params.payment_date,
      transaction_ref: params.transaction_ref || null,
      razorpay_payment_id: params.razorpay_payment_id || null,
      razorpay_webhook_event_id: params.razorpay_webhook_event_id || null,
      entry_type: "payment",
      reverses_payment_id: null,
      notes: params.notes || null,
      recorded_by: admin?.id ?? null,
      created_at: now,
    };
    db.payments.unshift(payment);

    const newPaid = fee.paid_amount_paise + params.amount_paise;
    const newOutstanding = Math.max(fee.final_payable_paise - newPaid, 0);
    db.monthly_fees[feeIdx] = {
      ...fee,
      paid_amount_paise: newPaid,
      outstanding_paise: newOutstanding,
      status: newOutstanding === 0 ? "paid" : "partially_paid",
      updated_at: now,
    };
    writeLocalDb(db);
    if (admin) {
      await logAudit(admin, "payment.record", "payment", payment.id, {
        receipt_number: receipt,
        amount_paise: params.amount_paise,
      });
    }
    return payment;
  }

  const supabase = createServiceRoleClient()!;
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
  if (!useSupabase()) {
    const db = readLocalDb();
    const now = new Date().toISOString();
    if (exam.id) {
      const idx = db.scholarship_exams.findIndex((e) => e.id === exam.id);
      if (idx === -1) throw new Error("Examination not found");
      db.scholarship_exams[idx] = { ...db.scholarship_exams[idx], ...exam, updated_at: now };
      writeLocalDb(db);
      return db.scholarship_exams[idx];
    }
    const created: ScholarshipExam = {
      id: crypto.randomUUID(),
      title: exam.title,
      slug: exam.slug,
      short_description: exam.short_description ?? "",
      eligible_classes: exam.eligible_classes ?? "Classes VI – X",
      registration_open_at: exam.registration_open_at ?? null,
      registration_deadline: exam.registration_deadline ?? null,
      exam_datetime: exam.exam_datetime ?? null,
      venue: exam.venue ?? "",
      instructions: exam.instructions ?? "",
      benefits: exam.benefits ?? "",
      status: exam.status ?? "draft",
      registration_fee_paise: exam.registration_fee_paise ?? 5000,
      upi_id: exam.upi_id ?? "8011422499-3@ybl",
      upi_recipient_name: exam.upi_recipient_name ?? "Enlight Coaching Centre",
      upi_payment_note: exam.upi_payment_note ?? "Scholarship Registration",
      upi_recipient_confirmed: exam.upi_recipient_confirmed ?? false,
      created_at: now,
      updated_at: now,
    };
    db.scholarship_exams.unshift(created);
    writeLocalDb(db);
    await logAudit(admin, "scholarship.exam_save", "scholarship_exam", created.id, { title: created.title });
    return created;
  }

  const supabase = createServiceRoleClient()!;
  const { data, error } = await supabase
    .from("scholarship_exams")
    .upsert(exam)
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  await logAudit(admin, "scholarship.exam_save", "scholarship_exam", data.id, { title: data.title });
  return data;
}

export async function updateScholarshipApplicationStatus(
  admin: AuthenticatedAdmin,
  id: string,
  status: ScholarshipApplicationStatus,
  admin_notes?: string
) {
  if (!useSupabase()) {
    const db = readLocalDb();
    const idx = db.scholarship_applications.findIndex((a) => a.id === id);
    if (idx === -1) throw new Error("Scholarship application not found");
    db.scholarship_applications[idx] = {
      ...db.scholarship_applications[idx],
      status,
      admin_notes: admin_notes ?? db.scholarship_applications[idx].admin_notes,
      updated_at: new Date().toISOString(),
    };
    writeLocalDb(db);
    return db.scholarship_applications[idx];
  }
  const supabase = createServiceRoleClient()!;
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
  if (!useSupabase()) {
    const db = readLocalDb();
    const idx = db.scholarship_applications.findIndex((a) => a.id === id);
    if (idx === -1) throw new Error("Scholarship application not found");
    const existing = db.scholarship_applications[idx];
    const verifiedCount = db.scholarship_applications.filter((a) => a.admit_card_number).length + 1;
    const admitNumber =
      decision === "verified"
        ? existing.admit_card_number ||
          `ENL-AC-${new Date().getFullYear()}-${String(verifiedCount).padStart(4, "0")}`
        : null;

    db.scholarship_applications[idx] = {
      ...existing,
      payment_status: decision,
      status: decision === "verified" ? "verified" : "rejected",
      payment_verified_by: admin.id,
      payment_verified_at: now,
      admit_card_number: admitNumber,
      admit_card_generated_at: decision === "verified" ? existing.admit_card_generated_at || now : null,
      admin_notes: admin_notes ?? existing.admin_notes,
      updated_at: now,
    };
    writeLocalDb(db);
    await logAudit(admin, "scholarship.payment_verify", "scholarship_application", id, {
      decision,
      admit_card_number: admitNumber,
    });
    return db.scholarship_applications[idx];
  }

  const supabase = createServiceRoleClient()!;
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
    admitNumber = `ENL-AC-${new Date().getFullYear()}-${String((count ?? 0) + 1).padStart(4, "0")}`;
  }

  const { data, error } = await supabase
    .from("scholarship_applications")
    .update({
      payment_status: decision,
      status: decision === "verified" ? "verified" : "rejected",
      payment_verified_by: admin.id,
      payment_verified_at: now,
      admit_card_number: decision === "verified" ? admitNumber : null,
      admit_card_generated_at: decision === "verified" ? existing.admit_card_generated_at || now : null,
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
  if (!useSupabase()) {
    const db = readLocalDb();
    if (stream.id) {
      const idx = db.academic_streams.findIndex((s) => s.id === stream.id);
      if (idx === -1) throw new Error("Stream not found");
      db.academic_streams[idx] = { ...db.academic_streams[idx], ...stream };
      writeLocalDb(db);
      return db.academic_streams[idx];
    }
    const created: AcademicStream = {
      id: crypto.randomUUID(),
      name: stream.name,
      code: stream.code,
      description: stream.description ?? "",
      is_active: stream.is_active ?? true,
      sort_order: stream.sort_order ?? db.academic_streams.length + 1,
    };
    db.academic_streams.push(created);
    writeLocalDb(db);
    await logAudit(admin, "academics.stream_save", "academic_stream", created.id, { name: created.name });
    return created;
  }
  const supabase = createServiceRoleClient()!;
  const { data, error } = await supabase
    .from("academic_streams")
    .upsert(stream)
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  await logAudit(admin, "academics.stream_save", "academic_stream", data.id, { name: data.name });
  return data;
}

export async function createSubject(
  admin: AuthenticatedAdmin,
  subject: { name: string; code: string; description: string }
): Promise<Subject> {
  if (!useSupabase()) {
    const db = readLocalDb();
    const created: Subject = {
      id: crypto.randomUUID(),
      name: subject.name,
      code: subject.code.toUpperCase(),
      description: subject.description,
      sort_order: db.subjects.length + 1,
      is_active: true,
    };
    db.subjects.push(created);
    writeLocalDb(db);
    await logAudit(admin, "academics.subject_create", "subject", created.id, { name: created.name });
    return created;
  }
  const supabase = createServiceRoleClient()!;
  const { data, error } = await supabase
    .from("subjects")
    .insert({ ...subject, code: subject.code.toUpperCase(), is_active: true })
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  await logAudit(admin, "academics.subject_create", "subject", data.id, { name: data.name });
  return data;
}

export async function updateStreamSubjects(
  admin: AuthenticatedAdmin,
  stream_id: string,
  programme_id: string,
  subject_ids: string[]
) {
  if (!useSupabase()) {
    const db = readLocalDb();
    db.stream_subjects = db.stream_subjects.filter(
      (m) => !(m.stream_id === stream_id && m.programme_id === programme_id)
    );
    for (const sid of subject_ids) {
      db.stream_subjects.push({ stream_id, programme_id, subject_id: sid });
    }
    writeLocalDb(db);
    await logAudit(admin, "academics.stream_subjects", "stream_subjects", stream_id, {
      programme_id,
      count: subject_ids.length,
    });
    return;
  }
  const supabase = createServiceRoleClient()!;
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
  if (!useSupabase()) {
    const db = readLocalDb();
    db.scholarship_popup_settings = {
      ...db.scholarship_popup_settings,
      ...patch,
      updated_at: new Date().toISOString(),
    };
    writeLocalDb(db);
    await logAudit(admin, "scholarship.popup_update", "scholarship_popup_settings", "1", {});
    return db.scholarship_popup_settings;
  }
  const supabase = createServiceRoleClient()!;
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
  if (!useSupabase()) {
    const db = readLocalDb();
    const now = new Date().toISOString();
    if (item.id) {
      const idx = db.announcements.findIndex((a) => a.id === item.id);
      if (idx === -1) throw new Error("Announcement not found");
      db.announcements[idx] = { ...db.announcements[idx], ...item, updated_at: now };
      writeLocalDb(db);
      return db.announcements[idx];
    }
    const created: Announcement = {
      id: crypto.randomUUID(),
      title: item.title,
      description: item.description,
      published_at: item.published_at || now,
      expires_at: item.expires_at ?? null,
      attachment_url: item.attachment_url ?? null,
      is_published: item.is_published ?? true,
      created_at: now,
      updated_at: now,
    };
    db.announcements.unshift(created);
    writeLocalDb(db);
    await logAudit(admin, "announcement.save", "announcement", created.id, { title: created.title });
    return created;
  }
  const supabase = createServiceRoleClient()!;
  const { data, error } = await supabase
    .from("announcements")
    .upsert(item)
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  await logAudit(admin, "announcement.save", "announcement", data.id, { title: data.title });
  return data;
}

export async function deleteAnnouncement(admin: AuthenticatedAdmin, id: string) {
  if (!useSupabase()) {
    const db = readLocalDb();
    db.announcements = db.announcements.filter((a) => a.id !== id);
    writeLocalDb(db);
    await logAudit(admin, "announcement.delete", "announcement", id, {});
    return;
  }
  const supabase = createServiceRoleClient()!;
  const { error } = await supabase.from("announcements").delete().eq("id", id);
  if (error) throw new Error(error.message);
  await logAudit(admin, "announcement.delete", "announcement", id, {});
}

export async function updateWebsiteContentSection<K extends keyof WebsiteContentBundle>(
  admin: AuthenticatedAdmin,
  sectionKey: K,
  content: WebsiteContentBundle[K]
) {
  if (!useSupabase()) {
    const db = readLocalDb();
    db.website_content[sectionKey] = content;
    writeLocalDb(db);
    await logAudit(admin, "website.update", "website_content", sectionKey, {});
    return;
  }
  const supabase = createServiceRoleClient()!;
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
  if (!useSupabase()) {
    const db = readLocalDb();
    db.institution_settings = {
      ...db.institution_settings,
      ...patch,
      updated_at: new Date().toISOString(),
    };
    writeLocalDb(db);
    await logAudit(admin, "settings.institution_update", "institution_settings", "1", {});
    return db.institution_settings;
  }
  const supabase = createServiceRoleClient()!;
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
  if (!useSupabase()) {
    const db = readLocalDb();
    db.reminder_settings = {
      ...db.reminder_settings,
      ...patch,
      updated_at: new Date().toISOString(),
    };
    writeLocalDb(db);
    await logAudit(admin, "settings.reminders_update", "reminder_settings", "1", {});
    return db.reminder_settings;
  }
  const supabase = createServiceRoleClient()!;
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
  if (!useSupabase()) {
    const db = readLocalDb();
    const row: CommunicationLog = {
      ...log,
      id: crypto.randomUUID(),
      created_at: new Date().toISOString(),
    };
    db.communication_logs.unshift(row);
    writeLocalDb(db);
    return row;
  }
  const supabase = createServiceRoleClient()!;
  const { data, error } = await supabase
    .from("communication_logs")
    .insert(log)
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return data;
}
