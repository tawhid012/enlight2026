"use client";

import { useMemo, useState } from "react";
import { Check, Plus, Search, UserPlus, X } from "lucide-react";
import type { LocalDatabase } from "@/lib/local-db";
import type { AdmissionApplication, AdmissionStatus } from "@/lib/types";
import { formatDateIST, paiseFromRupees, rupeesFromPaise } from "@/lib/utils";

interface AdmissionsModuleProps {
  data: LocalDatabase;
  onRefresh: () => Promise<void>;
  onNotify: (type: "success" | "error", text: string) => void;
}

export function AdmissionsModule({ data, onRefresh, onNotify }: AdmissionsModuleProps) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showWalkIn, setShowWalkIn] = useState(false);
  const [convertingApp, setConvertingApp] = useState<AdmissionApplication | null>(null);
  const [convertBatchId, setConvertBatchId] = useState(data.batches[0]?.id ?? "");
  const [convertFeeRupees, setConvertFeeRupees] = useState(
    String(rupeesFromPaise(data.institution_settings.default_monthly_fee_paise))
  );
  const [saving, setSaving] = useState(false);

  const [walkIn, setWalkIn] = useState({
    student_name: "",
    class_applying_for: "Class VI",
    current_school: "",
    guardian_name: "",
    guardian_phone: "",
    guardian_email: "",
    message: "",
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.admission_applications.filter((a) => {
      if (statusFilter !== "all" && a.status !== statusFilter) return false;
      if (
        q &&
        !a.student_name.toLowerCase().includes(q) &&
        !a.application_ref.toLowerCase().includes(q) &&
        !a.guardian_phone.includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [data.admission_applications, search, statusFilter]);

  const handleStatusChange = async (id: string, status: AdmissionStatus) => {
    const res = await fetch("/api/admin/admissions", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    const json = await res.json();
    if (!res.ok) {
      onNotify("error", json.error || "Failed to update status.");
      return;
    }
    onNotify("success", "Application status updated.");
    await onRefresh();
  };

  const handleWalkInSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/admissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(walkIn),
      });
      const json = await res.json();
      if (!res.ok) {
        onNotify("error", json.error || "Failed to record walk-in.");
        return;
      }
      onNotify("success", `Walk-in application ${json.application.application_ref} recorded.`);
      setShowWalkIn(false);
      setWalkIn({ student_name: "", class_applying_for: "Class VI", current_school: "", guardian_name: "", guardian_phone: "", guardian_email: "", message: "" });
      await onRefresh();
    } finally {
      setSaving(false);
    }
  };

  const handleConvert = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!convertingApp) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/admissions", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "convert",
          application_id: convertingApp.id,
          batch_id: convertBatchId,
          monthly_fee_paise: paiseFromRupees(Number(convertFeeRupees || 0)),
          fee_due_day: data.institution_settings.default_fee_due_day,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        onNotify("error", json.error || "Conversion failed.");
        return;
      }
      onNotify("success", "Application approved and converted into an active student record.");
      setConvertingApp(null);
      await onRefresh();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="bg-white border border-surface-border rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <div className="relative flex-1 min-w-[200px] max-w-xs">
            <Search className="w-4 h-4 text-ink-secondary absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search student, ref, or phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-md border border-surface-border text-xs"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-md border border-surface-border text-xs bg-white"
          >
            <option value="all">All Statuses</option>
            <option value="new">New</option>
            <option value="under_review">Under Review</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>

        <button
          type="button"
          onClick={() => setShowWalkIn(true)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-navy hover:bg-navy-700 text-white text-xs font-medium"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Walk-in Application</span>
        </button>
      </div>

      {showWalkIn && (
        <form onSubmit={handleWalkInSubmit} className="bg-white border border-surface-border rounded-lg p-6 space-y-4 text-xs">
          <div className="flex items-center justify-between pb-3 border-b border-surface-border">
            <h2 className="font-heading text-base font-semibold text-navy">Walk-in Admission Application</h2>
            <button type="button" onClick={() => setShowWalkIn(false)}><X className="w-4 h-4" /></button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block font-medium mb-1">Student Name *</label>
              <input required value={walkIn.student_name} onChange={(e) => setWalkIn({ ...walkIn, student_name: e.target.value })} className="w-full px-3 py-2 rounded border border-surface-border" />
            </div>
            <div>
              <label className="block font-medium mb-1">Class Applying For *</label>
              <select value={walkIn.class_applying_for} onChange={(e) => setWalkIn({ ...walkIn, class_applying_for: e.target.value })} className="w-full px-3 py-2 rounded border border-surface-border bg-white">
                {["Class VI", "Class VII", "Class VIII", "Class IX", "Class X", "Class XI", "Class XII"].map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block font-medium mb-1">Current School *</label>
              <input required value={walkIn.current_school} onChange={(e) => setWalkIn({ ...walkIn, current_school: e.target.value })} className="w-full px-3 py-2 rounded border border-surface-border" />
            </div>
            <div>
              <label className="block font-medium mb-1">Guardian Name *</label>
              <input required value={walkIn.guardian_name} onChange={(e) => setWalkIn({ ...walkIn, guardian_name: e.target.value })} className="w-full px-3 py-2 rounded border border-surface-border" />
            </div>
            <div>
              <label className="block font-medium mb-1">Guardian Phone *</label>
              <input required value={walkIn.guardian_phone} onChange={(e) => setWalkIn({ ...walkIn, guardian_phone: e.target.value })} placeholder="10-digit mobile" className="w-full px-3 py-2 rounded border border-surface-border" />
            </div>
            <div>
              <label className="block font-medium mb-1">Email (Optional)</label>
              <input type="email" value={walkIn.guardian_email} onChange={(e) => setWalkIn({ ...walkIn, guardian_email: e.target.value })} className="w-full px-3 py-2 rounded border border-surface-border" />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowWalkIn(false)} className="px-4 py-2 rounded border border-surface-border">Cancel</button>
            <button type="submit" disabled={saving} className="px-4 py-2 rounded bg-navy text-white font-medium">{saving ? "Saving..." : "Save Application"}</button>
          </div>
        </form>
      )}

      {/* Conversion Modal */}
      {convertingApp && (
        <form onSubmit={handleConvert} className="bg-enlight-gold-soft/40 border border-enlight-gold rounded-lg p-5 space-y-4 text-xs">
          <div className="flex items-center justify-between">
            <h3 className="font-heading text-sm font-semibold text-navy">
              Convert {convertingApp.student_name} ({convertingApp.application_ref}) to Student Record
            </h3>
            <button type="button" onClick={() => setConvertingApp(null)}><X className="w-4 h-4" /></button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-medium mb-1">Assign Batch *</label>
              <select required value={convertBatchId} onChange={(e) => setConvertBatchId(e.target.value)} className="w-full px-3 py-2 rounded border border-surface-border bg-white">
                {data.batches.filter((b) => b.is_active && !b.archived_at).map((b) => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-medium mb-1">Monthly Fee (INR) *</label>
              <input type="number" min="0" required value={convertFeeRupees} onChange={(e) => setConvertFeeRupees(e.target.value)} className="w-full px-3 py-2 rounded border border-surface-border bg-white" />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setConvertingApp(null)} className="px-4 py-2 rounded border border-surface-border bg-white">Cancel</button>
            <button type="submit" disabled={saving} className="px-4 py-2 rounded bg-navy text-white font-medium inline-flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5" />
              <span>{saving ? "Converting..." : "Approve & Create Student"}</span>
            </button>
          </div>
        </form>
      )}

      {/* Applications Table */}
      <div className="bg-white border border-surface-border rounded-lg overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-surface-soft border-b border-surface-border text-ink-secondary uppercase">
            <tr>
              <th className="px-4 py-3 font-semibold">Reference</th>
              <th className="px-4 py-3 font-semibold">Student</th>
              <th className="px-4 py-3 font-semibold">Class &amp; School</th>
              <th className="px-4 py-3 font-semibold">Guardian</th>
              <th className="px-4 py-3 font-semibold">Submitted</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-border">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-ink-secondary">
                  No admission applications found.
                </td>
              </tr>
            ) : (
              filtered.map((a) => (
                <tr key={a.id} className="hover:bg-surface-soft/50">
                  <td className="px-4 py-3 font-mono text-navy">{a.application_ref}</td>
                  <td className="px-4 py-3 font-medium text-ink-primary">
                    {a.student_name}
                    {a.is_walk_in && <span className="ml-1.5 text-[10px] px-1.5 py-0.5 bg-surface-soft border rounded">Walk-in</span>}
                  </td>
                  <td className="px-4 py-3">
                    <div>{a.class_applying_for}</div>
                    <div className="text-ink-secondary">{a.current_school}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div>{a.guardian_name}</div>
                    <div className="text-ink-secondary">{a.guardian_phone}</div>
                  </td>
                  <td className="px-4 py-3 text-ink-secondary">{formatDateIST(a.created_at)}</td>
                  <td className="px-4 py-3">
                    <select
                      value={a.status}
                      disabled={Boolean(a.converted_student_id)}
                      onChange={(e) => handleStatusChange(a.id, e.target.value as AdmissionStatus)}
                      className="px-2 py-1 rounded border border-surface-border bg-white text-xs capitalize"
                    >
                      <option value="new">New</option>
                      <option value="under_review">Under Review</option>
                      <option value="approved">Approved</option>
                      <option value="rejected">Rejected</option>
                    </select>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {a.converted_student_id ? (
                      <span className="text-emerald-700 font-medium">Enrolled</span>
                    ) : a.status !== "rejected" ? (
                      <button
                        type="button"
                        onClick={() => setConvertingApp(a)}
                        className="inline-flex items-center gap-1 text-enlight-blue hover:text-navy font-medium"
                      >
                        <UserPlus className="w-3.5 h-3.5" />
                        <span>Convert to Student</span>
                      </button>
                    ) : (
                      <span className="text-ink-secondary">—</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
