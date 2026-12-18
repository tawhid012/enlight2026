import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { updateWebsiteContentSection } from "@/lib/admin-mutations";

export async function PATCH(req: NextRequest) {
  try {
    const admin = await requireAdmin();
    const body = await req.json();
    if (!body?.section_key || !body?.content) {
      return NextResponse.json({ error: "section_key and content required." }, { status: 400 });
    }
    await updateWebsiteContentSection(admin, body.section_key, body.content);
    revalidateTag("public-site-data");
    revalidatePath("/", "layout");
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to update website content." }, { status: 400 });
  }
}
