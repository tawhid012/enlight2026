"use client";

import { useMemo, useState } from "react";
import { Download, Eye, Plus, Search, Upload, X } from "lucide-react";
import type { LocalDatabase } from "@/lib/local-db";
import type { ScholarshipApplicationStatus, ScholarshipExam } from "@/lib/types";
import { buildCsv, formatDateIST } from "@/lib/utils";

interface ScholarshipModuleProps {
  data: LocalDatabase;
  onRefresh: () => Promise<void>;
  onNotify: (type: "success" | "error", text: string) => void;
}

type SchTab = "exams" | "applications" | "popup";

export function ScholarshipModule({ data, onRefresh, onNotify }: ScholarshipModuleProps) {
  const [tab, setTab] = useState<SchTab>("exams");
  const [showCreateExam, setShowCreateExam] = useState(false);
  const [search, setSearch] = useState("");
  const [saving, setSaving] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  const [examForm, setExamForm] = useState({
    title: "",
    slug: "",
    short_description: "",
    eligible_classes: "Classes VI – X",
    registration_deadline: "",
    exam_datetime: "",
    venue: "Enlight Coaching Centre, Bhatirkupa Part One, Hailakandi",
    benefits: "",
    instructions: "",
    status: "draft" as ScholarshipExam["status"],
  });

  const [popup, setPopup] = useState({ ...data.scholarship_popup_settings });

  const filteredApps = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.scholarship_applications.filter(
      (a) =>
        !q ||
        a.student_name.toLowerCase().includes(q) ||
        a.application_code.toLowerCase().includes(q) ||
        a.guardian_phone.includes(q)
    );
  }, [data.scholarship_applications, search]);

  const handleCreateExam = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/scholarships", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...examForm,
          registration_deadline: examForm.registration_deadline || null,
          exam_datetime: examForm.exam_datetime || null,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        onNotify("error", json.error || "Failed to save examination.");
        return;
      }
      onNotify("success", `Saved examination "${json.exam.title}".`);
      setShowCreateExam(false);
      await onRefresh();
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateExamStatus = async (exam: ScholarshipExam, status: ScholarshipExam["status"]) => {
    const res = await fetch("/api/admin/scholarships", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...exam, status }),
    });
    if (!res.ok) {
      onNotify("error", "Failed to update examination status.");
      return;
    }
    onNotify("success", "Examination status updated.");
    await onRefresh();
  };

  const handleAppStatus = async (id: string, status: ScholarshipApplicationStatus) => {
    const res = await fetch("/api/admin/scholarships", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "application_status", id, status }),
    });
    if (!res.ok) {
      onNotify("error", "Failed to update application.");
      return;
    }
    onNotify("success", "Scholarship application updated.");
    await onRefresh();
  };

  const handlePosterUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const json = await res.json();
    if (!res.ok) {
      onNotify("error", json.error || "Upload failed.");
      return;
    }
    setPopup({ ...popup, poster_url: json.url });
    onNotify("success", "Poster uploaded. Click Save Popup Settings to publish.");
  };

  const handleSavePopup = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/scholarships", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "popup_settings",
          settings: {
            is_enabled: popup.is_enabled,
            exam_id: popup.exam_id || null,
            poster_url: popup.poster_url,
            title: popup.title,
            description: popup.description,
            cta_label: popup.cta_label,
            start_at: popup.start_at || null,
            end_at: popup.end_at || null,
            delay_seconds: Number(popup.delay_seconds),
          },
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        onNotify("error", json.error || "Failed to save popup settings.");
        return;
      }
      onNotify("success", "Popup settings saved and published.");
      await onRefresh();
    } finally {
      setSaving(false);
    }
  };

  const exportAppsCsv = () => {
    const csv = buildCsv(
      ["Code", "Student", "Current Class", "Applying Class", "School", "Guardian", "Phone", "Status"],
      filteredApps.map((a) => [
        a.application_code,
        a.student_name,
        a.current_class,
        a.applying_class,
        a.current_school,
        a.guardian_name,
        a.guardian_phone,
        a.status,
      ])
    );
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `enlight-scholarship-applications-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-surface-border pb-3">
        <div className="flex gap-2">
          {(
            [
              ["exams", "Examinations"],
              ["applications", "Applications"],
              ["popup", "Popup Settings"],
            ] as Array<[SchTab, string]>
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`px-3.5 py-2 rounded-md text-xs font-medium ${
                tab === key
                  ? "bg-navy text-white"
                  : "bg-white border border-surface-border text-ink-secondary hover:text-navy"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {tab === "exams" && (
          <button
            type="button"
            onClick={() => setShowCreateExam(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-navy text-white text-xs font-medium"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create Examination</span>
          </button>
        )}
      </div>

      {/* Tab 1: Examinations */}
      {tab === "exams" && (
        <div className="space-y-4">
          {showCreateExam && (
            <form onSubmit={handleCreateExam} className="bg-white border border-surface-border rounded-lg p-6 space-y-4 text-xs">
              <div className="flex items-center justify-between pb-2 border-b border-surface-border">
                <h3 className="font-heading text-sm font-semibold text-navy">New Scholarship Examination</h3>
                <button type="button" onClick={() => setShowCreateExam(false)}><X className="w-4 h-4" /></button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-medium mb-1">Examination Name *</label>
                  <input required value={examForm.title} onChange={(e) => setExamForm({ ...examForm, title: e.target.value, slug: e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") })} className="w-full px-3 py-2 rounded border border-surface-border" />
                </div>
                <div>
                  <label className="block font-medium mb-1">URL Slug *</label>
                  <input required value={examForm.slug} onChange={(e) => setExamForm({ ...examForm, slug: e.target.value })} className="w-full px-3 py-2 rounded border border-surface-border font-mono" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-medium mb-1">Short Description *</label>
                  <textarea required rows={2} value={examForm.short_description} onChange={(e) => setExamForm({ ...examForm, short_description: e.target.value })} className="w-full px-3 py-2 rounded border border-surface-border" />
                </div>
                <div>
                  <label className="block font-medium mb-1">Eligible Classes *</label>
                  <input required value={examForm.eligible_classes} onChange={(e) => setExamForm({ ...examForm, eligible_classes: e.target.value })} className="w-full px-3 py-2 rounded border border-surface-border" />
                </div>
                <div>
                  <label className="block font-medium mb-1">Status *</label>
                  <select value={examForm.status} onChange={(e) => setExamForm({ ...examForm, status: e.target.value as ScholarshipExam["status"] })} className="w-full px-3 py-2 rounded border border-surface-border bg-white">
                    <option value="draft">Draft</option>
                    <option value="registration_open">Registration Open</option>
                    <option value="registration_closed">Registration Closed</option>
                    <option value="completed">Completed</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
                <div>
                  <label className="block font-medium mb-1">Registration Deadline</label>
                  <input type="datetime-local" value={examForm.registration_deadline} onChange={(e) => setExamForm({ ...examForm, registration_deadline: e.target.value })} className="w-full px-3 py-2 rounded border border-surface-border" />
                </div>
                <div>
                  <label className="block font-medium mb-1">Venue</label>
                  <input value={examForm.venue} onChange={(e) => setExamForm({ ...examForm, venue: e.target.value })} className="w-full px-3 py-2 rounded border border-surface-border" />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setShowCreateExam(false)} className="px-4 py-2 rounded border border-surface-border">Cancel</button>
                <button type="submit" disabled={saving} className="px-4 py-2 rounded bg-navy text-white font-medium">{saving ? "Saving..." : "Save Examination"}</button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 gap-4">
            {data.scholarship_exams.map((ex) => (
              <div key={ex.id} className="bg-white border border-surface-border rounded-lg p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="font-heading text-base font-semibold text-navy">{ex.title}</h3>
                  <p className="text-xs text-ink-secondary mt-1">{ex.short_description}</p>
                  <p className="text-xs text-ink-secondary mt-2">
                    Eligible: {ex.eligible_classes} • Deadline: {ex.registration_deadline ? formatDateIST(ex.registration_deadline) : "Not set"}
                  </p>
                </div>
                <select
                  value={ex.status}
                  onChange={(e) => handleUpdateExamStatus(ex, e.target.value as ScholarshipExam["status"])}
                  className="px-3 py-2 rounded border border-surface-border bg-white text-xs font-medium"
                >
                  <option value="draft">Draft</option>
                  <option value="registration_open">Registration Open</option>
                  <option value="registration_closed">Registration Closed</option>
                  <option value="completed">Completed</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 2: Applications */}
      {tab === "applications" && (
        <div className="space-y-4">
          <div className="bg-white border border-surface-border rounded-lg p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="relative flex-1 min-w-[200px] max-w-xs">
              <Search className="w-4 h-4 text-ink-secondary absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search student, code, or phone..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 rounded-md border border-surface-border text-xs"
              />
            </div>
            <button
              type="button"
              onClick={exportAppsCsv}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-surface-border text-xs font-medium text-navy"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
          </div>

          <div className="bg-white border border-surface-border rounded-lg overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-surface-soft border-b border-surface-border text-ink-secondary uppercase">
                <tr>
                  <th className="px-4 py-3 font-semibold">Code</th>
                  <th className="px-4 py-3 font-semibold">Student</th>
                  <th className="px-4 py-3 font-semibold">Class &amp; School</th>
                  <th className="px-4 py-3 font-semibold">Guardian</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-border">
                {filteredApps.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-ink-secondary">
                      No scholarship applications yet.
                    </td>
                  </tr>
                ) : (
                  filteredApps.map((a) => (
                    <tr key={a.id}>
                      <td className="px-4 py-3 font-mono text-navy">{a.application_code}</td>
                      <td className="px-4 py-3 font-medium">{a.student_name}</td>
                      <td className="px-4 py-3">{a.applying_class} • {a.current_school}</td>
                      <td className="px-4 py-3">{a.guardian_name} ({a.guardian_phone})</td>
                      <td className="px-4 py-3">
                        <select
                          value={a.status}
                          onChange={(e) => handleAppStatus(a.id, e.target.value as ScholarshipApplicationStatus)}
                          className="px-2 py-1 rounded border border-surface-border bg-white text-xs capitalize"
                        >
                          <option value="submitted">Submitted</option>
                          <option value="verified">Verified</option>
                          <option value="rejected">Rejected</option>
                        </select>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Popup Settings */}
      {tab === "popup" && (
        <form onSubmit={handleSavePopup} className="bg-white border border-surface-border rounded-lg p-6 space-y-5 text-xs">
          <div className="flex items-center justify-between pb-3 border-b border-surface-border">
            <div>
              <h3 className="font-heading text-base font-semibold text-navy">Scholarship Popup Configuration</h3>
              <p className="text-ink-secondary">Controls the promotional dialog shown on the public homepage.</p>
            </div>
            <button
              type="button"
              onClick={() => setShowPreview(!showPreview)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-surface-border text-navy font-medium"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>{showPreview ? "Hide Preview" : "Preview"}</span>
            </button>
          </div>

          <label className="flex items-center gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={popup.is_enabled}
              onChange={(e) => setPopup({ ...popup, is_enabled: e.target.checked })}
              className="h-4 w-4 rounded border-surface-border text-navy"
            />
            <span className="font-medium text-navy">Enable scholarship popup on homepage (when associated exam is open)</span>
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-medium mb-1">Associated Examination</label>
              <select value={popup.exam_id || ""} onChange={(e) => setPopup({ ...popup, exam_id: e.target.value || null })} className="w-full px-3 py-2 rounded border border-surface-border bg-white">
                <option value="">Auto-select open examination</option>
                {data.scholarship_exams.map((ex) => (
                  <option key={ex.id} value={ex.id}>{ex.title}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-medium mb-1">Appearance Delay (seconds)</label>
              <input type="number" min="0" max="30" value={popup.delay_seconds} onChange={(e) => setPopup({ ...popup, delay_seconds: Number(e.target.value) })} className="w-full px-3 py-2 rounded border border-surface-border" />
            </div>
            <div>
              <label className="block font-medium mb-1">Popup Title</label>
              <input required value={popup.title} onChange={(e) => setPopup({ ...popup, title: e.target.value })} className="w-full px-3 py-2 rounded border border-surface-border" />
            </div>
            <div>
              <label className="block font-medium mb-1">Button Label</label>
              <input required value={popup.cta_label} onChange={(e) => setPopup({ ...popup, cta_label: e.target.value })} className="w-full px-3 py-2 rounded border border-surface-border" />
            </div>
            <div className="sm:col-span-2">
              <label className="block font-medium mb-1">Description</label>
              <textarea required rows={2} value={popup.description} onChange={(e) => setPopup({ ...popup, description: e.target.value })} className="w-full px-3 py-2 rounded border border-surface-border" />
            </div>
            <div className="sm:col-span-2">
              <label className="block font-medium mb-1">Promotional Poster Image</label>
              <div className="flex flex-wrap items-center gap-3">
                <input value={popup.poster_url} onChange={(e) => setPopup({ ...popup, poster_url: e.target.value })} className="flex-1 min-w-[200px] px-3 py-2 rounded border border-surface-border" />
                <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded border border-surface-border bg-surface-soft hover:bg-slate-200 cursor-pointer font-medium">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload Poster</span>
                  <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handlePosterUpload} className="hidden" />
                </label>
              </div>
            </div>
          </div>

          {showPreview && (
            <div className="p-4 border border-surface-border rounded-lg bg-surface-soft flex justify-center">
              <div className="w-full max-w-sm bg-white border border-surface-border rounded-lg overflow-hidden shadow">
                {popup.poster_url && (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img src={popup.poster_url} alt={popup.title} className="w-full max-h-48 object-contain bg-surface-soft" />
                )}
                <div className="p-4">
                  <h4 className="font-heading font-semibold text-navy text-base">{popup.title}</h4>
                  <p className="text-ink-secondary mt-1">{popup.description}</p>
                  <div className="mt-3 py-2 px-3 rounded bg-navy text-white text-center font-medium">
                    {popup.cta_label}
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="flex justify-end">
            <button type="submit" disabled={saving} className="px-5 py-2.5 rounded bg-navy text-white font-medium">
              {saving ? "Saving..." : "Save Popup Settings"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
