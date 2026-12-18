import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import {
  createSubject,
  saveAcademicStream,
  updateStreamSubjects,
} from "@/lib/admin-mutations";

export async function POST(req: NextRequest) {
  try {
    const admin = await requireAdmin();
    const body = await req.json();

    if (body?.action === "create_subject") {
      if (!body.name || !body.code) {
        return NextResponse.json({ error: "Subject name and code required." }, { status: 400 });
      }
      const subject = await createSubject(admin, {
        name: String(body.name).trim(),
        code: String(body.code).trim(),
        description: String(body.description ?? "").trim(),
      });
      revalidateTag("public-site-data");
      revalidatePath("/", "layout");
      return NextResponse.json({ subject }, { status: 201 });
    }

    if (body?.action === "save_stream") {
      if (!body.name || !body.code) {
        return NextResponse.json({ error: "Stream name and code required." }, { status: 400 });
      }
      const stream = await saveAcademicStream(admin, {
        id: body.id,
        name: String(body.name).trim(),
        code: String(body.code).trim(),
        description: String(body.description ?? "").trim(),
        is_active: Boolean(body.is_active),
      });
      revalidateTag("public-site-data");
      revalidatePath("/", "layout");
      return NextResponse.json({ stream });
    }

    if (body?.action === "update_stream_subjects") {
      if (!body.stream_id || !body.programme_id || !Array.isArray(body.subject_ids)) {
        return NextResponse.json(
          { error: "stream_id, programme_id, and subject_ids required." },
          { status: 400 }
        );
      }
      await updateStreamSubjects(
        admin,
        body.stream_id,
        body.programme_id,
        body.subject_ids
      );
      revalidateTag("public-site-data");
      revalidatePath("/", "layout");
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ error: "Unknown academics action." }, { status: 400 });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update academics." },
      { status: 400 }
    );
  }
}
