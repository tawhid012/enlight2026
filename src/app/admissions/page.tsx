import type { Metadata } from "next";
import { MapPin, Phone } from "lucide-react";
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
      <section className="bg-surface-ivory border-b border-surface-border py-16 md:py-20">
        <div className="max-w-institutional mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-heading font-semibold uppercase tracking-[0.12em] text-oxford">
            {content.admissions_status.sessionLabel}
          </p>
          <h1
            className="font-editorial font-medium text-navy mt-2 leading-[1.15]"
            style={{ fontSize: "clamp(2rem, 3.6vw, 2.85rem)" }}
          >
            Apply for Admission
          </h1>
          <p className="text-base sm:text-[17px] text-ink-secondary mt-4 max-w-2xl leading-[1.7]">
            {content.admissions_status.note}
          </p>
        </div>
      </section>

      <section className="py-16 md:py-24 bg-white">
        <div className="max-w-institutional mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
          <div className="lg:col-span-8">
            <h2 className="font-editorial text-2xl font-medium text-navy mb-2">
              Admission Application Form
            </h2>
            <p className="text-sm text-ink-secondary mb-8">
              Complete the form below. Our administration office will contact the guardian to confirm batch placement.
            </p>
            <AdmissionForm
              batches={batches}
              defaultClass={sp.class}
              admissionsOpen={content.admissions_status.isOpen}
            />
          </div>

          <aside className="lg:col-span-4 lg:pl-10 lg:border-l border-surface-border space-y-6">
            <div>
              <h3 className="font-heading text-xs font-semibold uppercase tracking-[0.1em] text-oxford mb-3">
                Admissions Office
              </h3>
              <p className="text-sm text-ink-secondary leading-relaxed mb-5">
                Parents and guardians may also visit the coaching centre office directly for walk-in enquiries.
              </p>
              <div className="space-y-4 text-sm">
                <p className="flex items-start gap-2.5 text-ink-primary">
                  <MapPin className="w-4 h-4 text-oxford shrink-0 mt-1" />
                  <span>{institution.address}</span>
                </p>
                <p className="flex items-center gap-2.5 text-ink-primary">
                  <Phone className="w-4 h-4 text-oxford shrink-0" />
                  <a
                    href={`tel:${institution.phone_primary.replace(/\s+/g, "")}`}
                    className="font-medium text-navy hover:text-oxford"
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
