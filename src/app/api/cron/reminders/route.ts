import { NextRequest, NextResponse } from "next/server";
import { getAdminBundle } from "@/lib/repository";
import { insertCommunicationLog } from "@/lib/admin-mutations";
import { formatDateIST, formatINR } from "@/lib/utils";
import { getCommunicationProviderStatus } from "@/lib/supabase/config";

export async function POST(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  const authHeader = req.headers.get("authorization");
  if (!secret || authHeader !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const bundle = await getAdminBundle();
  const settings = bundle.reminder_settings;
  if (!settings.is_enabled) {
    return NextResponse.json({ skipped: true, reason: "Reminders disabled" });
  }

  const provider = getCommunicationProviderStatus();
  const todayIST = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
  }).format(new Date());

  let sent = 0;
  for (const fee of bundle.monthly_fees) {
    if (fee.outstanding_paise <= 0) continue; // Auto-stop when paid
    const student = bundle.students.find((s) => s.id === fee.student_id);
    if (!student || student.status !== "active") continue;

    // Prevent duplicate reminder on the same day
    const alreadySentToday = bundle.communication_logs.some(
      (l) =>
        l.monthly_fee_id === fee.id &&
        l.sent_at.slice(0, 10) === todayIST
    );
    if (alreadySentToday) continue;

    const msg = settings.upcoming_template
      .replace("{{guardian_name}}", student.guardian_name)
      .replace("{{student_name}}", student.full_name)
      .replace("{{month}}", fee.billing_month)
      .replace("{{amount}}", formatINR(fee.outstanding_paise))
      .replace("{{due_date}}", formatDateIST(fee.due_date));

    await insertCommunicationLog({
      student_id: student.id,
      monthly_fee_id: fee.id,
      channel: provider.configured ? settings.preferred_channel : "manual",
      recipient: student.guardian_phone,
      message_body: msg,
      status: provider.configured ? "sent" : "manual",
      failure_reason: provider.configured ? null : "Provider credentials not configured.",
      provider_reference: null,
      sent_at: new Date().toISOString(),
    });
    sent += 1;
  }

  return NextResponse.json({ ok: true, reminders_processed: sent });
}
