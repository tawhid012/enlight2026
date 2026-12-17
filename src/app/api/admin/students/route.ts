import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { createStudent, updateStudent } from "@/lib/admin-mutations";
import { studentCreateSchema } from "@/lib/validators";
import { getAdminBundle } from "@/lib/repository";

export async function GET() {
  try {
    await requireAdmin();
    const bundle = await getAdminBundle();
    return NextResponse.json({ students: bundle.students });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to fetch students." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const admin = await requireAdmin();
    const body = await req.json();
    const parsed = studentCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid student data." },
        { status: 400 }
      );
    }

    const student = await createStudent(admin, {
      full_name: parsed.data.full_name,
      programme_id: parsed.data.programme_id ?? null,
      class_label: parsed.data.class_label,
      school_name: parsed.data.school_name,
      guardian_name: parsed.data.guardian_name,
      guardian_phone: parsed.data.guardian_phone,
      guardian_email: parsed.data.guardian_email || null,
      batch_id: parsed.data.batch_id ?? null,
      admission_date: parsed.data.admission_date || new Date().toISOString().slice(0, 10),
      monthly_fee_paise: parsed.data.monthly_fee_paise,
      fee_due_day: parsed.data.fee_due_day,
      status: parsed.data.status,
      notes: parsed.data.notes ?? null,
    });

    return NextResponse.json({ student }, { status: 201 });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create student." },
      { status: 400 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const admin = await requireAdmin();
    const body = await req.json();
    if (!body?.id) {
      return NextResponse.json({ error: "Student id is required." }, { status: 400 });
    }
    const { id, ...patch } = body;
    const student = await updateStudent(admin, id, patch);
    return NextResponse.json({ student });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update student." },
      { status: 400 }
    );
  }
}
