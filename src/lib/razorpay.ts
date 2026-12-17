import crypto from "node:crypto";
import { isRazorpayConfigured } from "./supabase/config";

export async function createRazorpayPaymentLink(params: {
  amountPaise: number;
  studentName: string;
  studentCode: string;
  guardianPhone: string;
  guardianEmail?: string | null;
  monthlyFeeId: string;
  billingMonth: string;
}): Promise<{ id: string; short_url: string }> {
  if (!isRazorpayConfigured()) {
    throw new Error("Razorpay credentials are not configured.");
  }

  const keyId = process.env.RAZORPAY_KEY_ID!;
  const keySecret = process.env.RAZORPAY_KEY_SECRET!;
  const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");

  const cleanPhone = params.guardianPhone.replace(/\D/g, "").slice(-10);

  const res = await fetch("https://api.razorpay.com/v1/payment_links", {
    method: "POST",
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      amount: params.amountPaise,
      currency: "INR",
      accept_partial: false,
      description: `Enlight Coaching Fee - ${params.billingMonth} (${params.studentCode})`,
      customer: {
        name: params.studentName,
        contact: `+91${cleanPhone}`,
        ...(params.guardianEmail ? { email: params.guardianEmail } : {}),
      },
      notify: { sms: false, email: false },
      notes: {
        monthly_fee_id: params.monthlyFeeId,
        student_code: params.studentCode,
        billing_month: params.billingMonth,
      },
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Razorpay API error (${res.status}): ${errText}`);
  }

  const data = (await res.json()) as { id: string; short_url: string };
  return data;
}

export function verifyRazorpayWebhookSignature(
  rawBody: string,
  signature: string | null
): boolean {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret || !signature) return false;

  const expected = crypto
    .createHmac("sha256", secret)
    .update(rawBody)
    .digest("hex");

  const sigBuf = Buffer.from(signature);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length) return false;
  return crypto.timingSafeEqual(sigBuf, expBuf);
}
