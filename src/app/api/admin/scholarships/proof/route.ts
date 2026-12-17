import fs from "node:fs";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { createServiceRoleClient } from "@/lib/supabase/admin";
import { isLocalTestMode, isSupabaseConfigured } from "@/lib/supabase/config";

export async function GET(req: NextRequest) {
  try {
    await requireAdmin();
    const rawFile = req.nextUrl.searchParams.get("file");
    if (!rawFile) {
      return NextResponse.json({ error: "File parameter required." }, { status: 400 });
    }
    const safeName = path.basename(rawFile);
    if (!/^upi-[a-zA-Z0-9-]+\.(png|jpg|webp)$/.test(safeName)) {
      return NextResponse.json({ error: "Invalid proof filename." }, { status: 400 });
    }

    const contentType = safeName.endsWith(".png")
      ? "image/png"
      : safeName.endsWith(".webp")
      ? "image/webp"
      : "image/jpeg";

    if (isSupabaseConfigured()) {
      const supabase = createServiceRoleClient()!;
      const { data, error } = await supabase.storage
        .from("private-documents")
        .download(`proofs/${safeName}`);
      if (error || !data) {
        return NextResponse.json({ error: "Proof file not found." }, { status: 404 });
      }
      const buf = Buffer.from(await data.arrayBuffer());
      return new NextResponse(buf, {
        status: 200,
        headers: {
          "Content-Type": contentType,
          "Cache-Control": "private, no-store",
        },
      });
    }

    if (isLocalTestMode()) {
      const filePath = path.join(
        process.cwd(),
        ".next",
        "private-uploads",
        "proofs",
        safeName
      );
      if (!fs.existsSync(filePath)) {
        return NextResponse.json({ error: "Proof file not found." }, { status: 404 });
      }
      const buf = fs.readFileSync(filePath);
      return new NextResponse(buf, {
        status: 200,
        headers: {
          "Content-Type": contentType,
          "Cache-Control": "private, no-store",
        },
      });
    }

    return NextResponse.json({ error: "Storage not configured." }, { status: 503 });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to load proof." }, { status: 500 });
  }
}
