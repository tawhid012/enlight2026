"use client";

import { useMemo, useState } from "react";
import { Download, Plus, Search, X } from "lucide-react";
import type { LocalDatabase } from "@/lib/local-db";
import type { Student } from "@/lib/types";
import { buildCsv, formatDateIST, formatINR, paiseFromRupees, rupeesFromPaise } from "@/lib/utils";

interface StudentsModuleProps {
  data: LocalDatabase;
  onRefresh: () => Promise<void>;
  onNotify: (type: "success" | "error", text: string) => void;
}

export function StudentsModule({ data, onRefresh, onNotify }: StudentsModuleProps) {
  const [search, setSearch] = useState("");
  const [classFilter, setClassFilter] = useState("all");
  const [batchFilter, setBatchFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("active");
  const [showAdd, setShowAdd] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    full_name: "",
    class_label: "Class VI",
    school_name: "",
    guardian_name: "",
    guardian_phone: "",
    guardian_email: "",
    batch_id: data.batches[0]?.id ?? "",
    monthly_fee_rupees: String(rupeesFromPaise(data.institution_settings.default_monthly_fee_paise)),
    fee_due_day: String(data.institution_settings.default_fee_due_day),
    notes: "",
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.students.filter((s) => {
      if (statusFilter !== "all" && s.status !== statusFilter) return false;
      if (classFilter !== "all" && s.class_label !== classFilter) return false;
      if (batchFilter !== "all" && s.batch_id !== batchFilter) return false;
      if (
        q &&
        !s.full_name.toLowerCase().includes(q) &&
        !s.student_code.toLowerCase().includes(q) &&
        !s.guardian_phone.includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [data.students, search, classFilter, batchFilter, statusFilter]);

  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const prog = data.academic_programmes.find((p) => p.class_label === form.class_label);
      const res = await fetch("/api/admin/students", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: form.full_name,
          programme_id: prog?.id ?? null,
          class_label: form.class_label,
          school_name: form.school_name,
          guardian_name: form.guardian_name,
          guardian_phone: form.guardian_phone,
          guardian_email: form.guardian_email || null,
          batch_id: form.batch_id || null,
          monthly_fee_paise: paiseFromRupees(Number(form.monthly_fee_rupees || 0)),
          fee_due_day: Number(form.fee_due_day || 10),
          status: "active",
          notes: form.notes || null,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        onNotify("error", json.error || "Failed to add student.");
        return;
      }
      onNotify("success", `Added student ${json.student.student_code}.`);
      setShowAdd(false);
      setForm({ ...form, full_name: "", school_name: "", guardian_name: "", guardian_phone: "", guardian_email: "", notes: "" });
      await onRefresh();
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateStudent = async (id: string, patch: Partial<Student>) => {
    const res = await fetch("/api/admin/students", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...patch }),
    });
    const json = await res.json();
    if (!res.ok) {
      onNotify("error", json.error || "Update failed.");
      return;
    }
    onNotify("success", "Student record updated.");
    setSelectedStudent(json.student);
    await onRefresh();
  };

  const exportCsv = () => {
    const csv = buildCsv(
      ["Student ID", "Full Name", "Class", "School", "Guardian", "Phone", "Batch", "Monthly Fee (INR)", "Status"],
      filtered.map((s) => [
        s.student_code,
        s.full_name,
        s.class_label,
        s.school_name,
        s.guardian_name,
        s.guardian_phone,
        data.batches.find((b) => b.id === s.batch_id)?.name || "Unassigned",
        rupeesFromPaise(s.monthly_fee_paise),
        s.status,
      ])
    );
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `enlight-students-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="bg-white border border-surface-border rounded-lg p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <div className="relative flex-1 min-w-[200px] max-w-xs">
            <Search className="w-4 h-4 text-ink-secondary absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search name, ID, or phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-md border border-surface-border text-xs focus:outline-none focus:ring-2 focus:ring-enlight-blue/30"
            />
          </div>
          <select
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value)}
            className="px-3 py-2 rounded-md border border-surface-border text-xs bg-white"
          >
            <option value="all">All Classes</option>
            {data.academic_programmes.map((p) => (
              <option key={p.id} value={p.class_label}>{p.class_label}</option>
            ))}
          </select>
          <select
            value={batchFilter}
            onChange={(e) => setBatchFilter(e.target.value)}
            className="px-3 py-2 rounded-md border border-surface-border text-xs bg-white"
          >
            <option value="all">All Batches</option>
            {data.batches.map((b) => (
              <option key={b.id} value={b.id}>{b.name}</option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-md border border-surface-border text-xs bg-white"
          >
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="archived">Archived</option>
            <option value="all">All Statuses</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={exportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-surface-border hover:bg-surface-soft text-xs font-medium text-navy"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={() => setShowAdd(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-navy hover:bg-navy-700 text-white text-xs font-medium"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Student</span>
          </button>
        </div>
      </div>

      {/* Add Student Form */}
      {showAdd && (
        <form
          onSubmit={handleAddStudent}
          className="bg-white border border-surface-border rounded-lg p-6 space-y-4"
        >
          <div className="flex items-center justify-between pb-3 border-b border-surface-border">
            <h2 className="font-heading text-base font-semibold text-navy">Add New Student</h2>
            <button type="button" onClick={() => setShowAdd(false)} className="text-ink-secondary hover:text-navy">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block font-medium mb-1">Full Name *</label>
              <input required value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} className="w-full px-3 py-2 rounded border border-surface-border" />
            </div>
            <div>
              <label className="block font-medium mb-1">Class *</label>
              <select value={form.class_label} onChange={(e) => setForm({ ...form, class_label: e.target.value })} className="w-full px-3 py-2 rounded border border-surface-border bg-white">
                {data.academic_programmes.map((p) => <option key={p.id} value={p.class_label}>{p.class_label}</option>)}
              </select>
            </div>
            <div>
              <label className="block font-medium mb-1">School Name</label>
              <input value={form.school_name} onChange={(e) => setForm({ ...form, school_name: e.target.value })} className="w-full px-3 py-2 rounded border border-surface-border" />
            </div>
            <div>
              <label className="block font-medium mb-1">Guardian Name *</label>
              <input required value={form.guardian_name} onChange={(e) => setForm({ ...form, guardian_name: e.target.value })} className="w-full px-3 py-2 rounded border border-surface-border" />
            </div>
            <div>
              <label className="block font-medium mb-1">Guardian Phone *</label>
              <input required value={form.guardian_phone} onChange={(e) => setForm({ ...form, guardian_phone: e.target.value })} placeholder="10-digit mobile" className="w-full px-3 py-2 rounded border border-surface-border" />
            </div>
            <div>
              <label className="block font-medium mb-1">Assigned Batch</label>
              <select value={form.batch_id} onChange={(e) => setForm({ ...form, batch_id: e.target.value })} className="w-full px-3 py-2 rounded border border-surface-border bg-white">
                <option value="">Unassigned</option>
                {data.batches.filter((b) => b.is_active && !b.archived_at).map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block font-medium mb-1">Monthly Fee (INR) *</label>
              <input type="number" min="0" required value={form.monthly_fee_rupees} onChange={(e) => setForm({ ...form, monthly_fee_rupees: e.target.value })} className="w-full px-3 py-2 rounded border border-surface-border" />
            </div>
            <div>
              <label className="block font-medium mb-1">Due Day of Month (1–28)</label>
              <input type="number" min="1" max="28" required value={form.fee_due_day} onChange={(e) => setForm({ ...form, fee_due_day: e.target.value })} className="w-full px-3 py-2 rounded border border-surface-border" />
            </div>
            <div>
              <label className="block font-medium mb-1">Guardian Email</label>
              <input type="email" value={form.guardian_email} onChange={(e) => setForm({ ...form, guardian_email: e.target.value })} className="w-full px-3 py-2 rounded border border-surface-border" />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowAdd(false)} className="px-4 py-2 rounded border border-surface-border text-xs">Cancel</button>
            <button type="submit" disabled={saving} className="px-4 py-2 rounded bg-navy text-white text-xs font-medium">{saving ? "Saving..." : "Save Student"}</button>
          </div>
        </form>
      )}

      {/* Student Table */}
      <div className="bg-white border border-surface-border rounded-lg overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-surface-soft border-b border-surface-border text-ink-secondary uppercase">
            <tr>
              <th className="px-4 py-3 font-semibold">Student ID</th>
              <th className="px-4 py-3 font-semibold">Name</th>
              <th className="px-4 py-3 font-semibold">Class</th>
              <th className="px-4 py-3 font-semibold">Batch</th>
              <th className="px-4 py-3 font-semibold">Guardian</th>
              <th className="px-4 py-3 font-semibold">Monthly Fee</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-border">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-8 text-center text-ink-secondary">
                  No students match the current filter.
                </td>
              </tr>
            ) : (
              filtered.map((s) => (
                <tr key={s.id} className="hover:bg-surface-soft/50">
                  <td className="px-4 py-3 font-mono text-navy font-medium">{s.student_code}</td>
                  <td className="px-4 py-3 font-medium text-ink-primary">{s.full_name}</td>
                  <td className="px-4 py-3">{s.class_label}</td>
                  <td className="px-4 py-3 text-ink-secondary">
                    {data.batches.find((b) => b.id === s.batch_id)?.name || "Unassigned"}
                  </td>
                  <td className="px-4 py-3">
                    <div>{s.guardian_name}</div>
                    <div className="text-ink-secondary">{s.guardian_phone}</div>
                  </td>
                  <td className="px-4 py-3 font-medium">{formatINR(s.monthly_fee_paise)}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded capitalize border ${
                      s.status === "active"
                        ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                        : "bg-slate-100 text-slate-700 border-slate-200"
                    }`}>
                      {s.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => setSelectedStudent(s)}
                      className="text-enlight-blue hover:text-navy font-medium"
                    >
                      View / Manage
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Consolidated Student Detail Drawer */}
      {selectedStudent && (
        <div className="bg-white border border-surface-border rounded-lg p-6 space-y-5">
          <div className="flex items-start justify-between border-b border-surface-border pb-4">
            <div>
              <span className="font-mono text-xs text-enlight-blue">{selectedStudent.student_code}</span>
              <h3 className="font-heading text-lg font-semibold text-navy">{selectedStudent.full_name}</h3>
              <p className="text-xs text-ink-secondary">
                {selectedStudent.class_label} • Admitted {formatDateIST(selectedStudent.admission_date)}
              </p>
            </div>
            <button type="button" onClick={() => setSelectedStudent(null)} className="text-ink-secondary hover:text-navy">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block font-medium text-ink-secondary mb-1">Batch Transfer</label>
              <select
                value={selectedStudent.batch_id || ""}
                onChange={(e) => handleUpdateStudent(selectedStudent.id, { batch_id: e.target.value || null })}
                className="w-full px-3 py-2 rounded border border-surface-border bg-white"
              >
                <option value="">Unassigned</option>
                {data.batches.filter((b) => b.is_active && !b.archived_at).map((b) => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-medium text-ink-secondary mb-1">Status</label>
              <select
                value={selectedStudent.status}
                onChange={(e) =>
                  handleUpdateStudent(selectedStudent.id, {
                    status: e.target.value as Student["status"],
                  })
                }
                className="w-full px-3 py-2 rounded border border-surface-border bg-white"
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="archived">Archived</option>
              </select>
            </div>
            <div>
              <label className="block font-medium text-ink-secondary mb-1">Outstanding Balance</label>
              <p className="text-base font-semibold text-navy py-1">
                {formatINR(
                  data.monthly_fees
                    .filter((f) => f.student_id === selectedStudent.id)
                    .reduce((sum, f) => sum + f.outstanding_paise, 0)
                )}
              </p>
            </div>
          </div>

          <div>
            <h4 className="font-heading text-xs font-semibold uppercase text-ink-secondary mb-2">
              Payment History
            </h4>
            {data.payments.filter((p) => p.student_id === selectedStudent.id).length === 0 ? (
              <p className="text-xs text-ink-secondary">No payments recorded for this student yet.</p>
            ) : (
              <div className="divide-y divide-surface-border border border-surface-border rounded text-xs">
                {data.payments
                  .filter((p) => p.student_id === selectedStudent.id)
                  .map((p) => (
                    <div key={p.id} className="px-3 py-2 flex items-center justify-between">
                      <span>
                        <strong className="font-mono">{p.receipt_number}</strong> • {formatDateIST(p.payment_date)} ({p.payment_method.toUpperCase()})
                      </span>
                      <span className="font-semibold text-emerald-700">{formatINR(p.amount_paise)}</span>
                    </div>
                  ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
