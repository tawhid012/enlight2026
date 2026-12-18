import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { deleteAnnouncement, saveAnnouncement } from "@/lib/admin-mutations";
import { announcementSchema } from "@/lib/validators";

export async function POST(req: NextRequest) {
  try {
    const admin = await requireAdmin();
    const body = await req.json();
    const parsed = announcementSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid announcement." },
        { status: 400 }
      );
    }
    const announcement = await saveAnnouncement(admin, {
      ...parsed.data,
      id: body.id,
    });
    revalidateTag("public-site-data");
    revalidatePath("/", "layout");
    return NextResponse.json({ announcement }, { status: 201 });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to save announcement." },
      { status: 400 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const admin = await requireAdmin();
    const id = req.nextUrl.searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Announcement id required." }, { status: 400 });
    }
    await deleteAnnouncement(admin, id);
    revalidateTag("public-site-data");
    revalidatePath("/", "layout");
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to delete announcement." }, { status: 400 });
  }
}
