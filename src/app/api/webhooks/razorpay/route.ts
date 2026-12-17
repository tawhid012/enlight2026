import { NextRequest, NextResponse } from "next/server";
import { verifyRazorpayWebhookSignature } from "@/lib/razorpay";
import { recordPayment } from "@/lib/admin-mutations";
import { getAdminBundle } from "@/lib/repository";

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    const signature = req.headers.get("x-razorpay-signature");

    if (!verifyRazorpayWebhookSignature(rawBody, signature)) {
      return NextResponse.json({ error: "Invalid webhook signature." }, { status: 401 });
    }

    const eventId = req.headers.get("x-razorpay-event-id") || undefined;
    const payload = JSON.parse(rawBody);

    if (payload.event !== "payment_link.paid" && payload.event !== "payment.captured") {
      return NextResponse.json({ received: true, ignored: true });
    }

    const paymentEntity = payload.payload?.payment?.entity;
    const linkEntity = payload.payload?.payment_link?.entity;
    const monthlyFeeId =
      linkEntity?.notes?.monthly_fee_id || paymentEntity?.notes?.monthly_fee_id;
    const amountPaise = Number(paymentEntity?.amount || linkEntity?.amount_paid || 0);
    const razorpayPaymentId = paymentEntity?.id || null;

    if (!monthlyFeeId || amountPaise <= 0) {
      return NextResponse.json({ error: "Missing fee reference or amount." }, { status: 400 });
    }

    const bundle = await getAdminBundle();
    const fee = bundle.monthly_fees.find((f) => f.id === monthlyFeeId);
    if (!fee) {
      return NextResponse.json({ error: "Fee record not found." }, { status: 404 });
    }
    if (amountPaise > fee.outstanding_paise) {
      return NextResponse.json(
        { error: "Received amount exceeds expected outstanding balance." },
        { status: 400 }
      );
    }

    await recordPayment(null, {
      monthly_fee_id: monthlyFeeId,
      amount_paise: amountPaise,
      payment_method: "razorpay",
      payment_date: new Date().toISOString().slice(0, 10),
      transaction_ref: razorpayPaymentId,
      notes: "Online payment verified via Razorpay webhook",
      razorpay_payment_id: razorpayPaymentId,
      razorpay_webhook_event_id: eventId || razorpayPaymentId,
    });

    return NextResponse.json({ received: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Webhook processing failed." },
      { status: 500 }
    );
  }
}
