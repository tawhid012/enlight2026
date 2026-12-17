"use client";

import { useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import type { Batch } from "@/lib/types";
import { formatTime12h } from "@/lib/utils";

interface AdmissionFormProps {
  batches: Batch[];
  defaultClass?: string;
  admissionsOpen: boolean;
}

const CLASSES = ["Class VI", "Class VII", "Class VIII", "Class IX", "Class X"] as const;

export function AdmissionForm({
  batches,
  defaultClass,
  admissionsOpen,
}: AdmissionFormProps) {
  const initialClass = CLASSES.includes(defaultClass as (typeof CLASSES)[number])
    ? defaultClass!
    : "Class VI";

  const [form, setForm] = useState({
    student_name: "",
    class_applying_for: initialClass,
    current_school: "",
    guardian_name: "",
    guardian_phone: "",
    guardian_email: "",
    preferred_batch_id: "",
    message: "",
    guardian_consent: false,
    website_hp: "",
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmationRef, setConfirmationRef] = useState<string | null>(null);

  if (!admissionsOpen) {
    return (
      <div className="p-8 border border-surface-border rounded-lg bg-surface-soft text-center">
        <h2 className="font-heading text-xl font-semibold text-navy mb-2">
          Admissions Currently Closed
        </h2>
        <p className="text-sm text-ink-secondary">
          Online admission applications are currently paused. Please contact the coaching centre office for upcoming batch dates.
        </p>
      </div>
    );
  }

  if (confirmationRef) {
    return (
      <div
        className="p-8 border border-emerald-200 bg-emerald-50/50 rounded-lg"
        data-testid="admission-confirmation"
      >
        <div className="flex items-start gap-3">
          <CheckCircle2 className="w-6 h-6 text-emerald-700 shrink-0 mt-0.5" />
          <div>
            <h2 className="font-heading text-xl font-semibold text-navy">
              Admission Application Submitted
            </h2>
            <p className="text-sm text-ink-secondary mt-2 leading-relaxed">
              Thank you. Your application for{" "}
              <strong className="text-ink-primary">{form.student_name}</strong> (
              {form.class_applying_for}) has been recorded securely.
            </p>
            <div className="mt-4 inline-block px-4 py-2.5 bg-white border border-emerald-200 rounded-md">
              <span className="block text-[11px] uppercase tracking-wider text-ink-secondary">
                Application Reference
              </span>
              <span className="font-mono text-base font-semibold text-navy">
                {confirmationRef}
              </span>
            </div>
            <p className="text-xs text-ink-secondary mt-4">
              Please keep this reference number for future correspondence. Our administration team will contact the guardian shortly.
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
      const res = await fetch("/api/public/admissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to submit application.");
        return;
      }
      setConfirmationRef(data.application_ref);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      {/* Honeypot */}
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

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label htmlFor="student_name" className="block text-sm font-medium text-ink-primary mb-1.5">
            Student&apos;s Full Name <span className="text-red-600">*</span>
          </label>
          <input
            id="student_name"
            name="student_name"
            type="text"
            required
            value={form.student_name}
            onChange={(e) => setForm({ ...form, student_name: e.target.value })}
            placeholder="e.g., Aarav Das"
            className="w-full px-3.5 py-2.5 rounded-md border border-surface-border text-sm focus:outline-none focus:ring-2 focus:ring-enlight-blue/30 focus:border-enlight-blue"
          />
        </div>

        <div>
          <label htmlFor="class_applying_for" className="block text-sm font-medium text-ink-primary mb-1.5">
            Class Applying For <span className="text-red-600">*</span>
          </label>
          <select
            id="class_applying_for"
            name="class_applying_for"
            value={form.class_applying_for}
            onChange={(e) => setForm({ ...form, class_applying_for: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-md border border-surface-border text-sm bg-white focus:outline-none focus:ring-2 focus:ring-enlight-blue/30 focus:border-enlight-blue"
          >
            {CLASSES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="current_school" className="block text-sm font-medium text-ink-primary mb-1.5">
            Current School <span className="text-red-600">*</span>
          </label>
          <input
            id="current_school"
            name="current_school"
            type="text"
            required
            value={form.current_school}
            onChange={(e) => setForm({ ...form, current_school: e.target.value })}
            placeholder="Name of current school"
            className="w-full px-3.5 py-2.5 rounded-md border border-surface-border text-sm focus:outline-none focus:ring-2 focus:ring-enlight-blue/30 focus:border-enlight-blue"
          />
        </div>

        <div>
          <label htmlFor="guardian_name" className="block text-sm font-medium text-ink-primary mb-1.5">
            Guardian&apos;s Full Name <span className="text-red-600">*</span>
          </label>
          <input
            id="guardian_name"
            name="guardian_name"
            type="text"
            required
            value={form.guardian_name}
            onChange={(e) => setForm({ ...form, guardian_name: e.target.value })}
            placeholder="Parent or legal guardian"
            className="w-full px-3.5 py-2.5 rounded-md border border-surface-border text-sm focus:outline-none focus:ring-2 focus:ring-enlight-blue/30 focus:border-enlight-blue"
          />
        </div>

        <div>
          <label htmlFor="guardian_phone" className="block text-sm font-medium text-ink-primary mb-1.5">
            Guardian Phone Number <span className="text-red-600">*</span>
          </label>
          <input
            id="guardian_phone"
            name="guardian_phone"
            type="tel"
            required
            value={form.guardian_phone}
            onChange={(e) => setForm({ ...form, guardian_phone: e.target.value })}
            placeholder="10-digit mobile number"
            className="w-full px-3.5 py-2.5 rounded-md border border-surface-border text-sm focus:outline-none focus:ring-2 focus:ring-enlight-blue/30 focus:border-enlight-blue"
          />
        </div>

        <div>
          <label htmlFor="guardian_email" className="block text-sm font-medium text-ink-primary mb-1.5">
            Email Address <span className="text-ink-secondary font-normal">(Optional)</span>
          </label>
          <input
            id="guardian_email"
            name="guardian_email"
            type="email"
            value={form.guardian_email}
            onChange={(e) => setForm({ ...form, guardian_email: e.target.value })}
            placeholder="guardian@example.com"
            className="w-full px-3.5 py-2.5 rounded-md border border-surface-border text-sm focus:outline-none focus:ring-2 focus:ring-enlight-blue/30 focus:border-enlight-blue"
          />
        </div>

        <div>
          <label htmlFor="preferred_batch_id" className="block text-sm font-medium text-ink-primary mb-1.5">
            Preferred Batch <span className="text-ink-secondary font-normal">(Optional)</span>
          </label>
          <select
            id="preferred_batch_id"
            name="preferred_batch_id"
            value={form.preferred_batch_id}
            onChange={(e) => setForm({ ...form, preferred_batch_id: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-md border border-surface-border text-sm bg-white focus:outline-none focus:ring-2 focus:ring-enlight-blue/30 focus:border-enlight-blue"
          >
            <option value="">No preference / Discuss with centre</option>
            {batches.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name} ({formatTime12h(b.start_time)} – {formatTime12h(b.end_time)})
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="message" className="block text-sm font-medium text-ink-primary mb-1.5">
            Additional Notes <span className="text-ink-secondary font-normal">(Optional)</span>
          </label>
          <textarea
            id="message"
            name="message"
            rows={3}
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            placeholder="Any specific academic requirements or questions"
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
            As the parent or legal guardian, I confirm that the information provided is accurate and consent to Enlight Coaching Centre contacting me regarding this admission enquiry in accordance with the{" "}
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
        <span>{submitting ? "Submitting Application..." : "Submit Admission Application"}</span>
      </button>
    </form>
  );
}
