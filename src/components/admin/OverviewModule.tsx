"use client";

import { ArrowRight, BookOpen, CreditCard, Plus, Users } from "lucide-react";
import type { LocalDatabase } from "@/lib/local-db";
import type { AdminModuleKey } from "./AdminWorkspace";
import { currentBillingMonthIST, formatDateIST, formatINR } from "@/lib/utils";

interface OverviewModuleProps {
  data: LocalDatabase;
  onNavigate: (module: AdminModuleKey) => void;
}

export function OverviewModule({ data, onNavigate }: OverviewModuleProps) {
  const currentMonth = currentBillingMonthIST();
  const activeStudents = data.students.filter((s) => s.status === "active");
  const activeBatches = data.batches.filter((b) => b.is_active && !b.archived_at);

  const collectedThisMonthPaise = data.payments
    .filter((p) => p.payment_date.startsWith(currentMonth))
    .reduce((sum, p) => sum + p.amount_paise, 0);

  const outstandingPaise = data.monthly_fees
    .filter((f) => f.status !== "paid")
    .reduce((sum, f) => sum + f.outstanding_paise, 0);

  const recentAdmissions = data.admission_applications.slice(0, 5);
  const recentPayments = data.payments.slice(0, 5);
  const upcomingDues = data.monthly_fees
    .filter((f) => f.outstanding_paise > 0)
    .slice(0, 5);
  const openScholarshipRegs = data.scholarship_applications.slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Phone discrepancy warning if unconfirmed */}
      {!data.institution_settings.phone_discrepancy_confirmed && (
        <div className="p-4 rounded-lg border border-amber-200 bg-amber-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-xs text-amber-900">
            <strong>Action Required:</strong> The legacy repository listed two different phone numbers (
            <span className="font-mono">{data.institution_settings.phone_primary}</span> and{" "}
            <span className="font-mono">{data.institution_settings.phone_alternate}</span>). Please confirm the official public phone number in Settings.
          </div>
          <button
            type="button"
            onClick={() => onNavigate("settings")}
            className="px-3 py-1.5 rounded bg-amber-900 text-white text-xs font-medium shrink-0"
          >
            Review in Settings
          </button>
        </div>
      )}

      {/* Primary Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 bg-white border border-surface-border rounded-lg">
          <div className="flex items-center justify-between text-xs text-ink-secondary mb-2">
            <span>Active Students</span>
            <Users className="w-4 h-4 text-enlight-blue" />
          </div>
          <p className="font-heading text-2xl font-semibold text-navy">
            {activeStudents.length}
          </p>
        </div>

        <div className="p-5 bg-white border border-surface-border rounded-lg">
          <div className="flex items-center justify-between text-xs text-ink-secondary mb-2">
            <span>Active Batches</span>
            <BookOpen className="w-4 h-4 text-enlight-blue" />
          </div>
          <p className="font-heading text-2xl font-semibold text-navy">
            {activeBatches.length}
          </p>
        </div>

        <div className="p-5 bg-white border border-surface-border rounded-lg">
          <div className="flex items-center justify-between text-xs text-ink-secondary mb-2">
            <span>Fees Collected ({currentMonth})</span>
            <CreditCard className="w-4 h-4 text-emerald-700" />
          </div>
          <p className="font-heading text-2xl font-semibold text-navy">
            {formatINR(collectedThisMonthPaise)}
          </p>
        </div>

        <div className="p-5 bg-white border border-surface-border rounded-lg">
          <div className="flex items-center justify-between text-xs text-ink-secondary mb-2">
            <span>Outstanding Fees</span>
            <CreditCard className="w-4 h-4 text-amber-600" />
          </div>
          <p className="font-heading text-2xl font-semibold text-navy">
            {formatINR(outstandingPaise)}
          </p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white border border-surface-border rounded-lg p-5">
        <h2 className="font-heading text-sm font-semibold text-navy mb-3">
          Quick Actions
        </h2>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => onNavigate("students")}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-navy hover:bg-navy-700 text-white text-xs font-medium"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Student</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate("batches")}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md border border-surface-border hover:bg-surface-soft text-navy text-xs font-medium"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create Batch</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate("fees")}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md border border-surface-border hover:bg-surface-soft text-navy text-xs font-medium"
          >
            <CreditCard className="w-3.5 h-3.5" />
            <span>Record Payment</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate("scholarship")}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md border border-surface-border hover:bg-surface-soft text-navy text-xs font-medium"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Scholarship Examination</span>
          </button>
        </div>
      </div>

      {/* Operational Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Admission Applications */}
        <div className="bg-white border border-surface-border rounded-lg p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-heading text-sm font-semibold text-navy">
              Recent Admission Applications
            </h2>
            <button
              type="button"
              onClick={() => onNavigate("admissions")}
              className="text-xs text-enlight-blue hover:text-navy inline-flex items-center gap-1"
            >
              <span>View all</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
          {recentAdmissions.length === 0 ? (
            <p className="text-xs text-ink-secondary py-6 text-center">
              No admission applications recorded yet.
            </p>
          ) : (
            <div className="divide-y divide-surface-border text-xs">
              {recentAdmissions.map((a) => (
                <div key={a.id} className="py-2.5 flex items-center justify-between gap-2">
                  <div>
                    <p className="font-medium text-navy">{a.student_name}</p>
                    <p className="text-ink-secondary">
                      {a.class_applying_for} • {a.application_ref}
                    </p>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-surface-soft border border-surface-border capitalize">
                    {a.status.replace("_", " ")}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Fee Collections */}
        <div className="bg-white border border-surface-border rounded-lg p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-heading text-sm font-semibold text-navy">
              Recent Fee Collections
            </h2>
            <button
              type="button"
              onClick={() => onNavigate("fees")}
              className="text-xs text-enlight-blue hover:text-navy inline-flex items-center gap-1"
            >
              <span>Open Fees</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
          {recentPayments.length === 0 ? (
            <p className="text-xs text-ink-secondary py-6 text-center">
              No fee payments recorded yet.
            </p>
          ) : (
            <div className="divide-y divide-surface-border text-xs">
              {recentPayments.map((p) => {
                const st = data.students.find((s) => s.id === p.student_id);
                return (
                  <div key={p.id} className="py-2.5 flex items-center justify-between gap-2">
                    <div>
                      <p className="font-medium text-navy">
                        {st?.full_name || "Student"} ({p.receipt_number})
                      </p>
                      <p className="text-ink-secondary">
                        {formatDateIST(p.payment_date)} • {p.payment_method.toUpperCase()}
                      </p>
                    </div>
                    <span className="font-semibold text-emerald-700">
                      {formatINR(p.amount_paise)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Upcoming Fee Dues */}
        <div className="bg-white border border-surface-border rounded-lg p-5">
          <h2 className="font-heading text-sm font-semibold text-navy mb-4">
            Upcoming &amp; Pending Fee Dues
          </h2>
          {upcomingDues.length === 0 ? (
            <p className="text-xs text-ink-secondary py-6 text-center">
              No pending fee dues.
            </p>
          ) : (
            <div className="divide-y divide-surface-border text-xs">
              {upcomingDues.map((f) => {
                const st = data.students.find((s) => s.id === f.student_id);
                return (
                  <div key={f.id} className="py-2.5 flex items-center justify-between gap-2">
                    <div>
                      <p className="font-medium text-navy">
                        {st?.full_name || "Student"} ({f.billing_month})
                      </p>
                      <p className="text-ink-secondary">
                        Due {formatDateIST(f.due_date)}
                      </p>
                    </div>
                    <span className="font-semibold text-amber-700">
                      {formatINR(f.outstanding_paise)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Active Scholarship Registrations */}
        <div className="bg-white border border-surface-border rounded-lg p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-heading text-sm font-semibold text-navy">
              Scholarship Registrations
            </h2>
            <button
              type="button"
              onClick={() => onNavigate("scholarship")}
              className="text-xs text-enlight-blue hover:text-navy inline-flex items-center gap-1"
            >
              <span>Manage</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
          {openScholarshipRegs.length === 0 ? (
            <p className="text-xs text-ink-secondary py-6 text-center">
              No scholarship registrations yet.
            </p>
          ) : (
            <div className="divide-y divide-surface-border text-xs">
              {openScholarshipRegs.map((r) => (
                <div key={r.id} className="py-2.5 flex items-center justify-between gap-2">
                  <div>
                    <p className="font-medium text-navy">{r.student_name}</p>
                    <p className="text-ink-secondary">
                      {r.applying_class} • {r.application_code}
                    </p>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-surface-soft border border-surface-border capitalize">
                    {r.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
