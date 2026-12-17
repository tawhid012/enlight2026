import type { Metadata } from "next";
import { Award, Calendar, CheckCircle2, MapPin } from "lucide-react";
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
  const { scholarshipExams, popupSettings } = await getPublicSiteData();
  const openExams = scholarshipExams.filter((e) => e.status === "registration_open");
  const featured = openExams[0] ?? scholarshipExams[0] ?? null;

  return (
    <PublicShell>
      <section className="bg-gradient-to-r from-navy to-royal text-white py-14 md:py-16">
        <div className="max-w-institutional mx-auto px-4 sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-enlight-gold text-navy text-xs font-heading font-bold uppercase tracking-wider mb-3">
            <Award className="w-3.5 h-3.5" />
            <span>Scholarship Programme</span>
          </div>
          <h1
            className="font-heading font-extrabold text-white leading-tight"
            style={{ fontSize: "clamp(2rem, 3.6vw, 2.75rem)" }}
          >
            {featured ? featured.title : "Scholarship Examination"}
          </h1>
          <p className="text-base text-blue-100 mt-3 max-w-2xl leading-relaxed">
            {featured
              ? featured.short_description
              : "Information regarding Enlight Coaching Centre scholarship examinations."}
          </p>
        </div>
      </section>

      <section className="py-14 md:py-16 bg-white">
        <div className="max-w-institutional mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
          <div className="lg:col-span-7 space-y-8">
            <div className="bg-white rounded-2xl border border-surface-border p-6 sm:p-8 shadow-sm">
              <h2 className="font-heading text-2xl font-bold text-navy mb-1">
                Scholarship Registration Form
              </h2>
              <p className="text-sm text-ink-secondary mb-6">
                Eligible students may register below with guardian consent.
              </p>
              <ScholarshipForm openExams={openExams} />
            </div>

            <div className="bg-surface-soft rounded-2xl border border-surface-border p-6">
              <h3 className="font-heading font-bold text-navy text-base mb-3">
                Registration &amp; Examination Guidelines
              </h3>
              <ul className="space-y-2.5 text-xs sm:text-sm text-ink-secondary">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-royal shrink-0 mt-0.5" />
                  <span>Keep your generated <strong className="text-navy">SCH-...</strong> registration code for verification at the examination hall.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-royal shrink-0 mt-0.5" />
                  <span>Arrive at the venue at least 20 minutes prior to the scheduled start time with a valid school ID.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-royal shrink-0 mt-0.5" />
                  <span>Duplicate registrations for the same student and guardian phone number are automatically prevented.</span>
                </li>
              </ul>
            </div>
          </div>

          <aside className="lg:col-span-5 space-y-6">
            {featured && (
              <div className="p-6 rounded-2xl bg-surface-soft border border-surface-border space-y-4">
                <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-royal">
                  Examination Details
                </h3>
                <dl className="divide-y divide-surface-border text-sm">
                  <div className="py-3 flex justify-between gap-4">
                    <dt className="text-ink-secondary">Status</dt>
                    <dd className="font-semibold text-royal">
                      {featured.status === "registration_open"
                        ? "Registration Open"
                        : "Registration Closed"}
                    </dd>
                  </div>
                  <div className="py-3 flex justify-between gap-4">
                    <dt className="text-ink-secondary">Eligibility</dt>
                    <dd className="font-semibold text-navy">{featured.eligible_classes}</dd>
                  </div>
                  {featured.registration_deadline && (
                    <div className="py-3 flex justify-between gap-4">
                      <dt className="text-ink-secondary">Deadline</dt>
                      <dd className="font-semibold text-navy flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-royal" />
                        <span>{formatDateIST(featured.registration_deadline)}</span>
                      </dd>
                    </div>
                  )}
                  {featured.exam_datetime && (
                    <div className="py-3 flex justify-between gap-4">
                      <dt className="text-ink-secondary">Exam Date &amp; Time</dt>
                      <dd className="font-semibold text-navy">
                        {formatDateTimeIST(featured.exam_datetime)}
                      </dd>
                    </div>
                  )}
                  {featured.venue && (
                    <div className="py-3">
                      <dt className="text-ink-secondary mb-1 flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-royal" />
                        <span>Venue</span>
                      </dt>
                      <dd className="font-semibold text-navy">{featured.venue}</dd>
                    </div>
                  )}
                </dl>
                {featured.benefits && (
                  <div className="pt-2 border-t border-surface-border">
                    <h4 className="text-xs font-heading font-bold uppercase text-ink-secondary mb-1">
                      Scholarship Benefits
                    </h4>
                    <p className="text-xs sm:text-sm text-ink-primary leading-relaxed">
                      {featured.benefits}
                    </p>
                  </div>
                )}
                {featured.instructions && (
                  <div className="pt-2 border-t border-surface-border">
                    <h4 className="text-xs font-heading font-bold uppercase text-ink-secondary mb-1">
                      Instructions
                    </h4>
                    <p className="text-xs sm:text-sm text-ink-secondary leading-relaxed">
                      {featured.instructions}
                    </p>
                  </div>
                )}
              </div>
            )}

            {popupSettings.poster_url && (
              <div className="bg-white rounded-2xl border border-surface-border p-3 shadow-sm">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={popupSettings.poster_url}
                  alt={featured?.title || "Scholarship Poster"}
                  className="w-full h-auto object-contain rounded-xl"
                />
              </div>
            )}
          </aside>
        </div>
      </section>
    </PublicShell>
  );
}
