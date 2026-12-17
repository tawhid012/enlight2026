"use client";

import { useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import type { ScholarshipExam } from "@/lib/types";

interface ScholarshipFormProps {
  openExams: ScholarshipExam[];
}

const CLASSES = ["Class VI", "Class VII", "Class VIII", "Class IX", "Class X"] as const;

export function ScholarshipForm({ openExams }: ScholarshipFormProps) {
  const [form, setForm] = useState({
    exam_id: openExams[0]?.id ?? "",
    student_name: "",
    current_class: "Class VI",
    applying_class: "Class VI" as (typeof CLASSES)[number],
    current_school: "",
    guardian_name: "",
    guardian_phone: "",
    guardian_email: "",
    address: "",
    guardian_consent: false,
    website_hp: "",
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [applicationCode, setApplicationCode] = useState<string | null>(null);

  if (openExams.length === 0) {
    return (
      <div className="p-8 border border-surface-border rounded-lg bg-surface-soft text-center">
        <h3 className="font-heading text-lg font-semibold text-navy mb-2">
          Scholarship Registration Closed
        </h3>
        <p className="text-sm text-ink-secondary">
          There is no scholarship examination currently accepting registrations. Please check back later or view announcements for upcoming dates.
        </p>
      </div>
    );
  }

  if (applicationCode) {
    return (
      <div
        className="p-8 border border-emerald-200 bg-emerald-50/50 rounded-lg"
        data-testid="scholarship-confirmation"
      >
        <div className="flex items-start gap-3">
          <CheckCircle2 className="w-6 h-6 text-emerald-700 shrink-0 mt-0.5" />
          <div>
            <h3 className="font-heading text-xl font-semibold text-navy">
              Scholarship Registration Confirmed
            </h3>
            <p className="text-sm text-ink-secondary mt-2">
              Registration for <strong className="text-ink-primary">{form.student_name}</strong> has been recorded.
            </p>
            <div className="mt-4 inline-block px-4 py-2.5 bg-white border border-emerald-200 rounded-md">
              <span className="block text-[11px] uppercase tracking-wider text-ink-secondary">
                Registration Code
              </span>
              <span className="font-mono text-base font-semibold text-navy">
                {applicationCode}
              </span>
            </div>
            <p className="text-xs text-ink-secondary mt-4">
              Please retain this code for verification on the day of the examination.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/public/scholarships", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to submit registration.");
        return;
      }
      setApplicationCode(data.application_code);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      <input
        type="text"
        name="website_hp"
        value={form.website_hp}
        onChange={(e) => setForm({ ...form, website_hp: e.target.value })}
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden="true"
      />

      {error && (
        <div
          role="alert"
          className="p-3.5 rounded-md border border-red-200 bg-red-50 text-sm text-red-800"
        >
          {error}
        </div>
      )}

      <div>
        <label htmlFor="exam_id" className="block text-sm font-medium text-ink-primary mb-1.5">
          Scholarship Examination <span className="text-red-600">*</span>
        </label>
        <select
          id="exam_id"
          value={form.exam_id}
          onChange={(e) => setForm({ ...form, exam_id: e.target.value })}
          className="w-full px-3.5 py-2.5 rounded-md border border-surface-border text-sm bg-white focus:outline-none focus:ring-2 focus:ring-enlight-blue/30 focus:border-enlight-blue"
        >
          {openExams.map((ex) => (
            <option key={ex.id} value={ex.id}>
              {ex.title} ({ex.eligible_classes})
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label htmlFor="sch_student_name" className="block text-sm font-medium text-ink-primary mb-1.5">
            Student&apos;s Full Name <span className="text-red-600">*</span>
          </label>
          <input
            id="sch_student_name"
            type="text"
            required
            value={form.student_name}
            onChange={(e) => setForm({ ...form, student_name: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-md border border-surface-border text-sm focus:outline-none focus:ring-2 focus:ring-enlight-blue/30 focus:border-enlight-blue"
          />
        </div>

        <div>
          <label htmlFor="sch_current_school" className="block text-sm font-medium text-ink-primary mb-1.5">
            Current School <span className="text-red-600">*</span>
          </label>
          <input
            id="sch_current_school"
            type="text"
            required
            value={form.current_school}
            onChange={(e) => setForm({ ...form, current_school: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-md border border-surface-border text-sm focus:outline-none focus:ring-2 focus:ring-enlight-blue/30 focus:border-enlight-blue"
          />
        </div>

        <div>
          <label htmlFor="sch_current_class" className="block text-sm font-medium text-ink-primary mb-1.5">
            Current Class <span className="text-red-600">*</span>
          </label>
          <input
            id="sch_current_class"
            type="text"
            required
            value={form.current_class}
            onChange={(e) => setForm({ ...form, current_class: e.target.value })}
            placeholder="e.g., Class VI"
            className="w-full px-3.5 py-2.5 rounded-md border border-surface-border text-sm focus:outline-none focus:ring-2 focus:ring-enlight-blue/30 focus:border-enlight-blue"
          />
        </div>

        <div>
          <label htmlFor="sch_applying_class" className="block text-sm font-medium text-ink-primary mb-1.5">
            Class Applying For <span className="text-red-600">*</span>
          </label>
          <select
            id="sch_applying_class"
            value={form.applying_class}
            onChange={(e) =>
              setForm({
                ...form,
                applying_class: e.target.value as (typeof CLASSES)[number],
              })
            }
            className="w-full px-3.5 py-2.5 rounded-md border border-surface-border text-sm bg-white focus:outline-none focus:ring-2 focus:ring-enlight-blue/30 focus:border-enlight-blue"
          >
            {CLASSES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="sch_guardian_name" className="block text-sm font-medium text-ink-primary mb-1.5">
            Guardian&apos;s Name <span className="text-red-600">*</span>
          </label>
          <input
            id="sch_guardian_name"
            type="text"
            required
            value={form.guardian_name}
            onChange={(e) => setForm({ ...form, guardian_name: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-md border border-surface-border text-sm focus:outline-none focus:ring-2 focus:ring-enlight-blue/30 focus:border-enlight-blue"
          />
        </div>

        <div>
          <label htmlFor="sch_guardian_phone" className="block text-sm font-medium text-ink-primary mb-1.5">
            Guardian Phone <span className="text-red-600">*</span>
          </label>
          <input
            id="sch_guardian_phone"
            type="tel"
            required
            value={form.guardian_phone}
            onChange={(e) => setForm({ ...form, guardian_phone: e.target.value })}
            placeholder="10-digit mobile number"
            className="w-full px-3.5 py-2.5 rounded-md border border-surface-border text-sm focus:outline-none focus:ring-2 focus:ring-enlight-blue/30 focus:border-enlight-blue"
          />
        </div>

        <div>
          <label htmlFor="sch_guardian_email" className="block text-sm font-medium text-ink-primary mb-1.5">
            Email <span className="text-ink-secondary font-normal">(Optional)</span>
          </label>
          <input
            id="sch_guardian_email"
            type="email"
            value={form.guardian_email}
            onChange={(e) => setForm({ ...form, guardian_email: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-md border border-surface-border text-sm focus:outline-none focus:ring-2 focus:ring-enlight-blue/30 focus:border-enlight-blue"
          />
        </div>

        <div>
          <label htmlFor="sch_address" className="block text-sm font-medium text-ink-primary mb-1.5">
            Address <span className="text-ink-secondary font-normal">(Optional)</span>
          </label>
          <input
            id="sch_address"
            type="text"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-md border border-surface-border text-sm focus:outline-none focus:ring-2 focus:ring-enlight-blue/30 focus:border-enlight-blue"
          />
        </div>
      </div>

      <div className="p-4 rounded-md bg-surface-soft border border-surface-border">
        <label className="flex items-start gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={form.guardian_consent}
            onChange={(e) => setForm({ ...form, guardian_consent: e.target.checked })}
            className="mt-1 h-4 w-4 rounded border-surface-border text-navy focus:ring-enlight-blue"
          />
          <span className="text-xs text-ink-secondary leading-relaxed">
            As the parent or legal guardian, I confirm the details above are accurate and consent to Enlight Coaching Centre processing this scholarship registration under the{" "}
            <a href="/privacy-policy" className="text-enlight-blue underline">
              Privacy Policy
            </a>
            .
          </span>
        </label>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full sm:w-auto px-6 py-3 rounded-md bg-navy hover:bg-navy-700 disabled:opacity-60 text-white text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors"
      >
        {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
        <span>{submitting ? "Submitting Registration..." : "Register for Scholarship Test"}</span>
      </button>
    </form>
  );
}
