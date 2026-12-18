import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import {
  updatePopupSettings,
  updateScholarshipApplicationStatus,
  upsertScholarshipExam,
  verifyScholarshipPayment,
} from "@/lib/admin-mutations";
import { popupSettingsSchema, scholarshipApplicationSchema, scholarshipExamSchema } from "@/lib/validators";
import { submitPublicScholarshipApplication } from "@/lib/repository";

export async function POST(req: NextRequest) {
  try {
    const admin = await requireAdmin();
    const body = await req.json();

    if (body?.action === "walk_in_application") {
      const parsed = scholarshipApplicationSchema.safeParse({
        ...body,
        guardian_consent: true,
      });
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message || "Invalid walk-in application." },
          { status: 400 }
        );
      }
      const application = await submitPublicScholarshipApplication({
        ...parsed.data,
        is_walk_in: true,
      });
      return NextResponse.json({ application }, { status: 201 });
    }

    const parsed = scholarshipExamSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid examination data." },
        { status: 400 }
      );
    }
    const exam = await upsertScholarshipExam(admin, {
      ...parsed.data,
      id: body.id,
    });
    revalidateTag("public-site-data");
    revalidatePath("/", "layout");
    return NextResponse.json({ exam }, { status: 201 });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to save scholarship data." },
      { status: 400 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const admin = await requireAdmin();
    const body = await req.json();

    if (body?.action === "popup_settings") {
      const parsed = popupSettingsSchema.safeParse(body.settings);
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message || "Invalid popup settings." },
          { status: 400 }
        );
      }
      const settings = await updatePopupSettings(admin, parsed.data);
      revalidateTag("public-site-data");
    revalidatePath("/", "layout");
      return NextResponse.json({ popup_settings: settings });
    }

    if (body?.action === "application_status") {
      const updated = await updateScholarshipApplicationStatus(
        admin,
        body.id,
        body.status,
        body.admin_notes
      );
      return NextResponse.json({ application: updated });
    }

    if (body?.action === "verify_payment") {
      if (!body.id || !["verified", "rejected"].includes(body.decision)) {
        return NextResponse.json({ error: "Valid id and decision required." }, { status: 400 });
      }
      const updated = await verifyScholarshipPayment(
        admin,
        body.id,
        body.decision,
        body.admin_notes
      );
      return NextResponse.json({ application: updated });
    }

    return NextResponse.json({ error: "Invalid scholarship action." }, { status: 400 });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update scholarship." },
      { status: 400 }
    );
  }
}
