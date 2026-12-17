"use client";

import { useMemo, useState } from "react";
import { Check, Download, ExternalLink, Eye, FileText, Plus, Search, Upload, X } from "lucide-react";
import type { LocalDatabase } from "@/lib/local-db";
import type { ScholarshipExam, ScholarshipPaymentStatus } from "@/lib/types";
import { buildCsv, formatDateIST, paiseFromRupees, rupeesFromPaise } from "@/lib/utils";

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
    registration_fee_rupees: "50",
    upi_id: "8011422499-3@ybl",
    upi_recipient_name: "Enlight Coaching Centre",
    upi_payment_note: "Scholarship Registration",
    upi_recipient_confirmed: false,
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
          registration_fee_paise: paiseFromRupees(Number(examForm.registration_fee_rupees || 0)),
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

  const handleVerifyPayment = async (
    id: string,
    decision: ScholarshipPaymentStatus
  ) => {
    const res = await fetch("/api/admin/scholarships", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "verify_payment", id, decision }),
    });
    const json = await res.json();
    if (!res.ok) {
      onNotify("error", json.error || "Failed to update payment verification.");
      return;
    }
    onNotify(
      "success",
      decision === "verified"
        ? `Payment verified! Admit Card ${json.application.admit_card_number} generated.`
        : "Payment rejected."
    );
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
                <div>
                  <label className="block font-medium mb-1">Registration Fee (INR)</label>
                  <input type="number" min="0" value={examForm.registration_fee_rupees} onChange={(e) => setExamForm({ ...examForm, registration_fee_rupees: e.target.value })} className="w-full px-3 py-2 rounded border border-surface-border" />
                </div>
                <div>
                  <label className="block font-medium mb-1">UPI ID</label>
                  <input value={examForm.upi_id} onChange={(e) => setExamForm({ ...examForm, upi_id: e.target.value })} className="w-full px-3 py-2 rounded border border-surface-border font-mono" />
                </div>
                <div>
                  <label className="block font-medium mb-1">UPI Recipient Name</label>
                  <input value={examForm.upi_recipient_name} onChange={(e) => setExamForm({ ...examForm, upi_recipient_name: e.target.value })} className="w-full px-3 py-2 rounded border border-surface-border" />
                </div>
                <div>
                  <label className="block font-medium mb-1">UPI Payment Note</label>
                  <input value={examForm.upi_payment_note} onChange={(e) => setExamForm({ ...examForm, upi_payment_note: e.target.value })} className="w-full px-3 py-2 rounded border border-surface-border" />
                </div>
                <div className="sm:col-span-2">
                  <label className="flex items-center gap-2">
                    <input type="checkbox" checked={examForm.upi_recipient_confirmed} onChange={(e) => setExamForm({ ...examForm, upi_recipient_confirmed: e.target.checked })} />
                    <span>I confirm the registered UPI recipient name above matches the actual bank/UPI account.</span>
                  </label>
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
                    Eligible: {ex.eligible_classes} • Fee: ₹{rupeesFromPaise(ex.registration_fee_paise)} • UPI: <span className="font-mono">{ex.upi_id}</span> • Deadline: {ex.registration_deadline ? formatDateIST(ex.registration_deadline) : "Not set"}
                  </p>
                  {!ex.upi_recipient_confirmed && ex.registration_fee_paise > 0 && (
                    <p className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded px-2.5 py-1 mt-2 inline-block">
                      Confirm registered UPI recipient name before live payment collection.
                    </p>
                  )}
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
                  <th className="px-4 py-3 font-semibold">Guardian &amp; WhatsApp</th>
                  <th className="px-4 py-3 font-semibold">UPI Payment Proof</th>
                  <th className="px-4 py-3 font-semibold">Verification &amp; Admit Card</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-border">
                {filteredApps.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-ink-secondary">
                      No scholarship applications yet.
                    </td>
                  </tr>
                ) : (
                  filteredApps.map((a) => {
                    const waDigits = (a.whatsapp_number || a.guardian_phone).replace(/\D/g, "").slice(-10);
                    const waText = encodeURIComponent(
                      `Hello ${a.guardian_name}, your scholarship registration (${a.application_code}) for ${a.student_name} is verified! Admit Card No: ${a.admit_card_number}. Please find the PDF admit card attached. - Enlight Coaching Centre`
                    );
                    return (
                      <tr key={a.id}>
                        <td className="px-4 py-3 font-mono text-navy">{a.application_code}</td>
                        <td className="px-4 py-3 font-medium">{a.student_name}</td>
                        <td className="px-4 py-3">{a.applying_class} • {a.current_school}</td>
                        <td className="px-4 py-3">
                          <div>{a.guardian_name}</div>
                          <div className="text-ink-secondary">WA: {a.whatsapp_number || a.guardian_phone}</div>
                        </td>
                        <td className="px-4 py-3 space-y-1">
                          <div className="font-mono text-[11px] text-navy">Ref: {a.upi_transaction_ref || "—"}</div>
                          {a.payment_screenshot_url && (
                            <a
                              href={a.payment_screenshot_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-enlight-blue hover:underline font-medium"
                            >
                              <ExternalLink className="w-3 h-3" />
                              <span>View Screenshot</span>
                            </a>
                          )}
                        </td>
                        <td className="px-4 py-3 space-y-2">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className={`px-2 py-0.5 rounded text-[11px] font-medium capitalize border ${
                                a.payment_status === "verified"
                                  ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                                  : a.payment_status === "rejected"
                                  ? "bg-red-50 text-red-800 border-red-200"
                                  : "bg-amber-50 text-amber-800 border-amber-200"
                              }`}
                            >
                              {a.payment_status.replace("_", " ")}
                            </span>
                            {a.payment_status !== "verified" && (
                              <button
                                type="button"
                                onClick={() => handleVerifyPayment(a.id, "verified")}
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-navy text-white text-[11px] font-medium"
                              >
                                <Check className="w-3 h-3" />
                                <span>Approve &amp; Issue Admit Card</span>
                              </button>
                            )}
                            {a.payment_status === "pending_verification" && (
                              <button
                                type="button"
                                onClick={() => handleVerifyPayment(a.id, "rejected")}
                                className="px-2 py-0.5 rounded border border-red-200 text-red-700 text-[11px]"
                              >
                                Reject
                              </button>
                            )}
                          </div>
                          {a.admit_card_number && (
                            <div className="flex flex-wrap items-center gap-3 text-[11px]">
                              <span className="font-mono text-navy font-semibold">{a.admit_card_number}</span>
                              <a
                                href={`/api/admin/scholarships/admit-card/${a.id}`}
                                className="inline-flex items-center gap-1 text-enlight-blue hover:underline font-medium"
                              >
                                <FileText className="w-3 h-3" />
                                <span>Download Admit Card</span>
                              </a>
                              <a
                                href={`https://wa.me/91${waDigits}?text=${waText}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-emerald-700 hover:underline font-medium"
                              >
                                <ExternalLink className="w-3 h-3" />
                                <span>Share on WhatsApp</span>
                              </a>
                            </div>
                          )}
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
            <div className="sm:col-span-2 space-y-3">
              <label className="block font-medium">Promotional Poster Image</label>
              {popup.poster_url ? (
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-3 rounded border border-surface-border bg-surface-soft">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={popup.poster_url}
                    alt="Current Scholarship Poster"
                    className="w-24 h-28 object-contain rounded border border-surface-border bg-white shrink-0"
                  />
                  <div className="space-y-2 flex-1 min-w-0">
                    <p className="text-[11px] text-ink-secondary truncate">
                      Current image: <span className="font-mono text-navy">{popup.poster_url}</span>
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-surface-border bg-white hover:bg-slate-100 cursor-pointer font-medium text-navy">
                        <Upload className="w-3.5 h-3.5" />
                        <span>Replace Poster</span>
                        <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handlePosterUpload} className="hidden" />
                      </label>
                      <button
                        type="button"
                        onClick={() => setPopup({ ...popup, poster_url: "" })}
                        className="px-3 py-1.5 rounded border border-red-200 bg-white text-red-700 hover:bg-red-50 font-medium"
                      >
                        Remove Image
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-4 rounded border border-dashed border-surface-border bg-surface-soft flex items-center justify-between gap-3">
                  <span className="text-ink-secondary">No poster image set (text-only campaign).</span>
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-surface-border bg-white hover:bg-slate-100 cursor-pointer font-medium text-navy">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload Poster</span>
                    <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handlePosterUpload} className="hidden" />
                  </label>
                </div>
              )}
              <input
                value={popup.poster_url}
                onChange={(e) => setPopup({ ...popup, poster_url: e.target.value })}
                placeholder="Or paste image URL (leave blank for no poster)"
                className="w-full px-3 py-2 rounded border border-surface-border font-mono text-[11px]"
              />
            </div>
            <div>
              <label className="block font-medium mb-1">Display Start Date (Optional)</label>
              <input
                type="datetime-local"
                value={popup.start_at ? popup.start_at.slice(0, 16) : ""}
                onChange={(e) => setPopup({ ...popup, start_at: e.target.value ? new Date(e.target.value).toISOString() : null })}
                className="w-full px-3 py-2 rounded border border-surface-border"
              />
            </div>
            <div>
              <label className="block font-medium mb-1">Display End Date (Optional)</label>
              <input
                type="datetime-local"
                value={popup.end_at ? popup.end_at.slice(0, 16) : ""}
                onChange={(e) => setPopup({ ...popup, end_at: e.target.value ? new Date(e.target.value).toISOString() : null })}
                className="w-full px-3 py-2 rounded border border-surface-border"
              />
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
