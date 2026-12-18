import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { createBatch, updateBatch } from "@/lib/admin-mutations";
import { batchSchema } from "@/lib/validators";
import { getAdminBundle } from "@/lib/repository";

export async function GET() {
  try {
    await requireAdmin();
    const bundle = await getAdminBundle();
    return NextResponse.json({ batches: bundle.batches });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to fetch batches." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const admin = await requireAdmin();
    const body = await req.json();
    const parsed = batchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid batch data." },
        { status: 400 }
      );
    }

    const batch = await createBatch(admin, {
      name: parsed.data.name,
      programme_id: parsed.data.programme_id,
      start_time: parsed.data.start_time,
      end_time: parsed.data.end_time,
      class_days: parsed.data.class_days,
      capacity: parsed.data.capacity ?? null,
      teacher_name: parsed.data.teacher_name ?? null,
      monthly_fee_paise: parsed.data.monthly_fee_paise,
      is_active: parsed.data.is_active,
      subject_ids: parsed.data.subject_ids ?? [],
    });

    revalidateTag("public-site-data");
    revalidatePath("/", "layout");
    return NextResponse.json({ batch }, { status: 201 });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create batch." },
      { status: 400 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const admin = await requireAdmin();
    const body = await req.json();
    if (!body?.id) {
      return NextResponse.json({ error: "Batch id is required." }, { status: 400 });
    }
    const { id, ...patch } = body;
    const batch = await updateBatch(admin, id, patch);
    return NextResponse.json({ batch });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update batch." },
      { status: 400 }
    );
  }
}
