"use client";

import { useState } from "react";
import { Archive, Plus, X } from "lucide-react";
import type { LocalDatabase } from "@/lib/local-db";
import { formatINR, formatTime12h, paiseFromRupees, rupeesFromPaise } from "@/lib/utils";

interface BatchesModuleProps {
  data: LocalDatabase;
  onRefresh: () => Promise<void>;
  onNotify: (type: "success" | "error", text: string) => void;
}

const ALL_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function BatchesModule({ data, onRefresh, onNotify }: BatchesModuleProps) {
  const [showCreate, setShowCreate] = useState(false);
  const [saving, setSaving] = useState(false);
  const [newSubject, setNewSubject] = useState({ name: "", code: "", description: "" });
  const [selectedStreamId, setSelectedStreamId] = useState(data.academic_streams?.[0]?.id ?? "");
  const [selectedSeniorProgId, setSelectedSeniorProgId] = useState(
    data.academic_programmes.find((p) => p.class_code === "XI")?.id ?? ""
  );
  const [form, setForm] = useState({
    name: "",
    programme_id: data.academic_programmes[0]?.id ?? "",
    start_time: "07:00",
    end_time: "09:00",
    class_days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    capacity: "30",
    teacher_name: "",
    monthly_fee_rupees: String(rupeesFromPaise(data.institution_settings.default_monthly_fee_paise)),
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/batches", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          programme_id: form.programme_id,
          start_time: form.start_time,
          end_time: form.end_time,
          class_days: form.class_days,
          capacity: form.capacity ? Number(form.capacity) : null,
          teacher_name: form.teacher_name || null,
          monthly_fee_paise: paiseFromRupees(Number(form.monthly_fee_rupees || 0)),
          is_active: true,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        onNotify("error", json.error || "Failed to create batch.");
        return;
      }
      onNotify("success", `Created batch "${json.batch.name}".`);
      setShowCreate(false);
      setForm({ ...form, name: "", teacher_name: "" });
      await onRefresh();
    } finally {
      setSaving(false);
    }
  };

  const handleArchive = async (batchId: string) => {
    if (!window.confirm("Archive this batch? Batches with active students cannot be archived.")) return;
    const res = await fetch("/api/admin/batches", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: batchId,
        is_active: false,
        archived_at: new Date().toISOString(),
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      onNotify("error", json.error || "Could not archive batch.");
      return;
    }
    onNotify("success", "Batch archived.");
    await onRefresh();
  };

  const handleToggleStream = async (streamId: string, is_active: boolean) => {
    const st = data.academic_streams.find((s) => s.id === streamId);
    if (!st) return;
    const res = await fetch("/api/admin/academics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "save_stream",
        ...st,
        is_active,
      }),
    });
    if (!res.ok) {
      onNotify("error", "Failed to update stream status.");
      return;
    }
    onNotify("success", `${st.name} stream ${is_active ? "enabled" : "disabled"}.`);
    await onRefresh();
  };

  const handleAddSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/academics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "create_subject", ...newSubject }),
    });
    const json = await res.json();
    if (!res.ok) {
      onNotify("error", json.error || "Failed to add subject.");
      return;
    }
    onNotify("success", `Added subject ${json.subject.name}.`);
    setNewSubject({ name: "", code: "", description: "" });
    await onRefresh();
  };

  const handleToggleStreamSubject = async (subjectId: string) => {
    if (!selectedStreamId || !selectedSeniorProgId) return;
    const currentIds = (data.stream_subjects ?? [])
      .filter(
        (m) => m.stream_id === selectedStreamId && m.programme_id === selectedSeniorProgId
      )
      .map((m) => m.subject_id);
    const nextIds = currentIds.includes(subjectId)
      ? currentIds.filter((id) => id !== subjectId)
      : [...currentIds, subjectId];

    const res = await fetch("/api/admin/academics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "update_stream_subjects",
        stream_id: selectedStreamId,
        programme_id: selectedSeniorProgId,
        subject_ids: nextIds,
      }),
    });
    if (!res.ok) {
      onNotify("error", "Failed to update stream subjects.");
      return;
    }
    onNotify("success", "Senior Secondary stream subjects updated.");
    await onRefresh();
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <p className="text-xs text-ink-secondary">
          Active batches are automatically reflected on the public Academic Directory and Admission Form.
        </p>
        <button
          type="button"
          onClick={() => setShowCreate(true)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-navy hover:bg-navy-700 text-white text-xs font-medium"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Create Batch</span>
        </button>
      </div>

      {showCreate && (
        <form onSubmit={handleCreate} className="bg-white border border-surface-border rounded-lg p-6 space-y-4 text-xs">
          <div className="flex items-center justify-between pb-3 border-b border-surface-border">
            <h2 className="font-heading text-base font-semibold text-navy">Create New Batch</h2>
            <button type="button" onClick={() => setShowCreate(false)}><X className="w-4 h-4" /></button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block font-medium mb-1">Batch Name *</label>
              <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g., Afternoon Batch Class VIII" className="w-full px-3 py-2 rounded border border-surface-border" />
            </div>
            <div>
              <label className="block font-medium mb-1">Class Programme *</label>
              <select value={form.programme_id} onChange={(e) => setForm({ ...form, programme_id: e.target.value })} className="w-full px-3 py-2 rounded border border-surface-border bg-white">
                {data.academic_programmes.map((p) => <option key={p.id} value={p.id}>{p.class_label}</option>)}
              </select>
            </div>
            <div>
              <label className="block font-medium mb-1">Monthly Fee (INR) *</label>
              <input type="number" min="0" required value={form.monthly_fee_rupees} onChange={(e) => setForm({ ...form, monthly_fee_rupees: e.target.value })} className="w-full px-3 py-2 rounded border border-surface-border" />
            </div>
            <div>
              <label className="block font-medium mb-1">Start Time *</label>
              <input type="time" required value={form.start_time} onChange={(e) => setForm({ ...form, start_time: e.target.value })} className="w-full px-3 py-2 rounded border border-surface-border" />
            </div>
            <div>
              <label className="block font-medium mb-1">End Time *</label>
              <input type="time" required value={form.end_time} onChange={(e) => setForm({ ...form, end_time: e.target.value })} className="w-full px-3 py-2 rounded border border-surface-border" />
            </div>
            <div>
              <label className="block font-medium mb-1">Capacity (Optional)</label>
              <input type="number" min="1" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} className="w-full px-3 py-2 rounded border border-surface-border" />
            </div>
          </div>
          <div>
            <label className="block font-medium mb-1.5">Class Days</label>
            <div className="flex flex-wrap gap-2">
              {ALL_DAYS.map((day) => {
                const checked = form.class_days.includes(day);
                return (
                  <label key={day} className={`px-2.5 py-1 rounded border cursor-pointer ${checked ? "bg-navy text-white border-navy" : "bg-white border-surface-border"}`}>
                    <input
                      type="checkbox"
                      className="hidden"
                      checked={checked}
                      onChange={() =>
                        setForm({
                          ...form,
                          class_days: checked
                            ? form.class_days.filter((d) => d !== day)
                            : [...form.class_days, day],
                        })
                      }
                    />
                    {day}
                  </label>
                );
              })}
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowCreate(false)} className="px-4 py-2 rounded border border-surface-border">Cancel</button>
            <button type="submit" disabled={saving} className="px-4 py-2 rounded bg-navy text-white font-medium">{saving ? "Creating..." : "Create Batch"}</button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {data.batches.map((b) => {
          const prog = data.academic_programmes.find((p) => p.id === b.programme_id);
          const enrolledCount = data.students.filter((s) => s.batch_id === b.id && s.status === "active").length;
          return (
            <div key={b.id} className="bg-white border border-surface-border rounded-lg p-5 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-heading text-base font-semibold text-navy">{b.name}</h3>
                    <p className="text-xs text-ink-secondary mt-0.5">
                      {prog?.class_label || "General"} • {formatTime12h(b.start_time)} – {formatTime12h(b.end_time)}
                    </p>
                  </div>
                  <span className={`text-[11px] px-2 py-0.5 rounded border ${b.is_active && !b.archived_at ? "bg-emerald-50 text-emerald-800 border-emerald-200" : "bg-slate-100 text-slate-600 border-slate-200"}`}>
                    {b.archived_at ? "Archived" : b.is_active ? "Active" : "Inactive"}
                  </span>
                </div>
                <div className="mt-3 text-xs text-ink-secondary space-y-1">
                  <p>Days: {b.class_days.join(", ")}</p>
                  <p>Monthly Fee: <strong className="text-navy">{formatINR(b.monthly_fee_paise)}</strong></p>
                  <p>Enrolled Students: <strong className="text-navy">{enrolledCount}</strong>{b.capacity ? ` / ${b.capacity}` : ""}</p>
                </div>
              </div>
              {!b.archived_at && (
                <div className="pt-3 border-t border-surface-border flex justify-end">
                  <button
                    type="button"
                    onClick={() => handleArchive(b.id)}
                    className="inline-flex items-center gap-1 text-xs text-ink-secondary hover:text-red-700"
                  >
                    <Archive className="w-3.5 h-3.5" />
                    <span>Archive</span>
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Senior Secondary Streams & Subjects Configuration (Classes XI & XII) */}
      <div className="bg-white border border-surface-border rounded-lg p-6 space-y-5 text-xs">
        <div className="border-b border-surface-border pb-3">
          <h2 className="font-heading text-base font-semibold text-navy">
            Senior Secondary Streams &amp; Subjects (Classes XI &amp; XII)
          </h2>
          <p className="text-ink-secondary mt-0.5">
            Only active streams and mapped subjects are displayed on the public website and admission forms.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {(data.academic_streams ?? []).map((st) => (
            <label
              key={st.id}
              className="p-3.5 rounded border border-surface-border bg-surface-soft flex items-start gap-2.5 cursor-pointer"
            >
              <input
                type="checkbox"
                checked={st.is_active}
                onChange={(e) => handleToggleStream(st.id, e.target.checked)}
                className="mt-0.5"
              />
              <div>
                <p className="font-semibold text-navy">{st.name}</p>
                <p className="text-[11px] text-ink-secondary">{st.description}</p>
              </div>
            </label>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
          <div className="space-y-3">
            <h3 className="font-heading font-semibold text-navy">
              Map Subjects to Stream &amp; Class
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <select
                value={selectedStreamId}
                onChange={(e) => setSelectedStreamId(e.target.value)}
                className="px-3 py-2 rounded border border-surface-border bg-white"
              >
                {(data.academic_streams ?? []).map((st) => (
                  <option key={st.id} value={st.id}>{st.name}</option>
                ))}
              </select>
              <select
                value={selectedSeniorProgId}
                onChange={(e) => setSelectedSeniorProgId(e.target.value)}
                className="px-3 py-2 rounded border border-surface-border bg-white"
              >
                {data.academic_programmes
                  .filter((p) => p.class_code === "XI" || p.class_code === "XII")
                  .map((p) => (
                    <option key={p.id} value={p.id}>{p.class_label}</option>
                  ))}
              </select>
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              {data.subjects.map((sub) => {
                const mapped = (data.stream_subjects ?? []).some(
                  (m) =>
                    m.stream_id === selectedStreamId &&
                    m.programme_id === selectedSeniorProgId &&
                    m.subject_id === sub.id
                );
                return (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => handleToggleStreamSubject(sub.id)}
                    className={`px-3 py-1.5 rounded border font-medium transition-colors ${
                      mapped
                        ? "bg-navy text-white border-navy"
                        : "bg-white text-ink-secondary border-surface-border hover:border-navy"
                    }`}
                  >
                    {sub.name} ({sub.code})
                  </button>
                );
              })}
            </div>
          </div>

          <form onSubmit={handleAddSubject} className="space-y-3 border-t lg:border-t-0 lg:border-l border-surface-border pt-4 lg:pt-0 lg:pl-6">
            <h3 className="font-heading font-semibold text-navy">
              Add New Subject (e.g., Physics, Accountancy)
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <input
                required
                placeholder="Subject Name"
                value={newSubject.name}
                onChange={(e) => setNewSubject({ ...newSubject, name: e.target.value })}
                className="px-3 py-2 rounded border border-surface-border"
              />
              <input
                required
                placeholder="Code (e.g., PHY)"
                value={newSubject.code}
                onChange={(e) => setNewSubject({ ...newSubject, code: e.target.value })}
                className="px-3 py-2 rounded border border-surface-border font-mono"
              />
            </div>
            <input
              placeholder="Short description (Optional)"
              value={newSubject.description}
              onChange={(e) => setNewSubject({ ...newSubject, description: e.target.value })}
              className="w-full px-3 py-2 rounded border border-surface-border"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded bg-navy text-white font-medium"
            >
              Add Subject
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
