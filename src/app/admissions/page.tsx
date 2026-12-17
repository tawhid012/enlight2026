import type { Metadata } from "next";
import { Phone, MapPin } from "lucide-react";
import { PublicShell } from "@/components/public/PublicShell";
import { AdmissionForm } from "@/components/public/AdmissionForm";
import { getPublicSiteData } from "@/lib/repository";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admissions",
  description:
    "Apply for admission to Enlight Coaching Centre for Classes VI–X in Hailakandi, Assam.",
  alternates: { canonical: "/admissions" },
};

export default async function AdmissionsPage({
  searchParams,
}: {
  searchParams: Promise<{ class?: string }>;
}) {
  const sp = await searchParams;
  const { batches, institution, content } = await getPublicSiteData();

  return (
    <PublicShell>
      <section className="bg-surface-soft border-b border-surface-border py-14">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <span className="text-xs font-semibold uppercase tracking-wider text-enlight-blue">
            {content.admissions_status.sessionLabel}
          </span>
          <h1 className="font-heading text-3xl sm:text-4xl font-semibold text-navy mt-1">
            Apply for Admission
          </h1>
          <p className="text-base text-ink-secondary mt-3 max-w-2xl">
            {content.admissions_status.note}
          </p>
        </div>
      </section>

      <section className="py-14 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-8">
            <div className="p-6 sm:p-8 border border-surface-border rounded-lg bg-white">
              <h2 className="font-heading text-xl font-semibold text-navy mb-1">
                Admission Application Form
              </h2>
              <p className="text-sm text-ink-secondary mb-6">
                Complete the form below. Our administration office will contact the guardian to confirm batch placement.
              </p>
              <AdmissionForm
                batches={batches}
                defaultClass={sp.class}
                admissionsOpen={content.admissions_status.isOpen}
              />
            </div>
          </div>

          <aside className="lg:col-span-4 space-y-5">
            <div className="p-6 border border-surface-border rounded-lg bg-surface-soft">
              <h3 className="font-heading text-base font-semibold text-navy mb-3">
                Admissions Assistance
              </h3>
              <p className="text-xs text-ink-secondary leading-relaxed mb-4">
                Parents and guardians may also visit the coaching centre office directly for walk-in enquiries.
              </p>
              <div className="space-y-3 text-sm">
                <p className="flex items-start gap-2 text-ink-primary">
                  <MapPin className="w-4 h-4 text-enlight-blue shrink-0 mt-0.5" />
                  <span>{institution.address}</span>
                </p>
                <p className="flex items-center gap-2 text-ink-primary">
                  <Phone className="w-4 h-4 text-enlight-blue shrink-0" />
                  <a
                    href={`tel:${institution.phone_primary.replace(/\s+/g, "")}`}
                    className="font-medium text-navy hover:text-enlight-blue"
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
