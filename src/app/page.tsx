import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  FileText,
  MapPin,
  Phone,
  ShieldCheck,
  Target,
  Users,
} from "lucide-react";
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

  const pillarIcons = [BookOpen, Target, Users, ShieldCheck];

  return (
    <PublicShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <ScholarshipPopup settings={popupSettings} exams={scholarshipExams} />

      {/* 1. HERO: Admissions Campaign with Custom Royal Blue & Yellow Graphic Composition */}
      <section className="relative bg-white border-b border-surface-border overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-dots-pattern opacity-35 pointer-events-none"
        />
        <div className="relative max-w-institutional mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Side: Admissions Campaign Copy */}
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-royal-light border border-blue-200 text-royal text-xs font-heading font-bold uppercase tracking-wider mb-5">
                <span className="w-2 h-2 rounded-full bg-enlight-gold-deep" />
                <span>{content.admissions_status.sessionLabel} • Hailakandi</span>
              </div>

              <h1
                className="font-heading font-extrabold text-navy leading-[1.06] tracking-tight uppercase"
                style={{ fontSize: "clamp(2.25rem, 4.4vw, 3.5rem)" }}
              >
                Admission
                <span className="block text-royal">Open</span>
              </h1>

              <div className="mt-3 inline-block bg-enlight-gold px-3.5 py-1.5 rounded">
                <p className="font-heading font-bold text-navy text-sm sm:text-base">
                  {content.admissions_status.isOpen
                    ? "Now Open for Registrations — Classes VI to X"
                    : content.admissions_status.note}
                </p>
              </div>

              <p className="mt-5 font-heading font-bold text-xs sm:text-sm uppercase tracking-wider text-navy/80">
                CBSE &amp; ASSEB &nbsp;|&nbsp;{" "}
                {subjects.map((s) => s.name).join(" • ")}
              </p>

              <p className="mt-3 text-sm sm:text-base text-ink-secondary leading-relaxed max-w-lg">
                {content.hero.description}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3.5">
                <Link
                  href="/admissions"
                  className="inline-flex items-center justify-center gap-2 px-7 py-3 rounded-full bg-royal hover:bg-navy text-white text-sm font-heading font-bold shadow-md transition-colors duration-200"
                >
                  <span>Enroll Now</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/academics"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full border border-surface-border bg-white hover:bg-surface-soft text-navy text-sm font-heading font-semibold transition-colors duration-200"
                >
                  <span>Explore Programmes</span>
                </Link>
              </div>

              {/* Direct Contact Strip */}
              <div className="mt-7 pt-5 border-t border-surface-border flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-ink-secondary">
                <a
                  href={`tel:${institution.phone_primary.replace(/\s+/g, "")}`}
                  className="inline-flex items-center gap-1.5 text-navy hover:text-royal font-semibold"
                >
                  <Phone className="w-3.5 h-3.5 text-royal" />
                  <span>{institution.phone_primary}</span>
                </a>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-royal" />
                  <span>Bhatirkupa Part One, Hailakandi</span>
                </span>
              </div>
            </div>

            {/* Right Side: Custom Branded Graphic Composition (No stock portraits) */}
            <div className="lg:col-span-6 flex justify-center">
              <div className="relative w-full max-w-md sm:max-w-lg py-6 px-4">
                {/* Decorative Yellow Accent Ring */}
                <div
                  aria-hidden="true"
                  className="absolute inset-4 rounded-[42%_58%_54%_46%/46%_42%_58%_54%] bg-enlight-gold/85 translate-x-2 translate-y-2"
                />

                {/* Main Royal Blue Organic Graphic Emblem */}
                <div className="relative rounded-[44%_56%_52%_48%/48%_44%_56%_52%] bg-gradient-to-br from-royal to-navy text-white p-8 sm:p-10 shadow-xl border-4 border-white">
                  <div className="flex flex-col items-center text-center">
                    <div className="w-20 h-20 rounded-full bg-white p-1.5 shadow-md mb-4 flex items-center justify-center">
                      <Image
                        src={institution.logo_url || "/images/enlight-logo.png"}
                        alt={`${institution.institution_name} Crest`}
                        width={72}
                        height={72}
                        className="w-full h-full rounded-full object-cover"
                        priority
                      />
                    </div>
                    <span className="text-[11px] font-heading font-bold uppercase tracking-[0.18em] text-enlight-gold">
                      Enlight Coaching Centre
                    </span>
                    <p className="font-heading font-extrabold text-2xl sm:text-3xl mt-1 tracking-tight">
                      Classes VI – X
                    </p>
                    <p className="text-xs sm:text-sm text-blue-100 mt-1.5 max-w-xs">
                      Concept-Based Learning • Small Batches • Regular Assessments
                    </p>

                    <div className="mt-5 grid grid-cols-2 gap-2.5 w-full max-w-xs text-left">
                      <div className="bg-white/10 border border-white/15 rounded-lg px-3 py-2">
                        <span className="block text-[10px] uppercase tracking-wider text-enlight-gold font-bold">
                          Morning
                        </span>
                        <span className="text-xs font-semibold text-white">
                          7:00 – 9:00 AM
                        </span>
                      </div>
                      <div className="bg-white/10 border border-white/15 rounded-lg px-3 py-2">
                        <span className="block text-[10px] uppercase tracking-wider text-enlight-gold font-bold">
                          Evening
                        </span>
                        <span className="text-xs font-semibold text-white">
                          3:00 – 5:00 PM
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Floating Campaign Callout Badge */}
                {activeExam?.status === "registration_open" && (
                  <Link
                    href="/scholarship"
                    className="absolute top-2 right-0 sm:-right-2 bg-white border-2 border-navy rounded-xl px-4 py-2.5 shadow-lg hover:-translate-y-0.5 transition-transform"
                  >
                    <span className="block text-[10px] font-heading font-bold uppercase tracking-wider text-royal">
                      Flagship Exam
                    </span>
                    <span className="block font-heading font-extrabold text-sm text-navy">
                      {activeExam.title}
                    </span>
                  </Link>
                )}

                {/* Floating Bottom-Left Pill */}
                <div className="absolute bottom-2 left-2 sm:left-0 bg-navy text-white border-2 border-white rounded-full px-4 py-2 shadow-lg flex items-center gap-2 text-xs font-heading font-semibold">
                  <CheckCircle2 className="w-4 h-4 text-enlight-gold" />
                  <span>CBSE &amp; ASSEB Focused</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. WELCOME & INSTITUTIONAL PHILOSOPHY */}
      <section className="py-14 md:py-16 bg-surface-soft border-b border-surface-border">
        <div className="max-w-institutional mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs font-heading font-bold uppercase tracking-widest text-royal">
              Welcome to Enlight
            </span>
            <h2
              className="font-heading font-bold text-navy mt-1.5"
              style={{ fontSize: "clamp(1.65rem, 2.8vw, 2.2rem)" }}
            >
              {content.about.title}
            </h2>
            <p className="text-sm sm:text-base text-ink-secondary mt-3 leading-relaxed">
              {content.about.intro}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {content.about.pillars.map((pillar, idx) => {
              const Icon = pillarIcons[idx % pillarIcons.length];
              return (
                <div
                  key={pillar.title}
                  className="bg-white rounded-xl border border-surface-border p-5 shadow-sm"
                >
                  <div className="w-10 h-10 rounded-lg bg-royal-light text-royal flex items-center justify-center mb-3.5">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-heading font-bold text-navy text-base">
                    {pillar.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-ink-secondary mt-1.5 leading-relaxed">
                    {pillar.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. PURPOSE-BUILT ACADEMIC PROGRAMME CARDS (Classes VI - X) */}
      <section id="academics" className="py-14 md:py-20 bg-white border-b border-surface-border">
        <div className="max-w-institutional mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-heading font-bold uppercase tracking-widest text-royal">
              Academic Programmes
            </span>
            <h2
              className="font-heading font-bold text-navy mt-1.5"
              style={{ fontSize: "clamp(1.75rem, 3vw, 2.35rem)" }}
            >
              Courses Offered (Classes VI–X)
            </h2>
            <p className="text-sm sm:text-base text-ink-secondary mt-2.5">
              Structured class-wise batches with dedicated coverage of core school subjects.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {programmes.map((prog) => {
              const progSubjects = prog.subject_ids?.length
                ? subjects.filter((s) => prog.subject_ids!.includes(s.id))
                : subjects;
              const isBoardClass = prog.class_code === "X" || prog.class_code === "IX";

              return (
                <article
                  key={prog.id}
                  className="bg-white rounded-xl border border-surface-border shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between overflow-hidden"
                >
                  <div>
                    {/* Royal Blue Card Header Band */}
                    <div className="bg-navy px-5 py-3.5 flex items-center justify-between gap-2">
                      <h3 className="font-heading font-bold text-white text-base tracking-wide uppercase">
                        {prog.class_label}
                      </h3>
                      {isBoardClass && (
                        <span className="px-2 py-0.5 rounded bg-enlight-gold text-navy text-[10px] font-heading font-bold uppercase tracking-wider">
                          {prog.class_code === "X" ? "Board Prep" : "Board Foundation"}
                        </span>
                      )}
                    </div>

                    <div className="p-5 sm:p-6">
                      <p className="text-xs sm:text-sm text-ink-secondary leading-relaxed mb-4">
                        {prog.description}
                      </p>
                      <p className="text-[11px] font-heading font-bold uppercase tracking-wider text-royal mb-2">
                        Core Subjects
                      </p>
                      <ul className="space-y-1.5 text-xs sm:text-sm text-ink-primary">
                        {progSubjects.map((sub) => (
                          <li key={sub.id} className="flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-enlight-gold-deep shrink-0" />
                            <span>{sub.name}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="px-5 pb-5 pt-2 flex items-center justify-between gap-3">
                    <Link
                      href={`/admissions?class=${encodeURIComponent(prog.class_label)}`}
                      className="w-full py-2.5 px-4 rounded-full bg-royal hover:bg-navy text-white text-xs sm:text-sm font-heading font-semibold text-center transition-colors"
                    >
                      Apply for {prog.class_label}
                    </Link>
                  </div>
                </article>
              );
            })}

            {/* Directory Explorer Card */}
            <div className="bg-surface-soft rounded-xl border-2 border-dashed border-blue-200 p-6 flex flex-col justify-center items-center text-center">
              <BookOpen className="w-8 h-8 text-royal mb-3" />
              <h3 className="font-heading font-bold text-navy text-base">
                Compare Subjects &amp; Batches
              </h3>
              <p className="text-xs text-ink-secondary mt-1.5 mb-5 max-w-xs">
                View the interactive class-by-class syllabus overview and active batch schedules.
              </p>
              <Link
                href="/academics"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white border border-surface-border hover:border-royal text-navy text-xs font-heading font-bold transition-colors"
              >
                <span>Open Academic Directory</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 4. FLAGSHIP SCHOLARSHIP CAMPAIGN */}
      <section className="py-14 md:py-20 bg-gradient-to-br from-navy via-navy to-royal text-white">
        <div className="max-w-institutional mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-enlight-gold text-navy text-xs font-heading font-bold uppercase tracking-wider mb-4">
                <Award className="w-3.5 h-3.5" />
                <span>Flagship Scholarship Campaign</span>
              </div>
              <h2
                className="font-heading font-extrabold text-white leading-tight"
                style={{ fontSize: "clamp(1.75rem, 3.2vw, 2.5rem)" }}
              >
                {activeExam ? activeExam.title : "Enlight Scholarship Examination"}
              </h2>
              <p className="mt-3 text-sm sm:text-base text-blue-100 leading-relaxed max-w-xl">
                {activeExam
                  ? activeExam.short_description
                  : "Enlight Coaching Centre conducts periodic scholarship examinations for meritorious students of Classes VI–X."}
              </p>

              {activeExam && (
                <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="bg-white/10 border border-white/15 rounded-lg p-3.5">
                    <span className="block text-[11px] uppercase tracking-wider text-enlight-gold font-bold">
                      Eligibility
                    </span>
                    <span className="text-sm font-semibold text-white mt-0.5 block">
                      {activeExam.eligible_classes}
                    </span>
                  </div>
                  <div className="bg-white/10 border border-white/15 rounded-lg p-3.5">
                    <span className="block text-[11px] uppercase tracking-wider text-enlight-gold font-bold">
                      Status
                    </span>
                    <span className="text-sm font-semibold text-white mt-0.5 block">
                      {activeExam.status === "registration_open"
                        ? "Registration Open"
                        : "Registration Closed"}
                    </span>
                  </div>
                  <div className="bg-white/10 border border-white/15 rounded-lg p-3.5">
                    <span className="block text-[11px] uppercase tracking-wider text-enlight-gold font-bold">
                      Deadline
                    </span>
                    <span className="text-sm font-semibold text-white mt-0.5 block">
                      {activeExam.registration_deadline
                        ? formatDateIST(activeExam.registration_deadline)
                        : "Announced by Centre"}
                    </span>
                  </div>
                </div>
              )}

              <div className="mt-7 flex flex-wrap gap-3.5">
                <Link
                  href="/scholarship"
                  className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-enlight-gold hover:bg-yellow-300 text-navy text-sm font-heading font-bold shadow-md transition-colors"
                >
                  <span>
                    {activeExam?.status === "registration_open"
                      ? "Register for Scholarship"
                      : "View Scholarship Details"}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {popupSettings.poster_url && (
              <div className="lg:col-span-5 flex justify-center lg:justify-end">
                <div className="w-full max-w-xs bg-white p-2 rounded-xl shadow-2xl">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={popupSettings.poster_url}
                    alt={activeExam?.title || "Enlight Scholarship Notice"}
                    className="w-full h-auto object-contain rounded-lg"
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 5. BATCH TIMINGS & SCHEDULE */}
      <section id="timings" className="py-14 md:py-20 bg-surface-soft border-b border-surface-border">
        <div className="max-w-institutional mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs font-heading font-bold uppercase tracking-widest text-royal">
              Daily Schedule
            </span>
            <h2
              className="font-heading font-bold text-navy mt-1.5"
              style={{ fontSize: "clamp(1.65rem, 2.8vw, 2.2rem)" }}
            >
              Class Timings &amp; Batches
            </h2>
            <p className="text-sm text-ink-secondary mt-2">
              Convenient morning and evening batches designed around school hours.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {batches.map((batch) => {
              const prog = programmes.find((p) => p.id === batch.programme_id);
              return (
                <div
                  key={batch.id}
                  className="bg-white rounded-xl border border-surface-border shadow-sm overflow-hidden flex flex-col justify-between"
                >
                  <div className="bg-royal px-6 py-3.5 flex items-center justify-between text-white">
                    <h3 className="font-heading font-bold text-base">
                      {batch.name}
                    </h3>
                    <Clock className="w-4 h-4 text-enlight-gold shrink-0" />
                  </div>
                  <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <p className="font-heading font-extrabold text-2xl text-navy">
                        {formatTime12h(batch.start_time)} – {formatTime12h(batch.end_time)}
                      </p>
                      <p className="text-xs text-ink-secondary mt-1">
                        {prog?.class_label || "Classes VI–X"} • {batch.class_days.join(", ")}
                      </p>
                    </div>
                    <Link
                      href="/admissions"
                      className="inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-navy hover:bg-royal text-white text-xs font-heading font-semibold transition-colors shrink-0"
                    >
                      Enquire
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. MANAGING DIRECTOR LEADERSHIP */}
      <section className="py-14 md:py-20 bg-white border-b border-surface-border">
        <div className="max-w-institutional mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-surface-soft rounded-2xl border border-surface-border p-6 sm:p-10 grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="md:col-span-4 flex justify-center">
              <div className="w-60 sm:w-64 aspect-[4/5] rounded-xl overflow-hidden border-4 border-white shadow-md bg-white">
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
              <span className="inline-block px-3 py-1 rounded-full bg-royal-light text-royal text-xs font-heading font-bold uppercase tracking-wider mb-3">
                Leadership
              </span>
              <h2
                className="font-heading font-bold text-navy"
                style={{ fontSize: "clamp(1.65rem, 2.8vw, 2.15rem)" }}
              >
                {content.director.name}
              </h2>
              <p className="text-sm font-heading font-semibold text-royal mt-0.5 mb-4">
                {content.director.designation}
              </p>
              <p className="text-sm sm:text-base text-ink-primary leading-relaxed mb-3">
                {content.director.bio}
              </p>
              <p className="text-sm text-ink-secondary leading-relaxed mb-5">
                {content.director.vision}
              </p>
              {content.director.quote && (
                <blockquote className="pl-4 border-l-4 border-enlight-gold text-sm sm:text-base font-medium italic text-navy">
                  &ldquo;{content.director.quote}&rdquo;
                </blockquote>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 7. ANNOUNCEMENTS & ADMISSIONS CTA */}
      <section className="py-14 md:py-20 bg-surface-soft">
        <div className="max-w-institutional mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Notice Board */}
          <div className="lg:col-span-7 bg-white rounded-xl border border-surface-border shadow-sm p-6 sm:p-8">
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-surface-border">
              <h2 className="font-heading font-bold text-xl text-navy">
                Latest Announcements
              </h2>
              <Link
                href="/announcements"
                className="text-xs font-heading font-bold text-royal hover:text-navy"
              >
                View All →
              </Link>
            </div>
            {announcements.length === 0 ? (
              <p className="py-6 text-sm text-ink-secondary">
                No active announcements at this time.
              </p>
            ) : (
              <div className="divide-y divide-surface-border">
                {announcements.slice(0, 3).map((ann) => (
                  <article key={ann.id} className="py-4 first:pt-4 last:pb-0">
                    <div className="flex items-center gap-2 text-xs text-royal font-semibold mb-1">
                      <Calendar className="w-3.5 h-3.5" />
                      <time dateTime={ann.published_at}>
                        {formatDateIST(ann.published_at)}
                      </time>
                    </div>
                    <h3 className="font-heading font-bold text-base text-navy">
                      {ann.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-ink-secondary mt-1 leading-relaxed">
                      {ann.description}
                    </p>
                    {ann.attachment_url && (
                      <a
                        href={ann.attachment_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-royal underline"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>View Attachment</span>
                      </a>
                    )}
                  </article>
                ))}
              </div>
            )}
          </div>

          {/* Admissions & Contact Card */}
          <div className="lg:col-span-5 bg-navy text-white rounded-xl p-6 sm:p-8 shadow-md">
            <span className="inline-block px-3 py-1 rounded-full bg-enlight-gold text-navy text-[11px] font-heading font-bold uppercase tracking-wider mb-4">
              Admissions Open
            </span>
            <h2 className="font-heading font-bold text-2xl text-white">
              Ready to Enroll at Enlight?
            </h2>
            <p className="text-sm text-blue-100 mt-2.5 leading-relaxed">
              {content.admissions_status.note}
            </p>
            <div className="mt-5 space-y-2.5 text-sm text-blue-100">
              <p className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-enlight-gold shrink-0 mt-0.5" />
                <span>{institution.address}</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-enlight-gold shrink-0" />
                <a
                  href={`tel:${institution.phone_primary.replace(/\s+/g, "")}`}
                  className="font-semibold text-white hover:text-enlight-gold"
                >
                  {institution.phone_primary}
                </a>
              </p>
            </div>
            <div className="mt-6 flex flex-col sm:flex-row gap-3">
              <Link
                href="/admissions"
                className="flex-1 py-2.5 px-5 rounded-full bg-enlight-gold hover:bg-yellow-300 text-navy text-sm font-heading font-bold text-center transition-colors"
              >
                Apply Now
              </Link>
              <Link
                href="/contact"
                className="flex-1 py-2.5 px-5 rounded-full border border-white/25 hover:bg-white/10 text-white text-sm font-heading font-semibold text-center transition-colors"
              >
                Contact Us
              </Link>
            </div>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
