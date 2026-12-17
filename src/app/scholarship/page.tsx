import type { Metadata } from "next";
import { Calendar, MapPin } from "lucide-react";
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
      <section className="bg-navy text-white py-16 md:py-20 border-b border-navy-700">
        <div className="max-w-institutional mx-auto px-4 sm:px-6 lg:px-8">
          <div className="w-12 h-0.5 bg-enlight-gold mb-4" />
          <p className="text-xs font-heading font-semibold uppercase tracking-[0.14em] text-enlight-gold">
            Scholarship Programme
          </p>
          <h1
            className="font-editorial font-medium text-white mt-2 leading-[1.15]"
            style={{ fontSize: "clamp(2rem, 3.6vw, 2.85rem)" }}
          >
            {featured ? featured.title : "Scholarship Examination"}
          </h1>
          <p className="text-base sm:text-[17px] text-slate-300 mt-4 max-w-2xl leading-[1.7]">
            {featured
              ? featured.short_description
              : "Information regarding Enlight Coaching Centre scholarship examinations."}
          </p>
        </div>
      </section>

      <section className="py-16 md:py-24 bg-white">
        <div className="max-w-institutional mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
          <div className="lg:col-span-7">
            <h2 className="font-editorial text-2xl font-medium text-navy mb-2">
              Scholarship Registration Form
            </h2>
            <p className="text-sm text-ink-secondary mb-8">
              Eligible students may register below with guardian consent.
            </p>
            <ScholarshipForm openExams={openExams} />
          </div>

          <aside className="lg:col-span-5 lg:pl-10 lg:border-l border-surface-border space-y-6">
            {featured && (
              <div>
                <h3 className="font-heading text-xs font-semibold uppercase tracking-[0.1em] text-oxford mb-4">
                  Examination Details
                </h3>
                <dl className="divide-y divide-surface-border border-t border-b border-surface-border text-sm">
                  <div className="py-3.5 flex justify-between gap-4">
                    <dt className="text-ink-secondary">Status</dt>
                    <dd className="font-medium text-oxford">
                      {featured.status === "registration_open"
                        ? "Registration Open"
                        : "Registration Closed"}
                    </dd>
                  </div>
                  <div className="py-3.5 flex justify-between gap-4">
                    <dt className="text-ink-secondary">Eligibility</dt>
                    <dd className="font-medium text-navy">{featured.eligible_classes}</dd>
                  </div>
                  {featured.registration_deadline && (
                    <div className="py-3.5 flex justify-between gap-4">
                      <dt className="text-ink-secondary">Deadline</dt>
                      <dd className="font-medium text-navy flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-oxford" />
                        <span>{formatDateIST(featured.registration_deadline)}</span>
                      </dd>
                    </div>
                  )}
                  {featured.exam_datetime && (
                    <div className="py-3.5 flex justify-between gap-4">
                      <dt className="text-ink-secondary">Exam Date &amp; Time</dt>
                      <dd className="font-medium text-navy">
                        {formatDateTimeIST(featured.exam_datetime)}
                      </dd>
                    </div>
                  )}
                  {featured.venue && (
                    <div className="py-3.5">
                      <dt className="text-ink-secondary mb-1 flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-oxford" />
                        <span>Venue</span>
                      </dt>
                      <dd className="font-medium text-navy">{featured.venue}</dd>
                    </div>
                  )}
                </dl>
                {featured.benefits && (
                  <div className="pt-5">
                    <h4 className="text-xs font-heading font-semibold uppercase tracking-[0.08em] text-ink-secondary mb-1.5">
                      Scholarship Benefits
                    </h4>
                    <p className="text-sm text-ink-primary leading-relaxed">
                      {featured.benefits}
                    </p>
                  </div>
                )}
                {featured.instructions && (
                  <div className="pt-5">
                    <h4 className="text-xs font-heading font-semibold uppercase tracking-[0.08em] text-ink-secondary mb-1.5">
                      Instructions
                    </h4>
                    <p className="text-sm text-ink-secondary leading-relaxed">
                      {featured.instructions}
                    </p>
                  </div>
                )}
              </div>
            )}
          </aside>
        </div>
      </section>
    </PublicShell>
  );
}
