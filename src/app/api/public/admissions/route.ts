import { NextRequest, NextResponse } from "next/server";
import { admissionApplicationSchema } from "@/lib/validators";
import { checkRateLimit } from "@/lib/rate-limit";
import { submitPublicAdmission } from "@/lib/repository";

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    const rl = checkRateLimit(`admission:${ip}`, 10, 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many submissions. Please wait a minute and try again." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = admissionApplicationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || "Invalid application data.",
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const app = await submitPublicAdmission({
      student_name: parsed.data.student_name,
      class_applying_for: parsed.data.class_applying_for,
      current_school: parsed.data.current_school,
      guardian_name: parsed.data.guardian_name,
      guardian_phone: parsed.data.guardian_phone,
      guardian_email: parsed.data.guardian_email || undefined,
      preferred_batch_id: parsed.data.preferred_batch_id || undefined,
      stream_id: parsed.data.stream_id || undefined,
      message: parsed.data.message || undefined,
      guardian_consent: parsed.data.guardian_consent,
    });

    return NextResponse.json(
      {
        application_ref: app.application_ref,
        status: app.status,
        message: "Admission application received successfully.",
      },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to submit application." },
      { status: 500 }
    );
  }
}
