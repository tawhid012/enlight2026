import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { generateMonthlyFees, recordPayment } from "@/lib/admin-mutations";
import { generateMonthlyFeesSchema, paymentRecordSchema } from "@/lib/validators";
import { getAdminBundle } from "@/lib/repository";
import { createRazorpayPaymentLink } from "@/lib/razorpay";
import { isLocalTestMode, isRazorpayConfigured, isSupabaseConfigured } from "@/lib/supabase/config";
import { createServiceRoleClient } from "@/lib/supabase/admin";
import { readLocalDb, writeLocalDb } from "@/lib/local-db";

export async function GET() {
  try {
    await requireAdmin();
    const bundle = await getAdminBundle();
    return NextResponse.json({
      monthly_fees: bundle.monthly_fees,
      payments: bundle.payments,
    });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to fetch fee data." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const admin = await requireAdmin();
    const body = await req.json();

    if (body?.action === "generate") {
      const parsed = generateMonthlyFeesSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message || "Invalid billing month." },
          { status: 400 }
        );
      }
      const result = await generateMonthlyFees(admin, parsed.data.billing_month);
      return NextResponse.json(result, { status: 201 });
    }

    if (body?.action === "record_payment") {
      const parsed = paymentRecordSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message || "Invalid payment data." },
          { status: 400 }
        );
      }
      const payment = await recordPayment(admin, parsed.data);
      return NextResponse.json({ payment }, { status: 201 });
    }

    if (body?.action === "create_payment_link") {
      if (!isRazorpayConfigured()) {
        return NextResponse.json(
          {
            error:
              "Razorpay is not configured. Add RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, and RAZORPAY_WEBHOOK_SECRET in server environment variables after merchant onboarding.",
          },
          { status: 503 }
        );
      }
      const bundle = await getAdminBundle();
      const fee = bundle.monthly_fees.find((f) => f.id === body.monthly_fee_id);
      if (!fee) {
        return NextResponse.json({ error: "Monthly fee record not found." }, { status: 404 });
      }
      if (fee.outstanding_paise <= 0) {
        return NextResponse.json({ error: "This fee is already fully paid." }, { status: 400 });
      }
      const student = bundle.students.find((s) => s.id === fee.student_id);
      if (!student) {
        return NextResponse.json({ error: "Student not found." }, { status: 404 });
      }
      const link = await createRazorpayPaymentLink({
        amountPaise: fee.outstanding_paise,
        studentName: student.full_name,
        studentCode: student.student_code,
        guardianPhone: student.guardian_phone,
        guardianEmail: student.guardian_email,
        monthlyFeeId: fee.id,
        billingMonth: fee.billing_month,
      });

      if (isSupabaseConfigured()) {
        const supabase = createServiceRoleClient()!;
        await supabase
          .from("monthly_fees")
          .update({
            razorpay_payment_link_id: link.id,
            razorpay_payment_link_url: link.short_url,
          })
          .eq("id", fee.id);
      } else if (isLocalTestMode()) {
        const db = readLocalDb();
        const idx = db.monthly_fees.findIndex((f) => f.id === fee.id);
        if (idx !== -1) {
          db.monthly_fees[idx].razorpay_payment_link_id = link.id;
          db.monthly_fees[idx].razorpay_payment_link_url = link.short_url;
          writeLocalDb(db);
        }
      }

      return NextResponse.json({ payment_link: link });
    }

    return NextResponse.json({ error: "Unknown fee action." }, { status: 400 });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Fee operation failed." },
      { status: 400 }
    );
  }
}
