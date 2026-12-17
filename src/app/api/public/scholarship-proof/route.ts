import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit } from "@/lib/rate-limit";
import { createServiceRoleClient } from "@/lib/supabase/admin";
import { isLocalTestMode, isSupabaseConfigured } from "@/lib/supabase/config";

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_BYTES = 5 * 1024 * 1024; // 5MB

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    const rl = checkRateLimit(`proof-upload:${ip}`, 10, 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many uploads. Please wait a minute and try again." },
        { status: 429 }
      );
    }

    const formData = await req.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No screenshot file provided." }, { status: 400 });
    }
    if (!ALLOWED_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: "Only JPEG, PNG, and WebP screenshots are accepted." },
        { status: 400 }
      );
    }
    if (file.size > MAX_BYTES) {
      return NextResponse.json({ error: "Screenshot exceeds 5MB limit." }, { status: 400 });
    }

    const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
    const baseName = `upi-${crypto.randomUUID()}.${ext}`;
    const bytes = new Uint8Array(await file.arrayBuffer());

    if (isSupabaseConfigured()) {
      const supabase = createServiceRoleClient()!;
      const storagePath = `proofs/${baseName}`;
      const { error } = await supabase.storage
        .from("private-documents")
        .upload(storagePath, bytes, { contentType: file.type, upsert: false });
      if (error) throw new Error(error.message);
      return NextResponse.json({
        url: `/api/admin/scholarships/proof?file=${encodeURIComponent(baseName)}`,
      });
    }

    if (isLocalTestMode()) {
      const uploadDir = path.join(process.cwd(), ".next", "private-uploads", "proofs");
      if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
      fs.writeFileSync(path.join(uploadDir, baseName), bytes);
      return NextResponse.json({
        url: `/api/admin/scholarships/proof?file=${encodeURIComponent(baseName)}`,
      });
    }

    return NextResponse.json({ error: "Storage not configured." }, { status: 503 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Upload failed." },
      { status: 500 }
    );
  }
}
