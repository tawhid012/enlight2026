import type { Metadata } from "next";
import { CheckCircle2, Clock, MapPin, Phone } from "lucide-react";
import { PublicShell } from "@/components/public/PublicShell";
import { AdmissionForm } from "@/components/public/AdmissionForm";
import { getPublicSiteData } from "@/lib/repository";
import { formatTime12h } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admissions",
  description:
    "Apply for admission to Enlight Coaching Centre for Classes VI–XII in Hailakandi, Assam.",
  alternates: { canonical: "/admissions" },
};

export default async function AdmissionsPage({
  searchParams,
}: {
  searchParams: Promise<{ class?: string }>;
}) {
  const sp = await searchParams;
  const { batches, streams, institution, content } = await getPublicSiteData();

  const steps = [
    { step: "01", title: "Submit Application", desc: "Fill out the online admission form with guardian consent." },
    { step: "02", title: "Reference Issued", desc: "Receive a unique ADM reference code immediately." },
    { step: "03", title: "Centre Consultation", desc: "Our team contacts the guardian to confirm batch timing." },
    { step: "04", title: "Batch Enrollment", desc: "Complete verification at the centre and begin classes." },
  ];

  return (
    <PublicShell>
      <section className="bg-gradient-to-r from-navy to-royal text-white py-14 md:py-16">
        <div className="max-w-institutional mx-auto px-4 sm:px-6 lg:px-8">
          <span className="inline-block px-3 py-1 rounded-full bg-enlight-gold text-navy text-xs font-heading font-bold uppercase tracking-wider mb-3">
            {content.admissions_status.sessionLabel}
          </span>
          <h1
            className="font-heading font-extrabold text-white leading-tight"
            style={{ fontSize: "clamp(2rem, 3.6vw, 2.75rem)" }}
          >
            Apply for Admission
          </h1>
          <p className="text-base text-blue-100 mt-3 max-w-2xl leading-relaxed">
            {content.admissions_status.note}
          </p>
        </div>
      </section>

      {/* 4-Step Admission Process */}
      <section className="bg-surface-soft border-b border-surface-border py-8">
        <div className="max-w-institutional mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {steps.map((s) => (
            <div key={s.step} className="bg-white rounded-xl border border-surface-border p-4 flex items-start gap-3">
              <span className="w-8 h-8 rounded-full bg-royal text-enlight-gold font-heading font-extrabold text-xs flex items-center justify-center shrink-0">
                {s.step}
              </span>
              <div>
                <h2 className="font-heading font-bold text-navy text-sm">{s.title}</h2>
                <p className="text-xs text-ink-secondary mt-0.5 leading-relaxed">{s.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="py-14 md:py-16 bg-white">
        <div className="max-w-institutional mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
          <div className="lg:col-span-8 bg-white rounded-2xl border border-surface-border p-6 sm:p-8 shadow-sm">
            <h2 className="font-heading text-2xl font-bold text-navy mb-1">
              Admission Application Form
            </h2>
            <p className="text-sm text-ink-secondary mb-6">
              Complete the form below. Our administration office will contact the guardian to confirm batch placement.
            </p>
            <AdmissionForm
              batches={batches}
              streams={streams}
              defaultClass={sp.class}
              admissionsOpen={content.admissions_status.isOpen}
            />
          </div>

          <aside className="lg:col-span-4 space-y-6">
            <div className="p-6 rounded-2xl bg-navy text-white space-y-4">
              <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-enlight-gold">
                Eligibility &amp; Batches
              </h3>
              <ul className="space-y-2 text-xs sm:text-sm text-blue-100">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-enlight-gold shrink-0" />
                  <span>Students entering Classes VI to XII</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-enlight-gold shrink-0" />
                  <span>CBSE &amp; ASSEB curricula supported</span>
                </li>
              </ul>
              <div className="pt-3 border-t border-white/15 space-y-2">
                <p className="text-xs font-heading font-bold text-enlight-gold uppercase">
                  Available Timings
                </p>
                {batches.map((b) => (
                  <p key={b.id} className="text-xs text-blue-100 flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5 text-enlight-gold shrink-0" />
                    <span>
                      {b.name}: {formatTime12h(b.start_time)} – {formatTime12h(b.end_time)}
                    </span>
                  </p>
                ))}
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-surface-soft border border-surface-border space-y-4">
              <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-royal">
                Walk-in Office Assistance
              </h3>
              <p className="text-xs sm:text-sm text-ink-secondary leading-relaxed">
                Parents and guardians may also visit the coaching centre office directly for walk-in enquiries.
              </p>
              <div className="space-y-3 text-sm">
                <p className="flex items-start gap-2.5 text-ink-primary">
                  <MapPin className="w-4 h-4 text-royal shrink-0 mt-1" />
                  <span>{institution.address}</span>
                </p>
                <p className="flex items-center gap-2.5 text-ink-primary">
                  <Phone className="w-4 h-4 text-royal shrink-0" />
                  <a
                    href={`tel:${institution.phone_primary.replace(/\s+/g, "")}`}
                    className="font-semibold text-navy hover:text-royal"
                  >
                    {institution.phone_primary}
                  </a>
                </p>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </PublicShell>
  );
}
