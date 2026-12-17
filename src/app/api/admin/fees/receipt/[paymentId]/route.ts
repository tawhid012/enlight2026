import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getAdminBundle } from "@/lib/repository";
import { generatePaymentReceiptPdf } from "@/lib/pdf-receipt";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ paymentId: string }> }
) {
  try {
    await requireAdmin();
    const { paymentId } = await context.params;
    const bundle = await getAdminBundle();

    const payment = bundle.payments.find((p) => p.id === paymentId);
    if (!payment) {
      return NextResponse.json({ error: "Payment receipt not found." }, { status: 404 });
    }
    const student = bundle.students.find((s) => s.id === payment.student_id);
    const fee = bundle.monthly_fees.find((f) => f.id === payment.monthly_fee_id);
    if (!student || !fee) {
      return NextResponse.json({ error: "Related student or fee record missing." }, { status: 404 });
    }

    const pdfBytes = await generatePaymentReceiptPdf({
      institution: bundle.institution_settings,
      student,
      fee,
      payment,
    });

    return new NextResponse(Buffer.from(pdfBytes), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${payment.receipt_number}.pdf"`,
      },
    });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to generate receipt." },
      { status: 500 }
    );
  }
}
