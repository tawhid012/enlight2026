import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { insertCommunicationLog, updateReminderSettings } from "@/lib/admin-mutations";
import { getAdminBundle } from "@/lib/repository";
import { formatDateIST, formatINR } from "@/lib/utils";
import { getCommunicationProviderStatus } from "@/lib/supabase/config";

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const body = await req.json();
    const feeIds: string[] = Array.isArray(body?.monthly_fee_ids)
      ? body.monthly_fee_ids
      : body?.monthly_fee_id
      ? [body.monthly_fee_id]
      : [];

    if (!feeIds.length) {
      return NextResponse.json({ error: "Select at least one fee record." }, { status: 400 });
    }

    const bundle = await getAdminBundle();
    const providerStatus = getCommunicationProviderStatus();
    const settings = bundle.reminder_settings;
    const sentLogs = [];

    for (const feeId of feeIds) {
      const fee = bundle.monthly_fees.find((f) => f.id === feeId);
      if (!fee || fee.outstanding_paise <= 0) continue; // Recheck balance; skip if paid
      const student = bundle.students.find((s) => s.id === fee.student_id);
      if (!student || student.status !== "active") continue;

      const template =
        fee.status === "overdue"
          ? settings.overdue_template
          : settings.upcoming_template;
      const msg = template
        .replace("{{guardian_name}}", student.guardian_name)
        .replace("{{student_name}}", student.full_name)
        .replace("{{month}}", fee.billing_month)
        .replace("{{amount}}", formatINR(fee.outstanding_paise))
        .replace("{{due_date}}", formatDateIST(fee.due_date));

      const log = await insertCommunicationLog({
        student_id: student.id,
        monthly_fee_id: fee.id,
        channel: providerStatus.configured
          ? settings.preferred_channel
          : "manual",
        recipient: student.guardian_phone,
        message_body: msg,
        status: providerStatus.configured ? "sent" : "manual",
        failure_reason: providerStatus.configured
          ? null
          : "Automated messaging provider not configured; logged for manual outreach.",
        provider_reference: null,
        sent_at: new Date().toISOString(),
      });
      sentLogs.push(log);
    }

    return NextResponse.json({
      processed: sentLogs.length,
      provider_configured: providerStatus.configured,
      logs: sentLogs,
    });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to process reminders." },
      { status: 400 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const admin = await requireAdmin();
    const body = await req.json();
    const updated = await updateReminderSettings(admin, body);
    return NextResponse.json({ reminder_settings: updated });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to update reminder settings." }, { status: 400 });
  }
}
