"use client";

import { useState } from "react";
import { Bell, Download, ExternalLink, Plus, X } from "lucide-react";
import type { LocalDatabase } from "@/lib/local-db";
import type { MonthlyFee } from "@/lib/types";
import type { AdminIntegrations } from "./AdminWorkspace";
import {
  buildCsv,
  currentBillingMonthIST,
  formatDateIST,
  formatINR,
  paiseFromRupees,
  rupeesFromPaise,
} from "@/lib/utils";

interface FeesModuleProps {
  data: LocalDatabase;
  integrations: AdminIntegrations;
  onRefresh: () => Promise<void>;
  onNotify: (type: "success" | "error", text: string) => void;
}

type FeeTab = "overview" | "dues" | "history" | "reminders";

export function FeesModule({ data, integrations, onRefresh, onNotify }: FeesModuleProps) {
  const [tab, setTab] = useState<FeeTab>("dues");
  const [billingMonth, setBillingMonth] = useState(currentBillingMonthIST());
  const [generating, setGenerating] = useState(false);
  const [payingFee, setPayingFee] = useState<MonthlyFee | null>(null);
  const [payAmountRupees, setPayAmountRupees] = useState("");
  const [payMethod, setPayMethod] = useState<"cash" | "upi" | "bank_transfer">("cash");
  const [payDate, setPayDate] = useState(new Date().toISOString().slice(0, 10));
  const [payRef, setPayRef] = useState("");
  const [payNotes, setPayNotes] = useState("");
  const [savingPay, setSavingPay] = useState(false);
  const [selectedFeeIds, setSelectedFeeIds] = useState<string[]>([]);

  const totalCollected = data.payments.reduce((s, p) => s + p.amount_paise, 0);
  const totalOutstanding = data.monthly_fees.reduce((s, f) => s + f.outstanding_paise, 0);
  const unpaidFees = data.monthly_fees.filter((f) => f.outstanding_paise > 0);

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const res = await fetch("/api/admin/fees", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "generate", billing_month: billingMonth }),
      });
      const json = await res.json();
      if (!res.ok) {
        onNotify("error", json.error || "Fee generation failed.");
        return;
      }
      onNotify(
        "success",
        `Generated ${json.created} fee record(s) for ${billingMonth} (${json.skipped} already existed).`
      );
      await onRefresh();
    } finally {
      setGenerating(false);
    }
  };

  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payingFee) return;
    setSavingPay(true);
    try {
      const res = await fetch("/api/admin/fees", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "record_payment",
          monthly_fee_id: payingFee.id,
          amount_paise: paiseFromRupees(Number(payAmountRupees || 0)),
          payment_method: payMethod,
          payment_date: payDate,
          transaction_ref: payRef || null,
          notes: payNotes || null,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        onNotify("error", json.error || "Failed to record payment.");
        return;
      }
      onNotify("success", `Payment recorded. Receipt ${json.payment.receipt_number} generated.`);
      setPayingFee(null);
      setPayRef("");
      setPayNotes("");
      await onRefresh();
    } finally {
      setSavingPay(false);
    }
  };

  const handleCreateRazorpayLink = async (feeId: string) => {
    const res = await fetch("/api/admin/fees", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "create_payment_link", monthly_fee_id: feeId }),
    });
    const json = await res.json();
    if (!res.ok) {
      onNotify("error", json.error || "Could not create Razorpay link.");
      return;
    }
    onNotify("success", `Payment link created: ${json.payment_link.short_url}`);
    await onRefresh();
  };

  const handleSendReminders = async (ids: string[]) => {
    if (!ids.length) {
      onNotify("error", "Select at least one unpaid fee record.");
      return;
    }
    const res = await fetch("/api/admin/reminders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ monthly_fee_ids: ids }),
    });
    const json = await res.json();
    if (!res.ok) {
      onNotify("error", json.error || "Failed to process reminders.");
      return;
    }
    onNotify(
      "success",
      json.provider_configured
        ? `Sent ${json.processed} reminder(s).`
        : `Logged ${json.processed} manual reminder(s) (automated provider not configured).`
    );
    setSelectedFeeIds([]);
    await onRefresh();
  };

  const exportLedgerCsv = () => {
    const csv = buildCsv(
      ["Receipt No", "Student", "Method", "Date", "Amount (INR)"],
      data.payments.map((p) => [
        p.receipt_number,
        data.students.find((s) => s.id === p.student_id)?.full_name || p.student_id,
        p.payment_method,
        p.payment_date,
        rupeesFromPaise(p.amount_paise),
      ])
    );
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `enlight-payments-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      {/* 4 Internal Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-surface-border pb-3">
        <div className="flex gap-2">
          {(
            [
              ["overview", "Overview"],
              ["dues", "Fee Dues"],
              ["history", "Payment History"],
              ["reminders", "Reminders"],
            ] as Array<[FeeTab, string]>
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`px-3.5 py-2 rounded-md text-xs font-medium transition-colors ${
                tab === key
                  ? "bg-navy text-white"
                  : "bg-white border border-surface-border text-ink-secondary hover:text-navy"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <input
            type="month"
            value={billingMonth}
            onChange={(e) => setBillingMonth(e.target.value)}
            className="px-2.5 py-1.5 rounded border border-surface-border text-xs bg-white"
          />
          <button
            type="button"
            onClick={handleGenerate}
            disabled={generating}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-enlight-blue hover:bg-enlight-blue-hover text-white text-xs font-medium"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{generating ? "Generating..." : "Generate Monthly Fees"}</span>
          </button>
        </div>
      </div>

      {/* Integration Status Banner */}
      {!integrations.razorpayConfigured && (
        <div className="p-3.5 rounded-md border border-surface-border bg-white text-xs text-ink-secondary">
          <strong className="text-navy">Online Payments (Razorpay):</strong> Integration not configured. Offline collection (Cash, UPI, Bank Transfer) and branded PDF receipts are active.
        </div>
      )}

      {/* Overview Tab */}
      {tab === "overview" && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-5 bg-white border border-surface-border rounded-lg">
            <p className="text-xs text-ink-secondary">Total Collected (All Time)</p>
            <p className="font-heading text-2xl font-semibold text-emerald-700 mt-1">
              {formatINR(totalCollected)}
            </p>
          </div>
          <div className="p-5 bg-white border border-surface-border rounded-lg">
            <p className="text-xs text-ink-secondary">Total Outstanding Dues</p>
            <p className="font-heading text-2xl font-semibold text-amber-700 mt-1">
              {formatINR(totalOutstanding)}
            </p>
          </div>
          <div className="p-5 bg-white border border-surface-border rounded-lg">
            <p className="text-xs text-ink-secondary">Open Unpaid Records</p>
            <p className="font-heading text-2xl font-semibold text-navy mt-1">
              {unpaidFees.length}
            </p>
          </div>
        </div>
      )}

      {/* Record Payment Drawer */}
      {payingFee && (
        <form onSubmit={handleRecordPayment} className="bg-white border border-enlight-blue rounded-lg p-5 space-y-4 text-xs">
          <div className="flex items-center justify-between pb-2 border-b border-surface-border">
            <h3 className="font-heading text-sm font-semibold text-navy">
              Record Payment — {data.students.find((s) => s.id === payingFee.student_id)?.full_name} ({payingFee.billing_month})
            </h3>
            <button type="button" onClick={() => setPayingFee(null)}><X className="w-4 h-4" /></button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div>
              <label className="block font-medium mb-1">Amount (INR) * (Max {formatINR(payingFee.outstanding_paise)})</label>
              <input type="number" min="1" max={rupeesFromPaise(payingFee.outstanding_paise)} required value={payAmountRupees} onChange={(e) => setPayAmountRupees(e.target.value)} className="w-full px-3 py-2 rounded border border-surface-border" />
            </div>
            <div>
              <label className="block font-medium mb-1">Method *</label>
              <select value={payMethod} onChange={(e) => setPayMethod(e.target.value as "cash" | "upi" | "bank_transfer")} className="w-full px-3 py-2 rounded border border-surface-border bg-white">
                <option value="cash">Cash</option>
                <option value="upi">UPI</option>
                <option value="bank_transfer">Bank Transfer</option>
              </select>
            </div>
            <div>
              <label className="block font-medium mb-1">Payment Date *</label>
              <input type="date" required value={payDate} onChange={(e) => setPayDate(e.target.value)} className="w-full px-3 py-2 rounded border border-surface-border" />
            </div>
            <div>
              <label className="block font-medium mb-1">Transaction Ref (Optional)</label>
              <input value={payRef} onChange={(e) => setPayRef(e.target.value)} className="w-full px-3 py-2 rounded border border-surface-border" />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setPayingFee(null)} className="px-4 py-2 rounded border border-surface-border">Cancel</button>
            <button type="submit" disabled={savingPay} className="px-4 py-2 rounded bg-navy text-white font-medium">{savingPay ? "Recording..." : "Save Payment & Issue Receipt"}</button>
          </div>
        </form>
      )}

      {/* Fee Dues Tab */}
      {tab === "dues" && (
        <div className="bg-white border border-surface-border rounded-lg overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-surface-soft border-b border-surface-border text-ink-secondary uppercase">
              <tr>
                <th className="px-4 py-3 font-semibold">Student</th>
                <th className="px-4 py-3 font-semibold">Month</th>
                <th className="px-4 py-3 font-semibold">Payable</th>
                <th className="px-4 py-3 font-semibold">Paid</th>
                <th className="px-4 py-3 font-semibold">Balance</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-border">
              {data.monthly_fees.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-ink-secondary">
                    No monthly fee records yet. Click &ldquo;Generate Monthly Fees&rdquo; above to create records for active students.
                  </td>
                </tr>
              ) : (
                data.monthly_fees.map((f) => {
                  const st = data.students.find((s) => s.id === f.student_id);
                  return (
                    <tr key={f.id} className="hover:bg-surface-soft/50">
                      <td className="px-4 py-3 font-medium text-navy">
                        {st?.full_name || "Unknown"} <span className="text-ink-secondary font-mono">({st?.student_code})</span>
                      </td>
                      <td className="px-4 py-3">{f.billing_month}</td>
                      <td className="px-4 py-3">{formatINR(f.final_payable_paise)}</td>
                      <td className="px-4 py-3 text-emerald-700">{formatINR(f.paid_amount_paise)}</td>
                      <td className="px-4 py-3 font-semibold text-navy">{formatINR(f.outstanding_paise)}</td>
                      <td className="px-4 py-3 capitalize">{f.status.replace("_", " ")}</td>
                      <td className="px-4 py-3 text-right space-x-3">
                        {f.outstanding_paise > 0 && (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                setPayingFee(f);
                                setPayAmountRupees(String(rupeesFromPaise(f.outstanding_paise)));
                              }}
                              className="text-enlight-blue hover:text-navy font-medium"
                            >
                              Record Payment
                            </button>
                            {integrations.razorpayConfigured && (
                              <button
                                type="button"
                                onClick={() => handleCreateRazorpayLink(f.id)}
                                className="text-navy hover:underline"
                              >
                                Payment Link
                              </button>
                            )}
                          </>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Payment History Tab */}
      {tab === "history" && (
        <div className="space-y-3">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={exportLedgerCsv}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-surface-border bg-white text-xs font-medium text-navy"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Ledger CSV</span>
            </button>
          </div>
          <div className="bg-white border border-surface-border rounded-lg overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-surface-soft border-b border-surface-border text-ink-secondary uppercase">
                <tr>
                  <th className="px-4 py-3 font-semibold">Receipt No</th>
                  <th className="px-4 py-3 font-semibold">Student</th>
                  <th className="px-4 py-3 font-semibold">Date</th>
                  <th className="px-4 py-3 font-semibold">Method</th>
                  <th className="px-4 py-3 font-semibold">Amount</th>
                  <th className="px-4 py-3 font-semibold text-right">PDF Receipt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-border">
                {data.payments.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-ink-secondary">
                      No payments recorded yet.
                    </td>
                  </tr>
                ) : (
                  data.payments.map((p) => (
                    <tr key={p.id}>
                      <td className="px-4 py-3 font-mono text-navy">{p.receipt_number}</td>
                      <td className="px-4 py-3">{data.students.find((s) => s.id === p.student_id)?.full_name || "Student"}</td>
                      <td className="px-4 py-3">{formatDateIST(p.payment_date)}</td>
                      <td className="px-4 py-3 uppercase">{p.payment_method.replace("_", " ")}</td>
                      <td className="px-4 py-3 font-semibold text-emerald-700">{formatINR(p.amount_paise)}</td>
                      <td className="px-4 py-3 text-right">
                        <a
                          href={`/api/admin/fees/receipt/${p.id}`}
                          className="inline-flex items-center gap-1 text-enlight-blue hover:text-navy font-medium"
                        >
                          <span>Download PDF</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Reminders Tab */}
      {tab === "reminders" && (
        <div className="space-y-4">
          <div className="bg-white border border-surface-border rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-xs text-ink-secondary">
              <strong className="text-navy">Channel:</strong>{" "}
              {integrations.communication.configured
                ? `${integrations.communication.provider} (Configured)`
                : "Manual Outreach Mode (No WhatsApp/SMS credentials configured)"}
            </div>
            <button
              type="button"
              onClick={() => handleSendReminders(selectedFeeIds)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-navy text-white text-xs font-medium"
            >
              <Bell className="w-3.5 h-3.5" />
              <span>Send Selected Reminders ({selectedFeeIds.length})</span>
            </button>
          </div>

          <div className="bg-white border border-surface-border rounded-lg overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-surface-soft border-b border-surface-border text-ink-secondary uppercase">
                <tr>
                  <th className="px-4 py-3 w-8"></th>
                  <th className="px-4 py-3 font-semibold">Student</th>
                  <th className="px-4 py-3 font-semibold">Guardian Phone</th>
                  <th className="px-4 py-3 font-semibold">Month</th>
                  <th className="px-4 py-3 font-semibold">Outstanding</th>
                  <th className="px-4 py-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-border">
                {unpaidFees.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-ink-secondary">
                      All generated fees are paid. No reminders needed.
                    </td>
                  </tr>
                ) : (
                  unpaidFees.map((f) => {
                    const st = data.students.find((s) => s.id === f.student_id);
                    const checked = selectedFeeIds.includes(f.id);
                    return (
                      <tr key={f.id}>
                        <td className="px-4 py-3">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() =>
                              setSelectedFeeIds(
                                checked
                                  ? selectedFeeIds.filter((x) => x !== f.id)
                                  : [...selectedFeeIds, f.id]
                              )
                            }
                          />
                        </td>
                        <td className="px-4 py-3 font-medium text-navy">{st?.full_name}</td>
                        <td className="px-4 py-3">{st?.guardian_phone}</td>
                        <td className="px-4 py-3">{f.billing_month}</td>
                        <td className="px-4 py-3 font-semibold text-amber-700">{formatINR(f.outstanding_paise)}</td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => handleSendReminders([f.id])}
                            className="text-enlight-blue hover:text-navy font-medium"
                          >
                            Log / Send
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
