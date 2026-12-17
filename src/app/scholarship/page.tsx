import type { Metadata } from "next";
import { Award, Calendar, MapPin } from "lucide-react";
import { PublicShell } from "@/components/public/PublicShell";
import { ScholarshipForm } from "@/components/public/ScholarshipForm";
import { getPublicSiteData } from "@/lib/repository";
import { formatDateIST, formatDateTimeIST } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Scholarship Examination",
  description:
    "View active scholarship examinations and register online at Enlight Coaching Centre, Hailakandi.",
  alternates: { canonical: "/scholarship" },
};

export default async function ScholarshipPage() {
  const { scholarshipExams } = await getPublicSiteData();
  const openExams = scholarshipExams.filter((e) => e.status === "registration_open");
  const featured = openExams[0] ?? scholarshipExams[0] ?? null;

  return (
    <PublicShell>
      <section className="bg-surface-soft border-b border-surface-border py-14">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-enlight-blue mb-1">
            <Award className="w-4 h-4 text-enlight-gold" />
            <span>Scholarship Programme</span>
          </div>
          <h1 className="font-heading text-3xl sm:text-4xl font-semibold text-navy">
            {featured ? featured.title : "Scholarship Examination"}
          </h1>
          <p className="text-base text-ink-secondary mt-3 max-w-2xl">
            {featured
              ? featured.short_description
              : "Information regarding Enlight Coaching Centre scholarship examinations."}
          </p>
        </div>
      </section>

      <section className="py-14 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7">
            <div className="p-6 sm:p-8 border border-surface-border rounded-lg bg-white">
              <h2 className="font-heading text-xl font-semibold text-navy mb-1">
                Scholarship Registration Form
              </h2>
              <p className="text-sm text-ink-secondary mb-6">
                Eligible students may register below with guardian consent.
              </p>
              <ScholarshipForm openExams={openExams} />
            </div>
          </div>

          <aside className="lg:col-span-5 space-y-5">
            {featured ? (
              <div className="p-6 border border-surface-border rounded-lg bg-surface-soft space-y-4">
                <h3 className="font-heading text-base font-semibold text-navy">
                  Examination Details
                </h3>
                <dl className="divide-y divide-surface-border text-sm">
                  <div className="py-3 flex justify-between gap-4">
                    <dt className="text-ink-secondary">Status</dt>
                    <dd className="font-medium text-enlight-blue">
                      {featured.status === "registration_open"
                        ? "Registration Open"
                        : "Registration Closed"}
                    </dd>
                  </div>
                  <div className="py-3 flex justify-between gap-4">
                    <dt className="text-ink-secondary">Eligibility</dt>
                    <dd className="font-medium text-navy">{featured.eligible_classes}</dd>
                  </div>
                  {featured.registration_deadline && (
                    <div className="py-3 flex justify-between gap-4">
                      <dt className="text-ink-secondary">Deadline</dt>
                      <dd className="font-medium text-navy flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-enlight-blue" />
                        <span>{formatDateIST(featured.registration_deadline)}</span>
                      </dd>
                    </div>
                  )}
                  {featured.exam_datetime && (
                    <div className="py-3 flex justify-between gap-4">
                      <dt className="text-ink-secondary">Exam Date &amp; Time</dt>
                      <dd className="font-medium text-navy">
                        {formatDateTimeIST(featured.exam_datetime)}
                      </dd>
                    </div>
                  )}
                  {featured.venue && (
                    <div className="py-3">
                      <dt className="text-ink-secondary mb-1 flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-enlight-blue" />
                        <span>Venue</span>
                      </dt>
                      <dd className="font-medium text-navy">{featured.venue}</dd>
                    </div>
                  )}
                </dl>
                {featured.benefits && (
                  <div className="pt-2 border-t border-surface-border">
                    <h4 className="text-xs font-semibold uppercase text-ink-secondary mb-1">
                      Scholarship Benefits
                    </h4>
                    <p className="text-xs text-ink-primary leading-relaxed">
                      {featured.benefits}
                    </p>
                  </div>
                )}
                {featured.instructions && (
                  <div className="pt-2 border-t border-surface-border">
                    <h4 className="text-xs font-semibold uppercase text-ink-secondary mb-1">
                      Instructions
                    </h4>
                    <p className="text-xs text-ink-secondary leading-relaxed">
                      {featured.instructions}
                    </p>
                  </div>
                )}
              </div>
            ) : null}
          </aside>
        </div>
      </section>
    </PublicShell>
  );
}
