import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Calendar, FileText, MapPin, Phone } from "lucide-react";
import { getPublicSiteData } from "@/lib/repository";
import { PublicShell } from "@/components/public/PublicShell";
import { ScholarshipPopup } from "@/components/public/ScholarshipPopup";
import { formatDateIST, formatTime12h } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const data = await getPublicSiteData();
  const {
    institution,
    programmes,
    subjects,
    batches,
    announcements,
    scholarshipExams,
    popupSettings,
    content,
  } = data;

  const activeExam =
    scholarshipExams.find((e) => e.status === "registration_open") ??
    scholarshipExams[0] ??
    null;

  const progByCode = (code: string) =>
    programmes.find((p) => p.class_code === code);

  const programmeGroupings = [
    {
      tier: "Foundation Programme",
      classes: "Classes VI – VIII",
      description:
        progByCode("VI")?.description ||
        "Building strong conceptual foundations, analytical habits, and core subject fluency across middle school.",
      href: "/admissions?class=Class%20VI",
    },
    {
      tier: "Secondary Programme",
      classes: "Class IX",
      description:
        progByCode("IX")?.description ||
        "Transitioning into rigorous secondary-level concepts with structured assessments and disciplined study.",
      href: "/admissions?class=Class%20IX",
    },
    {
      tier: "Board Preparation Programme",
      classes: "Class X",
      description:
        progByCode("X")?.description ||
        "Focused board examination preparation with conceptual revision, practice, and individual doubt-clearing.",
      href: "/admissions?class=Class%20X",
    },
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "EducationalOrganization",
    name: institution.institution_name,
    url: process.env.NEXT_PUBLIC_SITE_URL || "https://enlightcoaching.in",
    logo: `${process.env.NEXT_PUBLIC_SITE_URL || "https://enlightcoaching.in"}${institution.logo_url}`,
    description: content.seo.metaDescription,
    telephone: institution.phone_primary,
    address: {
      "@type": "PostalAddress",
      streetAddress: "Bhatirkupa Part One, Near MRC High School",
      addressLocality: "Hailakandi",
      addressRegion: "Assam",
      postalCode: "788170",
      addressCountry: "IN",
    },
  };

  return (
    <PublicShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <ScholarshipPopup settings={popupSettings} exams={scholarshipExams} />

      {/* 1. HERO: Asymmetric Editorial & Architectural Composition */}
      <section className="bg-white border-b border-surface-border">
        <div className="max-w-institutional mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            {/* Left Column: Editorial Headline & Actions */}
            <div className="lg:col-span-7">
              <p className="text-xs font-heading font-semibold uppercase tracking-[0.14em] text-oxford mb-5">
                {content.admissions_status.sessionLabel} • Hailakandi, Assam
              </p>
              <h1
                className="font-editorial font-medium text-navy leading-[1.12] tracking-tight"
                style={{ fontSize: "clamp(2.4rem, 4.2vw, 3.4rem)" }}
              >
                Strong foundations.{" "}
                <span className="text-oxford">Meaningful progress.</span>
              </h1>
              <p className="mt-6 text-base sm:text-[17px] text-ink-secondary leading-[1.7] max-w-xl">
                {content.hero.description}
              </p>

              <div className="mt-9 flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
                <Link
                  href="/admissions"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded bg-navy hover:bg-oxford text-white text-sm font-heading font-medium transition-colors duration-200"
                >
                  <span>{content.hero.secondaryCta}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/academics"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded border border-surface-border bg-white hover:bg-surface-porcelain text-navy text-sm font-heading font-medium transition-colors duration-200"
                >
                  <span>{content.hero.primaryCta}</span>
                </Link>
              </div>
            </div>

            {/* Right Column: Custom Architectural Academic Composition (No stock photos, no floating cards) */}
            <div className="lg:col-span-5">
              <div className="relative bg-surface-ivory border border-surface-border p-8 sm:p-10">
                {/* Architectural corner accents */}
                <div className="absolute top-0 left-0 w-16 h-1 bg-enlight-gold" />
                <div className="flex items-baseline justify-between gap-3 border-b border-surface-border pb-5">
                  <div>
                    <span className="block text-[11px] font-heading font-semibold uppercase tracking-[0.12em] text-ink-secondary">
                      Academic Scope
                    </span>
                    <span className="font-editorial text-3xl sm:text-[42px] font-medium text-navy leading-none mt-1.5 block whitespace-nowrap">
                      Classes VI–X
                    </span>
                  </div>
                  <span className="text-[11px] sm:text-xs font-heading font-medium text-oxford border border-surface-border bg-white px-2.5 py-1 whitespace-nowrap shrink-0">
                    CBSE &amp; ASSEB
                  </span>
                </div>

                {/* Curricular Subjects Index */}
                <div className="py-6 border-b border-surface-border">
                  <span className="block text-[11px] font-heading font-semibold uppercase tracking-[0.12em] text-ink-secondary mb-3.5">
                    Core Disciplines
                  </span>
                  <ul className="space-y-2.5">
                    {subjects.map((sub, idx) => (
                      <li
                        key={sub.id}
                        className="flex items-baseline justify-between text-sm"
                      >
                        <span className="font-medium text-ink-primary">
                          <span className="font-mono text-xs text-ink-muted mr-3">
                            0{idx + 1}
                          </span>
                          {sub.name}
                        </span>
                        <span className="text-xs font-mono text-ink-secondary">
                          {sub.code}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-5 flex items-center justify-between text-xs text-ink-secondary">
                  <span>Morning &amp; Evening Batches</span>
                  <span className="font-medium text-navy">
                    {content.admissions_status.isOpen
                      ? "Admissions Open"
                      : "Admissions Closed"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. INSTITUTIONAL INFORMATION STRIP */}
      <section className="bg-surface-ivory border-b border-surface-border">
        <div className="max-w-institutional mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-6 lg:gap-x-0 divide-y lg:divide-y-0 lg:divide-x divide-surface-border">
            <div className="py-6 lg:pr-8">
              <p className="text-[11px] font-heading font-semibold uppercase tracking-[0.1em] text-ink-secondary">
                Grade Levels
              </p>
              <p className="font-heading text-base font-semibold text-navy mt-1">
                Classes VI – X
              </p>
            </div>
            <div className="py-6 lg:px-8">
              <p className="text-[11px] font-heading font-semibold uppercase tracking-[0.1em] text-ink-secondary">
                Curricula
              </p>
              <p className="font-heading text-base font-semibold text-navy mt-1">
                CBSE &amp; ASSEB
              </p>
            </div>
            <div className="py-6 lg:px-8">
              <p className="text-[11px] font-heading font-semibold uppercase tracking-[0.1em] text-ink-secondary">
                Subjects
              </p>
              <p className="font-heading text-base font-semibold text-navy mt-1">
                {subjects.length} Core Subjects
              </p>
            </div>
            <div className="py-6 lg:pl-8">
              <p className="text-[11px] font-heading font-semibold uppercase tracking-[0.1em] text-ink-secondary">
                Daily Schedule
              </p>
              <p className="font-heading text-base font-semibold text-navy mt-1">
                Morning &amp; Evening
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. ACADEMIC PROGRAMMES (3 Structured Editorial Groupings) */}
      <section id="academics" className="py-16 md:py-24 bg-white border-b border-surface-border">
        <div className="max-w-institutional mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-10 border-b border-surface-border">
            <div>
              <p className="text-xs font-heading font-semibold uppercase tracking-[0.12em] text-oxford">
                Academic Programmes
              </p>
              <h2
                className="font-editorial font-medium text-navy mt-2"
                style={{ fontSize: "clamp(1.75rem, 3vw, 2.35rem)" }}
              >
                Structured Guidance Across Every Stage
              </h2>
            </div>
            <Link
              href="/academics"
              className="text-sm font-heading font-medium text-oxford hover:text-navy inline-flex items-center gap-1.5 transition-colors"
            >
              <span>Explore Full Class Directory</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="divide-y divide-surface-border">
            {programmeGroupings.map((group) => (
              <div
                key={group.tier}
                className="py-8 md:py-10 grid grid-cols-1 md:grid-cols-12 gap-6 items-start"
              >
                <div className="md:col-span-4">
                  <span className="text-xs font-heading font-semibold uppercase tracking-[0.08em] text-oxford">
                    {group.classes}
                  </span>
                  <h3 className="font-heading text-xl font-semibold text-navy mt-1">
                    {group.tier}
                  </h3>
                </div>
                <div className="md:col-span-5">
                  <p className="text-sm sm:text-[15px] text-ink-secondary leading-relaxed">
                    {group.description}
                  </p>
                  <p className="text-xs text-ink-secondary mt-3">
                    <strong className="text-ink-primary font-medium">Subjects:</strong>{" "}
                    {subjects.map((s) => s.name).join(" • ")}
                  </p>
                </div>
                <div className="md:col-span-3 md:text-right">
                  <Link
                    href={group.href}
                    className="inline-flex items-center gap-1.5 text-sm font-heading font-medium text-navy hover:text-oxford border-b border-navy/30 hover:border-oxford pb-0.5 transition-colors"
                  >
                    <span>Apply for Admission</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. SCHOLARSHIP CAMPAIGN (Deep Navy Band with Gold Accent) */}
      <section className="py-16 md:py-24 bg-navy text-white">
        <div className="max-w-institutional mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-8">
              <div className="w-12 h-0.5 bg-enlight-gold mb-5" />
              <p className="text-xs font-heading font-semibold uppercase tracking-[0.14em] text-enlight-gold">
                Institutional Scholarship
              </p>
              <h2
                className="font-editorial font-medium text-white mt-2 leading-tight"
                style={{ fontSize: "clamp(1.85rem, 3.2vw, 2.5rem)" }}
              >
                {activeExam ? activeExam.title : "Scholarship Examination"}
              </h2>
              <p className="mt-4 text-base text-slate-300 leading-relaxed max-w-2xl">
                {activeExam
                  ? activeExam.short_description
                  : "Enlight Coaching Centre conducts periodic scholarship examinations for meritorious students of Classes VI–X."}
              </p>

              {activeExam && (
                <dl className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-6 pt-6 border-t border-navy-700 text-sm">
                  <div>
                    <dt className="text-xs text-slate-400">Eligibility</dt>
                    <dd className="font-medium text-white mt-1">
                      {activeExam.eligible_classes}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-400">Status</dt>
                    <dd className="font-medium text-enlight-gold mt-1">
                      {activeExam.status === "registration_open"
                        ? "Registration Open"
                        : "Registration Closed"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-400">Deadline</dt>
                    <dd className="font-medium text-white mt-1">
                      {activeExam.registration_deadline
                        ? formatDateIST(activeExam.registration_deadline)
                        : "Announced by Centre"}
                    </dd>
                  </div>
                </dl>
              )}

              <div className="mt-8">
                <Link
                  href="/scholarship"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded bg-enlight-gold hover:bg-yellow-400 text-navy text-sm font-heading font-semibold transition-colors duration-200"
                >
                  <span>
                    {activeExam?.status === "registration_open"
                      ? "Register for Scholarship Test"
                      : "View Scholarship Details"}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {popupSettings.poster_url && (
              <div className="lg:col-span-4 flex justify-center lg:justify-end">
                <div className="w-full max-w-xs border border-navy-700 bg-navy-900/40 p-2 rounded">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={popupSettings.poster_url}
                    alt={activeExam?.title || "Enlight Scholarship Notice"}
                    className="w-full h-auto object-contain rounded-sm"
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 5. BATCH SCHEDULE (Editorial Timetable) */}
      <section id="timings" className="py-16 md:py-24 bg-surface-ivory border-b border-surface-border">
        <div className="max-w-institutional mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-heading font-semibold uppercase tracking-[0.12em] text-oxford">
              Timetable
            </p>
            <h2
              className="font-editorial font-medium text-navy mt-2"
              style={{ fontSize: "clamp(1.75rem, 3vw, 2.35rem)" }}
            >
              Class Timings &amp; Batches
            </h2>
            <p className="text-sm sm:text-[15px] text-ink-secondary mt-2 leading-relaxed">
              Scheduled around school hours to support consistent daily study.
            </p>
          </div>

          <div className="bg-white border border-surface-border overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-surface-porcelain border-b border-surface-border text-xs font-heading uppercase tracking-wider text-ink-secondary">
                <tr>
                  <th className="px-6 py-4 font-semibold">Batch</th>
                  <th className="px-6 py-4 font-semibold">Classes</th>
                  <th className="px-6 py-4 font-semibold">Timing</th>
                  <th className="px-6 py-4 font-semibold">Days</th>
                  <th className="px-6 py-4 font-semibold text-right">Admission</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-border">
                {batches.map((batch) => {
                  const prog = programmes.find((p) => p.id === batch.programme_id);
                  return (
                    <tr key={batch.id} className="hover:bg-surface-porcelain/60 transition-colors">
                      <td className="px-6 py-5 font-heading font-semibold text-navy">
                        {batch.name}
                      </td>
                      <td className="px-6 py-5 text-ink-secondary">
                        {prog?.class_label || "Classes VI–X"}
                      </td>
                      <td className="px-6 py-5 font-medium text-oxford whitespace-nowrap">
                        {formatTime12h(batch.start_time)} – {formatTime12h(batch.end_time)}
                      </td>
                      <td className="px-6 py-5 text-ink-secondary">
                        {batch.class_days.join(", ")}
                      </td>
                      <td className="px-6 py-5 text-right whitespace-nowrap">
                        <Link
                          href="/admissions"
                          className="text-sm font-heading font-medium text-navy hover:text-oxford underline underline-offset-4"
                        >
                          Enquire
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 6. ABOUT ENLIGHT (Editorial Principles) */}
      <section className="py-16 md:py-24 bg-white border-b border-surface-border">
        <div className="max-w-institutional mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
            <div className="lg:col-span-5">
              <p className="text-xs font-heading font-semibold uppercase tracking-[0.12em] text-oxford">
                Our Philosophy
              </p>
              <h2
                className="font-editorial font-medium text-navy mt-2 leading-tight"
                style={{ fontSize: "clamp(1.75rem, 3vw, 2.35rem)" }}
              >
                {content.about.title}
              </h2>
              <p className="text-sm sm:text-[15px] text-ink-secondary mt-5 leading-[1.75]">
                {content.about.intro}
              </p>
              <p className="text-sm sm:text-[15px] text-ink-secondary mt-4 leading-[1.75]">
                {content.about.philosophy}
              </p>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-8">
              {content.about.pillars.map((pillar, idx) => (
                <div key={pillar.title} className="pt-5 border-t border-surface-border">
                  <span className="font-mono text-xs text-oxford">
                    0{idx + 1}
                  </span>
                  <h3 className="font-heading text-lg font-semibold text-navy mt-1.5">
                    {pillar.title}
                  </h3>
                  <p className="text-sm text-ink-secondary mt-2 leading-relaxed">
                    {pillar.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 7. MANAGING DIRECTOR (Formal Editorial Leadership Feature) */}
      <section className="py-16 md:py-24 bg-surface-porcelain border-b border-surface-border">
        <div className="max-w-institutional mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-16 items-center">
            <div className="md:col-span-4 flex justify-center md:justify-start">
              <div className="w-64 sm:w-72 aspect-[4/5] overflow-hidden border border-surface-border bg-white">
                <Image
                  src={content.director.photoUrl || "/images/director-murshidul.png"}
                  alt={`${content.director.name}, ${content.director.designation} of Enlight Coaching Centre`}
                  width={332}
                  height={416}
                  loading="eager"
                  className="w-full h-full object-cover object-top"
                />
              </div>
            </div>

            <div className="md:col-span-8">
              <p className="text-xs font-heading font-semibold uppercase tracking-[0.12em] text-oxford">
                Institutional Leadership
              </p>
              <h2
                className="font-editorial font-medium text-navy mt-2"
                style={{ fontSize: "clamp(1.75rem, 3vw, 2.25rem)" }}
              >
                {content.director.name}
              </h2>
              <p className="text-sm font-heading font-medium text-ink-secondary mt-1 mb-6">
                {content.director.designation}
              </p>
              <div className="space-y-4 text-sm sm:text-[15px] text-ink-primary leading-[1.75] max-w-2xl">
                <p>{content.director.bio}</p>
                <p className="text-ink-secondary">{content.director.vision}</p>
              </div>
              {content.director.quote && (
                <blockquote className="mt-6 pl-5 border-l-2 border-enlight-gold font-editorial italic text-base sm:text-lg text-navy max-w-xl">
                  &ldquo;{content.director.quote}&rdquo;
                </blockquote>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 8. ANNOUNCEMENTS (Institutional Publication Rows) */}
      <section className="py-16 md:py-24 bg-white border-b border-surface-border">
        <div className="max-w-institutional mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4 pb-8 border-b border-surface-border">
            <div>
              <p className="text-xs font-heading font-semibold uppercase tracking-[0.12em] text-oxford">
                Notice Board
              </p>
              <h2
                className="font-editorial font-medium text-navy mt-2"
                style={{ fontSize: "clamp(1.65rem, 2.8vw, 2.15rem)" }}
              >
                Institutional Announcements
              </h2>
            </div>
            <Link
              href="/announcements"
              className="text-sm font-heading font-medium text-oxford hover:text-navy inline-flex items-center gap-1"
            >
              <span>All Notices</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {announcements.length === 0 ? (
            <p className="py-8 text-sm text-ink-secondary">
              No active announcements at this time.
            </p>
          ) : (
            <div className="divide-y divide-surface-border">
              {announcements.slice(0, 4).map((ann) => (
                <article
                  key={ann.id}
                  className="py-6 grid grid-cols-1 md:grid-cols-12 gap-4 items-baseline"
                >
                  <div className="md:col-span-3 flex items-center gap-2 text-xs text-ink-secondary">
                    <Calendar className="w-3.5 h-3.5 text-oxford shrink-0" />
                    <time dateTime={ann.published_at}>
                      {formatDateIST(ann.published_at)}
                    </time>
                  </div>
                  <div className="md:col-span-7">
                    <h3 className="font-heading text-base font-semibold text-navy">
                      {ann.title}
                    </h3>
                    <p className="text-sm text-ink-secondary mt-1.5 leading-relaxed">
                      {ann.description}
                    </p>
                  </div>
                  <div className="md:col-span-2 md:text-right">
                    {ann.attachment_url ? (
                      <a
                        href={ann.attachment_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium text-oxford hover:text-navy underline"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>Attachment</span>
                      </a>
                    ) : (
                      <Link
                        href="/announcements"
                        className="text-xs font-medium text-oxford hover:text-navy"
                      >
                        Read notice →
                      </Link>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 9. CLOSING ADMISSIONS INVITATION */}
      <section className="py-16 md:py-24 bg-surface-ivory">
        <div className="max-w-institutional mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7">
              <p className="text-xs font-heading font-semibold uppercase tracking-[0.12em] text-oxford">
                Admissions &amp; Enquiries
              </p>
              <h2
                className="font-editorial font-medium text-navy mt-2"
                style={{ fontSize: "clamp(1.75rem, 3vw, 2.35rem)" }}
              >
                Begin your academic journey with Enlight.
              </h2>
              <p className="text-sm sm:text-[15px] text-ink-secondary mt-3 leading-relaxed max-w-xl">
                {content.admissions_status.note} Guardians may submit an admission application online or visit the centre office in Hailakandi.
              </p>
              <div className="mt-7 flex flex-col sm:flex-row gap-3.5">
                <Link
                  href="/admissions"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded bg-navy hover:bg-oxford text-white text-sm font-heading font-medium transition-colors duration-200"
                >
                  <span>Apply for Admission</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/contact"
                  className="inline-flex items-center justify-center px-6 py-3 rounded border border-surface-border bg-white hover:bg-surface-porcelain text-navy text-sm font-heading font-medium transition-colors duration-200"
                >
                  Contact &amp; Directions
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 lg:pl-10 lg:border-l border-surface-border space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-oxford shrink-0 mt-1" />
                <div>
                  <p className="font-heading font-semibold text-navy">Centre Address</p>
                  <p className="text-ink-secondary mt-0.5 leading-relaxed">
                    {institution.address}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-oxford shrink-0 mt-1" />
                <div>
                  <p className="font-heading font-semibold text-navy">Telephone</p>
                  <a
                    href={`tel:${institution.phone_primary.replace(/\s+/g, "")}`}
                    className="text-oxford hover:text-navy font-medium mt-0.5 inline-block"
                  >
                    {institution.phone_primary}
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
