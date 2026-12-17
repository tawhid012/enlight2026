"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import {
  Award,
  Calendar,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  GraduationCap,
  Loader2,
  Phone,
  Printer,
  QrCode,
  ShieldCheck,
  Upload,
  User,
} from "lucide-react";
import type { ScholarshipExam } from "@/lib/types";
import { SUPPORTED_CLASSES } from "@/lib/validators";
import { buildUpiIntentUri, formatDateIST, rupeesFromPaise } from "@/lib/utils";

interface ScholarshipFormProps {
  openExams: ScholarshipExam[];
}

export function ScholarshipForm({ openExams }: ScholarshipFormProps) {
  const [form, setForm] = useState({
    exam_id: openExams[0]?.id ?? "",
    student_name: "",
    current_class: "Class VI",
    applying_class: "Class VI" as (typeof SUPPORTED_CLASSES)[number],
    current_school: "",
    guardian_name: "",
    guardian_phone: "",
    whatsapp_number: "",
    guardian_email: "",
    address: "",
    upi_transaction_ref: "",
    payment_screenshot_url: "",
    guardian_consent: false,
    website_hp: "",
  });

  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [uploadingProof, setUploadingProof] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [applicationCode, setApplicationCode] = useState<string | null>(null);

  const selectedExam = openExams.find((e) => e.id === form.exam_id) ?? openExams[0];
  const feeRupees = selectedExam ? rupeesFromPaise(selectedExam.registration_fee_paise) : 50;
  const upiUri = selectedExam
    ? buildUpiIntentUri({
        upiId: selectedExam.upi_id,
        recipientName: selectedExam.upi_recipient_name,
        amountPaise: selectedExam.registration_fee_paise,
        note: selectedExam.upi_payment_note,
      })
    : "";

  useEffect(() => {
    if (!upiUri || !selectedExam || selectedExam.registration_fee_paise <= 0) {
      setQrDataUrl("");
      return;
    }
    QRCode.toDataURL(upiUri, {
      width: 220,
      margin: 1,
      color: { dark: "#0C2D6B", light: "#FFFFFF" },
    })
      .then(setQrDataUrl)
      .catch(() => setQrDataUrl(""));
  }, [upiUri, selectedExam]);

  const handleCopyUpi = async () => {
    if (!selectedExam?.upi_id) return;
    try {
      await navigator.clipboard.writeText(selectedExam.upi_id);
      setCopiedUpi(true);
      window.setTimeout(() => setCopiedUpi(false), 2500);
    } catch {
      // Ignore clipboard error
    }
  };

  const handleProofUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setUploadingProof(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/public/scholarship-proof", {
        method: "POST",
        body: fd,
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Failed to upload payment screenshot.");
        return;
      }
      setForm((prev) => ({ ...prev, payment_screenshot_url: json.url }));
    } catch {
      setError("Network error while uploading screenshot.");
    } finally {
      setUploadingProof(false);
    }
  };

  if (openExams.length === 0) {
    return (
      <div className="p-6 sm:p-8 rounded-2xl border border-surface-border bg-surface-soft text-center">
        <div className="w-12 h-12 rounded-full bg-navy-50 text-navy flex items-center justify-center mx-auto mb-3">
          <Award className="w-6 h-6" />
        </div>
        <h3 className="font-heading text-xl font-bold text-navy mb-2">
          Scholarship Registration Closed
        </h3>
        <p className="text-sm text-ink-secondary max-w-md mx-auto">
          There is no scholarship examination currently accepting registrations. Please check back later or view announcements for upcoming dates.
        </p>
      </div>
    );
  }

  if (applicationCode) {
    return (
      <div
        className="rounded-2xl border border-emerald-200 bg-white shadow-md overflow-hidden"
        data-testid="scholarship-confirmation"
      >
        <div className="bg-gradient-to-r from-navy to-royal px-6 py-4 flex items-center justify-between text-white">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-enlight-gold shrink-0" />
            <span className="font-heading font-bold text-sm sm:text-base">
              Scholarship Registration Submitted
            </span>
          </div>
          <span className="px-2.5 py-0.5 rounded-full bg-enlight-gold text-navy text-[10px] font-heading font-extrabold uppercase">
            Pending Verification
          </span>
        </div>

        <div className="p-5 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-surface-border">
            <div>
              <p className="text-xs text-ink-secondary">Candidate</p>
              <h3 className="font-heading text-xl font-extrabold text-navy mt-0.5">
                {form.student_name}
              </h3>
              <p className="text-xs text-ink-secondary mt-0.5">
                {form.applying_class} • {form.current_school}
              </p>
            </div>
            <div className="px-4 py-3 rounded-xl bg-royal-light border border-blue-200 text-left sm:text-right">
              <span className="block text-[10px] font-heading font-bold uppercase tracking-wider text-royal">
                Application Code
              </span>
              <span className="font-mono text-lg font-extrabold text-navy">
                {applicationCode}
              </span>
            </div>
          </div>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
            <div>
              <dt className="text-ink-secondary">Examination</dt>
              <dd className="font-semibold text-navy mt-0.5">{selectedExam?.title}</dd>
            </div>
            {form.upi_transaction_ref && (
              <div>
                <dt className="text-ink-secondary">UPI Transaction Ref</dt>
                <dd className="font-mono font-semibold text-navy mt-0.5">
                  {form.upi_transaction_ref}
                </dd>
              </div>
            )}
            <div>
              <dt className="text-ink-secondary">WhatsApp for Admit Card</dt>
              <dd className="font-semibold text-navy mt-0.5">{form.whatsapp_number}</dd>
            </div>
            <div>
              <dt className="text-ink-secondary">Payment Verification</dt>
              <dd className="font-semibold text-amber-700 mt-0.5">
                Pending Administrator Verification
              </dd>
            </div>
          </dl>

          <div className="p-4 rounded-xl bg-surface-soft border border-surface-border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs text-ink-secondary">
              Once our administrator verifies your ₹{feeRupees} UPI payment, your official PDF Admit Card will be generated and shared to your WhatsApp number.
            </p>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-navy hover:bg-royal text-white text-xs font-heading font-bold transition-colors shrink-0"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / Save Acknowledgement</span>
            </button>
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

  const inputClass =
    "w-full px-3.5 py-3 sm:py-2.5 rounded-xl border border-surface-border text-base sm:text-sm bg-white text-ink-primary placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-royal/25 focus:border-royal transition-colors";

  return (
    <form onSubmit={handleSubmit} className="space-y-7" noValidate>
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
          className="p-4 rounded-xl border border-red-200 bg-red-50 text-sm text-red-800 font-medium"
        >
          {error}
        </div>
      )}

      {/* Selected Examination Banner */}
      <div className="p-4 sm:p-5 rounded-xl bg-royal-light border border-blue-200 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor="exam_id"
            className="text-xs font-heading font-bold uppercase tracking-wider text-royal flex items-center gap-1.5"
          >
            <Award className="w-4 h-4 text-enlight-gold-deep" />
            <span>Selected Examination</span>
          </label>
          {selectedExam?.registration_deadline && (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-navy bg-white px-2.5 py-0.5 rounded-full border border-blue-200">
              <Calendar className="w-3 h-3 text-royal" />
              Deadline: {formatDateIST(selectedExam.registration_deadline)}
            </span>
          )}
        </div>
        <select
          id="exam_id"
          value={form.exam_id}
          onChange={(e) => setForm({ ...form, exam_id: e.target.value })}
          className={inputClass}
        >
          {openExams.map((ex) => (
            <option key={ex.id} value={ex.id}>
              {ex.title} ({ex.eligible_classes}) — Fee ₹{rupeesFromPaise(ex.registration_fee_paise)}
            </option>
          ))}
        </select>
      </div>

      {/* Section 1: Student Details */}
      <div className="space-y-4">
        <div className="flex items-center gap-2.5 pb-2 border-b border-surface-border">
          <span className="w-7 h-7 rounded-lg bg-navy text-enlight-gold flex items-center justify-center">
            <GraduationCap className="w-4 h-4" />
          </span>
          <h3 className="font-heading font-bold text-sm text-navy">
            1. Student Academic Details
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
          <div>
            <label htmlFor="sch_student_name" className="block text-sm font-medium text-ink-primary mb-1.5">
              Student&apos;s Full Name <span className="text-red-600">*</span>
            </label>
            <input
              id="sch_student_name"
              type="text"
              required
              autoComplete="name"
              placeholder="e.g., Ananya Roy"
              value={form.student_name}
              onChange={(e) => setForm({ ...form, student_name: e.target.value })}
              className={inputClass}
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
              placeholder="Name of school"
              value={form.current_school}
              onChange={(e) => setForm({ ...form, current_school: e.target.value })}
              className={inputClass}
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
              placeholder="e.g., Class VII"
              className={inputClass}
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
                  applying_class: e.target.value as (typeof SUPPORTED_CLASSES)[number],
                })
              }
              className={inputClass}
            >
              {SUPPORTED_CLASSES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Section 2: Guardian Contact */}
      <div className="space-y-4">
        <div className="flex items-center gap-2.5 pb-2 border-b border-surface-border">
          <span className="w-7 h-7 rounded-lg bg-navy text-enlight-gold flex items-center justify-center">
            <User className="w-4 h-4" />
          </span>
          <h3 className="font-heading font-bold text-sm text-navy">
            2. Guardian &amp; WhatsApp Contact
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
          <div>
            <label htmlFor="sch_guardian_name" className="block text-sm font-medium text-ink-primary mb-1.5">
              Guardian&apos;s Full Name <span className="text-red-600">*</span>
            </label>
            <input
              id="sch_guardian_name"
              type="text"
              required
              placeholder="Parent or legal guardian"
              value={form.guardian_name}
              onChange={(e) => setForm({ ...form, guardian_name: e.target.value })}
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="sch_guardian_phone" className="block text-sm font-medium text-ink-primary mb-1.5">
              Guardian Mobile Number <span className="text-red-600">*</span>
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-heading font-bold text-ink-secondary inline-flex items-center gap-1 pointer-events-none">
                <Phone className="w-3.5 h-3.5 text-royal" />
                +91
              </span>
              <input
                id="sch_guardian_phone"
                type="tel"
                inputMode="tel"
                required
                value={form.guardian_phone}
                onChange={(e) => setForm({ ...form, guardian_phone: e.target.value })}
                placeholder="10-digit mobile"
                className={`${inputClass} pl-16`}
              />
            </div>
          </div>

          <div>
            <label htmlFor="sch_whatsapp_number" className="block text-sm font-medium text-ink-primary mb-1.5">
              WhatsApp Number (for Admit Card) <span className="text-red-600">*</span>
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-heading font-bold text-ink-secondary inline-flex items-center gap-1 pointer-events-none">
                <Phone className="w-3.5 h-3.5 text-emerald-600" />
                +91
              </span>
              <input
                id="sch_whatsapp_number"
                type="tel"
                inputMode="tel"
                required
                value={form.whatsapp_number}
                onChange={(e) => setForm({ ...form, whatsapp_number: e.target.value })}
                placeholder="WhatsApp number"
                className={`${inputClass} pl-16`}
              />
            </div>
          </div>

          <div>
            <label htmlFor="sch_guardian_email" className="block text-sm font-medium text-ink-primary mb-1.5">
              Email <span className="text-ink-secondary font-normal">(Optional)</span>
            </label>
            <input
              id="sch_guardian_email"
              type="email"
              inputMode="email"
              placeholder="guardian@example.com"
              value={form.guardian_email}
              onChange={(e) => setForm({ ...form, guardian_email: e.target.value })}
              className={inputClass}
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="sch_address" className="block text-sm font-medium text-ink-primary mb-1.5">
              Address <span className="text-ink-secondary font-normal">(Optional)</span>
            </label>
            <input
              id="sch_address"
              type="text"
              placeholder="Village / Town / Locality"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className={inputClass}
            />
          </div>
        </div>
      </div>

      {/* Section 3: UPI Payment & Proof Upload */}
      {selectedExam && selectedExam.registration_fee_paise > 0 && (
        <div className="space-y-4">
          <div className="flex items-center gap-2.5 pb-2 border-b border-surface-border">
            <span className="w-7 h-7 rounded-lg bg-navy text-enlight-gold flex items-center justify-center">
              <QrCode className="w-4 h-4" />
            </span>
            <h3 className="font-heading font-bold text-sm text-navy">
              3. Registration Fee Payment (₹{feeRupees} via UPI)
            </h3>
          </div>

          <div className="rounded-2xl border border-blue-200 bg-surface-soft p-5 sm:p-6 space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-7 space-y-3">
                <span className="inline-block px-3 py-1 rounded-full bg-enlight-gold text-navy text-xs font-heading font-extrabold">
                  Registration Fee: ₹{feeRupees} (INR)
                </span>
                <p className="text-xs sm:text-sm text-ink-secondary leading-relaxed">
                  Pay using any UPI app (GPay, PhonePe, Paytm, BHIM) to{" "}
                  <strong className="text-navy">{selectedExam.upi_recipient_name}</strong>, then enter the UPI transaction reference and upload your payment screenshot below.
                </p>

                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <a
                    href={upiUri}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-royal hover:bg-navy text-white text-xs sm:text-sm font-heading font-bold shadow-sm transition-colors"
                  >
                    <span>Pay ₹{feeRupees} via UPI</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyUpi}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-surface-border bg-white hover:border-royal text-navy text-xs font-heading font-bold transition-colors"
                  >
                    {copiedUpi ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Copied UPI ID</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-royal" />
                        <span>Copy UPI ID ({selectedExam.upi_id})</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {qrDataUrl && (
                <div className="md:col-span-5 flex flex-col items-center">
                  <div className="p-2.5 bg-white rounded-xl border border-surface-border shadow-sm">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={qrDataUrl}
                      alt={`Scan UPI QR to pay Rs. ${feeRupees}`}
                      className="w-36 h-36 sm:w-40 sm:h-40"
                    />
                  </div>
                  <span className="text-[11px] font-medium text-ink-secondary mt-2">
                    Scan with any UPI App
                  </span>
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-surface-border grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="sch_upi_ref" className="block text-sm font-medium text-ink-primary mb-1.5">
                  UPI Transaction Reference / UTR{" "}
                  <span className="text-ink-secondary font-normal">(Optional)</span>
                </label>
                <input
                  id="sch_upi_ref"
                  type="text"
                  placeholder="e.g., 601234567890"
                  value={form.upi_transaction_ref}
                  onChange={(e) =>
                    setForm({ ...form, upi_transaction_ref: e.target.value })
                  }
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="sch_proof_upload" className="block text-sm font-medium text-ink-primary mb-1.5">
                  Payment Screenshot <span className="text-red-600">*</span>
                </label>
                <label
                  htmlFor="sch_proof_upload"
                  className="flex items-center justify-center gap-2 w-full px-4 py-3 sm:py-2.5 rounded-xl border-2 border-dashed border-blue-300 bg-white hover:border-royal cursor-pointer text-xs sm:text-sm font-heading font-semibold text-navy transition-colors"
                >
                  {uploadingProof ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-royal" />
                      <span>Uploading Screenshot...</span>
                    </>
                  ) : form.payment_screenshot_url ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span className="text-emerald-700">Screenshot Uploaded</span>
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4 text-royal" />
                      <span>Upload Payment Screenshot</span>
                    </>
                  )}
                  <input
                    id="sch_proof_upload"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleProofUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <p className="text-[11px] text-ink-secondary">
              Note: Opening a UPI app does not confirm registration. Your payment screenshot and transaction ID will be verified by an Enlight administrator before your Admit Card is issued.
            </p>
          </div>
        </div>
      )}

      {/* Consent */}
      <div className="p-4 sm:p-5 rounded-xl bg-surface-soft border border-surface-border">
        <label className="flex items-start gap-3.5 cursor-pointer">
          <input
            type="checkbox"
            checked={form.guardian_consent}
            onChange={(e) => setForm({ ...form, guardian_consent: e.target.checked })}
            className="mt-1 h-5 w-5 rounded border-surface-border text-royal focus:ring-royal shrink-0"
          />
          <span className="text-xs sm:text-sm text-ink-secondary leading-relaxed">
            <strong className="text-navy inline-flex items-center gap-1 mr-1">
              <ShieldCheck className="w-3.5 h-3.5 text-royal" />
              Guardian Consent:
            </strong>
            As the parent or legal guardian, I confirm the details and payment proof above are genuine and consent to Enlight Coaching Centre processing this registration under the{" "}
            <a href="/privacy-policy" className="text-royal font-semibold underline">
              Privacy Policy
            </a>
            .
          </span>
        </label>
      </div>

      <button
        type="submit"
        disabled={submitting || uploadingProof}
        className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-gradient-to-r from-royal to-navy hover:from-navy hover:to-royal disabled:opacity-60 text-white text-sm font-heading font-bold shadow-md inline-flex items-center justify-center gap-2 transition-all duration-200"
      >
        {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
        <span>
          {submitting ? "Submitting Registration..." : "Submit Scholarship Registration"}
        </span>
      </button>
    </form>
  );
}
