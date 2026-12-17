import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { convertAdmissionToStudent, updateAdmissionStatus } from "@/lib/admin-mutations";
import { getAdminBundle, submitPublicAdmission } from "@/lib/repository";
import { admissionApplicationSchema } from "@/lib/validators";

export async function GET() {
  try {
    await requireAdmin();
    const bundle = await getAdminBundle();
    return NextResponse.json({ applications: bundle.admission_applications });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to fetch admissions." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const body = await req.json();
    const parsed = admissionApplicationSchema.safeParse({
      ...body,
      guardian_consent: true,
    });
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid walk-in application." },
        { status: 400 }
      );
    }
    const application = await submitPublicAdmission({
      ...parsed.data,
      is_walk_in: true,
    });
    return NextResponse.json({ application }, { status: 201 });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create walk-in application." },
      { status: 400 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const admin = await requireAdmin();
    const body = await req.json();

    if (body?.action === "convert") {
      const studentId = await convertAdmissionToStudent(admin, {
        application_id: body.application_id,
        batch_id: body.batch_id,
        monthly_fee_paise: Number(body.monthly_fee_paise),
        fee_due_day: Number(body.fee_due_day || 10),
      });
      return NextResponse.json({ student_id: studentId });
    }

    if (!body?.id || !body?.status) {
      return NextResponse.json({ error: "Application id and status required." }, { status: 400 });
    }
    const updated = await updateAdmissionStatus(admin, body.id, body.status, body.admin_notes);
    return NextResponse.json({ application: updated });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update admission." },
      { status: 400 }
    );
  }
}
