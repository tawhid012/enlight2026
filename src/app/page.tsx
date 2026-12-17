import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Award,
  Bell,
  Calendar,
  Clock,
  MapPin,
  Phone,
  ShieldCheck,
} from "lucide-react";
import { getPublicSiteData } from "@/lib/repository";
import { PublicShell } from "@/components/public/PublicShell";
import { AcademicDirectory } from "@/components/public/AcademicDirectory";
import { ScholarshipPopup } from "@/components/public/ScholarshipPopup";
import { formatDateIST, formatTime12h } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const data = await getPublicSiteData();
  const { institution, programmes, subjects, batches, announcements, scholarshipExams, popupSettings, content } = data;

  const activeExam = scholarshipExams.find((e) => e.status === "registration_open") ?? scholarshipExams[0] ?? null;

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

      {/* 1. Hero Section — Typography-led, Institutional, Refined */}
      <section className="relative bg-white border-b border-surface-border overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-y-0 right-0 w-1/2 bg-surface-soft border-l border-surface-border hidden lg:block"
        />
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 text-xs font-medium text-enlight-blue mb-5">
                <span className="w-2 h-2 rounded-full bg-enlight-gold" />
                <span>{content.admissions_status.sessionLabel} • Hailakandi, Assam</span>
              </div>
              <h1 className="font-heading text-3xl sm:text-5xl font-semibold text-navy leading-[1.15] tracking-tight">
                {content.hero.headline}
              </h1>
              <p className="mt-5 text-base sm:text-lg text-ink-secondary leading-relaxed max-w-xl">
                {content.hero.description}
              </p>
              <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
                <Link
                  href="/academics"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-md bg-navy hover:bg-navy-700 text-white text-sm font-medium transition-colors"
                >
                  <span>{content.hero.primaryCta}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/admissions"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-md border border-surface-border bg-white hover:bg-surface-soft text-navy text-sm font-medium transition-colors"
                >
                  <span>{content.hero.secondaryCta}</span>
                </Link>
              </div>
            </div>

            {/* Structured Academic Summary Panel (No stock photos needed) */}
            <div className="lg:col-span-5">
              <div className="bg-white border border-surface-border rounded-lg p-6 sm:p-7 shadow-sm">
                <div className="flex items-center justify-between pb-4 border-b border-surface-border">
                  <span className="text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                    Academic Overview
                  </span>
                  <span className="text-xs font-medium text-navy bg-enlight-gold-soft px-2.5 py-0.5 rounded border border-enlight-gold/40">
                    Classes VI–X
                  </span>
                </div>
                <dl className="divide-y divide-surface-border text-sm mt-2">
                  <div className="py-3.5 flex justify-between gap-4">
                    <dt className="text-ink-secondary">Curricula</dt>
                    <dd className="font-medium text-navy text-right">CBSE &amp; ASSEB</dd>
                  </div>
                  <div className="py-3.5 flex justify-between gap-4">
                    <dt className="text-ink-secondary">Core Subjects</dt>
                    <dd className="font-medium text-navy text-right">
                      {subjects.map((s) => s.name).join(", ")}
                    </dd>
                  </div>
                  <div className="py-3.5 flex justify-between gap-4">
                    <dt className="text-ink-secondary">Batch Schedules</dt>
                    <dd className="font-medium text-navy text-right">
                      {batches.length > 0
                        ? batches
                            .slice(0, 2)
                            .map((b) => `${formatTime12h(b.start_time)}–${formatTime12h(b.end_time)}`)
                            .join(" / ")
                        : "Morning & Evening"}
                    </dd>
                  </div>
                  <div className="py-3.5 flex justify-between gap-4">
                    <dt className="text-ink-secondary">Admissions</dt>
                    <dd className="font-medium text-enlight-blue text-right">
                      {content.admissions_status.isOpen ? "Open for Enquiry" : "Closed"}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Academic Programmes Directory */}
      <section id="academics" className="py-16 sm:py-20 bg-surface-soft border-b border-surface-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-enlight-blue">
                Academic Programmes
              </span>
              <h2 className="font-heading text-2xl sm:text-3xl font-semibold text-navy mt-1">
                Structured Learning for Classes VI–X
              </h2>
            </div>
            <Link
              href="/academics"
              className="text-sm font-medium text-enlight-blue hover:text-navy inline-flex items-center gap-1"
            >
              <span>Full Academic Directory</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <AcademicDirectory
            programmes={programmes}
            subjects={subjects}
            batches={batches}
          />
        </div>
      </section>

      {/* 3. Class Timings Timetable */}
      <section id="timings" className="py-16 sm:py-20 bg-white border-b border-surface-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mb-10">
            <span className="text-xs font-semibold uppercase tracking-wider text-enlight-blue">
              Class Timings
            </span>
            <h2 className="font-heading text-2xl sm:text-3xl font-semibold text-navy mt-1">
              Batch Schedule
            </h2>
            <p className="text-sm text-ink-secondary mt-2">
              Batches are structured around school hours so students can maintain consistent daily study routines.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {batches.map((batch) => (
              <div
                key={batch.id}
                className="p-6 sm:p-8 rounded-lg border border-surface-border bg-surface-soft/50 flex flex-col justify-between gap-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-4 mb-3">
                    <h3 className="font-heading text-lg font-semibold text-navy">
                      {batch.name}
                    </h3>
                    <Clock className="w-5 h-5 text-enlight-blue shrink-0" />
                  </div>
                  <p className="text-2xl font-heading font-semibold text-enlight-blue">
                    {formatTime12h(batch.start_time)} – {formatTime12h(batch.end_time)}
                  </p>
                  <p className="text-xs text-ink-secondary mt-2">
                    Days: {batch.class_days.join(", ")}
                  </p>
                </div>
                <div className="pt-4 border-t border-surface-border flex items-center justify-between">
                  <span className="text-xs text-ink-secondary">
                    Classes VI–X • Small Batch Attention
                  </span>
                  <Link
                    href="/admissions"
                    className="text-sm font-medium text-navy hover:text-enlight-blue inline-flex items-center gap-1"
                  >
                    <span>Enquire</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. About Enlight & Managing Director */}
      <section className="py-16 sm:py-20 bg-surface-soft border-b border-surface-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-16">
          {/* Philosophy */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5">
              <span className="text-xs font-semibold uppercase tracking-wider text-enlight-blue">
                Our Philosophy
              </span>
              <h2 className="font-heading text-2xl sm:text-3xl font-semibold text-navy mt-1">
                {content.about.title}
              </h2>
              <p className="text-sm text-ink-secondary mt-4 leading-relaxed">
                {content.about.intro}
              </p>
              <p className="text-sm text-ink-secondary mt-3 leading-relaxed">
                {content.about.philosophy}
              </p>
            </div>
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {content.about.pillars.map((pillar) => (
                <div
                  key={pillar.title}
                  className="p-5 rounded-lg bg-white border border-surface-border"
                >
                  <ShieldCheck className="w-5 h-5 text-enlight-blue mb-3" />
                  <h3 className="font-heading text-base font-semibold text-navy mb-1.5">
                    {pillar.title}
                  </h3>
                  <p className="text-xs text-ink-secondary leading-relaxed">
                    {pillar.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Managing Director Editorial Block */}
          <div className="bg-white border border-surface-border rounded-lg p-6 sm:p-10">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
              <div className="md:col-span-4 flex justify-center">
                <div className="w-56 h-64 rounded-lg overflow-hidden border border-surface-border bg-surface-soft">
                  <Image
                    src={content.director.photoUrl || "/images/director-murshidul.png"}
                    alt={`${content.director.name}, ${content.director.designation} of Enlight Coaching Centre`}
                    width={332}
                    height={416}
                    className="w-full h-full object-cover object-top"
                  />
                </div>
              </div>
              <div className="md:col-span-8">
                <span className="text-xs font-semibold uppercase tracking-wider text-enlight-blue">
                  Institutional Leadership
                </span>
                <h2 className="font-heading text-2xl font-semibold text-navy mt-1">
                  {content.director.name}
                </h2>
                <p className="text-sm font-medium text-ink-secondary mb-4">
                  {content.director.designation}
                </p>
                <p className="text-sm text-ink-primary leading-relaxed mb-3">
                  {content.director.bio}
                </p>
                <p className="text-sm text-ink-secondary leading-relaxed mb-5">
                  {content.director.vision}
                </p>
                <blockquote className="pl-4 border-l-2 border-enlight-gold text-sm italic text-navy">
                  &ldquo;{content.director.quote}&rdquo;
                </blockquote>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Scholarship & Announcements */}
      <section className="py-16 sm:py-20 bg-white border-b border-surface-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-2 gap-10">
          {/* Scholarship Box */}
          <div className="border border-surface-border rounded-lg p-6 sm:p-8 bg-surface-soft/50 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-enlight-blue mb-2">
                <Award className="w-4 h-4 text-enlight-gold" />
                <span>Scholarship Examination</span>
              </div>
              {activeExam ? (
                <>
                  <h2 className="font-heading text-2xl font-semibold text-navy">
                    {activeExam.title}
                  </h2>
                  <p className="text-sm text-ink-secondary mt-3 leading-relaxed">
                    {activeExam.short_description}
                  </p>
                  <dl className="mt-5 space-y-2 text-sm border-t border-surface-border pt-4">
                    <div className="flex justify-between gap-4">
                      <dt className="text-ink-secondary">Eligibility</dt>
                      <dd className="font-medium text-navy">{activeExam.eligible_classes}</dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-ink-secondary">Registration Status</dt>
                      <dd className="font-medium text-enlight-blue">
                        {activeExam.status === "registration_open"
                          ? "Open"
                          : "Closed"}
                      </dd>
                    </div>
                    {activeExam.registration_deadline && (
                      <div className="flex justify-between gap-4">
                        <dt className="text-ink-secondary">Deadline</dt>
                        <dd className="font-medium text-navy">
                          {formatDateIST(activeExam.registration_deadline)}
                        </dd>
                      </div>
                    )}
                  </dl>
                </>
              ) : (
                <>
                  <h2 className="font-heading text-2xl font-semibold text-navy">
                    Scholarship Programmes
                  </h2>
                  <p className="text-sm text-ink-secondary mt-3">
                    No scholarship examination is currently accepting applications. Upcoming examination announcements will be published here.
                  </p>
                </>
              )}
            </div>
            <div className="mt-6 pt-4 border-t border-surface-border">
              <Link
                href="/scholarship"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-navy hover:bg-navy-700 text-white text-sm font-medium transition-colors"
              >
                <span>
                  {activeExam?.status === "registration_open"
                    ? "View Details & Register"
                    : "Scholarship Information"}
                </span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Announcements Notice Board */}
          <div className="border border-surface-border rounded-lg p-6 sm:p-8 bg-white flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-4 mb-4">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-enlight-blue">
                  <Bell className="w-4 h-4 text-enlight-blue" />
                  <span>Institutional Notice Board</span>
                </div>
                <Link
                  href="/announcements"
                  className="text-xs font-medium text-enlight-blue hover:text-navy"
                >
                  View all
                </Link>
              </div>
              {announcements.length === 0 ? (
                <p className="text-sm text-ink-secondary py-6">
                  No active announcements at this time.
                </p>
              ) : (
                <div className="divide-y divide-surface-border">
                  {announcements.slice(0, 3).map((ann) => (
                    <article key={ann.id} className="py-4 first:pt-0 last:pb-0">
                      <div className="flex items-center gap-2 text-xs text-ink-secondary mb-1">
                        <Calendar className="w-3.5 h-3.5" />
                        <time dateTime={ann.published_at}>
                          {formatDateIST(ann.published_at)}
                        </time>
                      </div>
                      <h3 className="font-heading text-base font-semibold text-navy">
                        {ann.title}
                      </h3>
                      <p className="text-sm text-ink-secondary mt-1 line-clamp-2">
                        {ann.description}
                      </p>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 6. Contact & Location Strip */}
      <section className="py-16 bg-surface-soft">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="bg-white border border-surface-border rounded-lg p-6 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="space-y-3 max-w-xl">
              <span className="text-xs font-semibold uppercase tracking-wider text-enlight-blue">
                Visit Our Centre
              </span>
              <h2 className="font-heading text-2xl font-semibold text-navy">
                Enquiries &amp; Admissions Office
              </h2>
              <p className="text-sm text-ink-secondary flex items-start gap-2">
                <MapPin className="w-4 h-4 text-enlight-blue shrink-0 mt-0.5" />
                <span>{institution.address}</span>
              </p>
              <p className="text-sm text-ink-secondary flex items-center gap-2">
                <Phone className="w-4 h-4 text-enlight-blue shrink-0" />
                <a
                  href={`tel:${institution.phone_primary.replace(/\s+/g, "")}`}
                  className="font-medium text-navy hover:text-enlight-blue"
                >
                  {institution.phone_primary}
                </a>
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 shrink-0">
              <Link
                href="/admissions"
                className="px-5 py-2.5 rounded-md bg-navy hover:bg-navy-700 text-white text-sm font-medium text-center transition-colors"
              >
                Apply for Admission
              </Link>
              <Link
                href="/contact"
                className="px-5 py-2.5 rounded-md border border-surface-border hover:bg-surface-soft text-navy text-sm font-medium text-center transition-colors"
              >
                Contact &amp; Directions
              </Link>
            </div>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
