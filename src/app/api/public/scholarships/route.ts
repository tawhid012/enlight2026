import { NextRequest, NextResponse } from "next/server";
import { scholarshipApplicationSchema } from "@/lib/validators";
import { checkRateLimit } from "@/lib/rate-limit";
import { submitPublicScholarshipApplication } from "@/lib/repository";

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    const rl = checkRateLimit(`scholarship:${ip}`, 10, 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many submissions. Please wait a minute and try again." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = scholarshipApplicationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || "Invalid scholarship application.",
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const app = await submitPublicScholarshipApplication({
      exam_id: parsed.data.exam_id,
      student_name: parsed.data.student_name,
      current_class: parsed.data.current_class,
      applying_class: parsed.data.applying_class,
      current_school: parsed.data.current_school,
      guardian_name: parsed.data.guardian_name,
      guardian_phone: parsed.data.guardian_phone,
      whatsapp_number: parsed.data.whatsapp_number,
      guardian_email: parsed.data.guardian_email || undefined,
      address: parsed.data.address || undefined,
      upi_transaction_ref: parsed.data.upi_transaction_ref || "",
      payment_screenshot_url: parsed.data.payment_screenshot_url,
      guardian_consent: parsed.data.guardian_consent,
    });

    return NextResponse.json(
      {
        application_code: app.application_code,
        status: app.status,
        message: "Scholarship application submitted successfully.",
      },
      { status: 201 }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to submit application.";
    const status = message.includes("closed") || message.includes("deadline") || message.includes("already exists")
      ? 400
      : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
