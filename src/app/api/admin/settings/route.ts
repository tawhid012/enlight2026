import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { updateInstitutionSettings } from "@/lib/admin-mutations";

export async function PATCH(req: NextRequest) {
  try {
    const admin = await requireAdmin();
    const body = await req.json();
    const settings = await updateInstitutionSettings(admin, body);
    revalidateTag("public-site-data");
    revalidatePath("/", "layout");
    return NextResponse.json({ institution_settings: settings });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to update settings." }, { status: 400 });
  }
}
