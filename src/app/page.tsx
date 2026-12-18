import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Award,
  BookOpen,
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

export const revalidate = 60;

export default async function HomePage() {
  const data = await getPublicSiteData();
  const {
    institution,
    programmes,
    streams,
    streamSubjects,
    subjects,
    batches,
    announcements,
    scholarshipExams,
    popupSettings,
    content,
  } = data;

  const juniorProgrammes = programmes.filter((p) =>
    ["VI", "VII", "VIII", "IX", "X"].includes(p.class_code)
  );
  const seniorProgrammes = programmes.filter((p) =>
    ["XI", "XII"].includes(p.class_code)
  );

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
                    ? "Now Open for Registrations — Classes VI to XII"
                    : content.admissions_status.note}
                </p>
              </div>

              <p className="mt-5 font-heading font-bold text-xs sm:text-sm uppercase tracking-wider text-navy/80">
                CBSE, ASSEB &amp; Senior Secondary &nbsp;|&nbsp; Foundation to Class XII
              </p>

              <p className="mt-3 text-sm sm:text-base text-ink-secondary leading-relaxed max-w-lg">
                {content.hero.description}
              </p>

              <div className="mt-7 flex flex-col sm:flex-row sm:items-center gap-3">
                <Link
                  href="/admissions"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3 rounded-full bg-royal hover:bg-navy text-white text-sm font-heading font-bold shadow-md transition-colors duration-200"
                >
                  <span>Enroll Now</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/academics"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full border border-surface-border bg-white hover:bg-surface-soft text-navy text-sm font-heading font-semibold transition-colors duration-200"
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
                  <MapPin className="w-3.5 h-3.5 text-royal shrink-0" />
                  <span className="truncate max-w-xs">{institution.address}</span>
                </span>
              </div>
            </div>

            {/* Right Side: Custom Branded Graphic Composition */}
            <div className="lg:col-span-6 flex justify-center">
              <div className="relative w-full max-w-md sm:max-w-lg py-8 px-3 sm:px-4">
                <div
                  aria-hidden="true"
                  className="absolute inset-3 sm:inset-4 rounded-[42%_58%_54%_46%/46%_42%_58%_54%] bg-enlight-gold/85 translate-x-1.5 translate-y-1.5 sm:translate-x-2 sm:translate-y-2"
                />

                <div className="relative rounded-[44%_56%_52%_48%/48%_44%_56%_52%] bg-gradient-to-br from-royal to-navy text-white px-7 pt-7 pb-11 sm:p-10 shadow-xl border-4 border-white">
                  <div className="flex flex-col items-center text-center">
                    <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-white p-1.5 shadow-md mb-3.5 sm:mb-4 flex items-center justify-center">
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
                      Classes VI – XII
                    </p>
                    <p className="text-xs sm:text-sm text-blue-100 mt-1.5 max-w-xs">
                      Concept-Based Learning • Small Batches • Regular Assessments
                    </p>

                    <div className="mt-4 sm:mt-5 grid grid-cols-2 gap-2 sm:gap-2.5 w-full max-w-[250px] sm:max-w-xs text-left">
                      {batches.slice(0, 2).map((b) => (
                        <div key={b.id} className="bg-white/10 border border-white/15 rounded-lg px-2 py-1.5 sm:px-3 sm:py-2">
                          <span className="block text-[9.5px] sm:text-[10px] uppercase tracking-wider text-enlight-gold font-bold truncate">
                            {b.name.split(" ")[0]}
                          </span>
                          <span className="text-[10.5px] sm:text-xs font-semibold text-white whitespace-nowrap">
                            {formatTime12h(b.start_time)} – {formatTime12h(b.end_time)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {activeExam?.status === "registration_open" && (
                  <Link
                    href="/scholarship"
                    className="absolute top-0 right-1 sm:-right-2 bg-white border-2 border-navy rounded-xl px-3.5 py-2 shadow-lg hover:-translate-y-0.5 transition-transform"
                  >
                    <span className="block text-[10px] font-heading font-bold uppercase tracking-wider text-royal">
                      Flagship Exam
                    </span>
                    <span className="block font-heading font-extrabold text-xs sm:text-sm text-navy">
                      {activeExam.title}
                    </span>
                  </Link>
                )}

                <div className="absolute bottom-1 left-2 sm:bottom-0 sm:left-0 bg-navy text-white border-2 border-white rounded-full px-3.5 py-1.5 sm:px-4 sm:py-2 shadow-lg flex items-center gap-2 text-xs font-heading font-semibold">
                  <CheckCircle2 className="w-4 h-4 text-enlight-gold shrink-0" />
                  <span>CBSE &amp; ASSEB Focused</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. WELCOME & INSTITUTIONAL PHILOSOPHY (Branded Pillar Cards) */}
      <section className="relative py-12 sm:py-16 md:py-20 bg-surface-soft border-b border-surface-border overflow-hidden">
        <div className="relative max-w-institutional mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-12">
            <span className="inline-block px-3.5 py-1 rounded-full bg-navy text-enlight-gold text-[11px] font-heading font-bold uppercase tracking-widest mb-3">
              Welcome to Enlight
            </span>
            <h2
              className="font-heading font-extrabold text-navy"
              style={{ fontSize: "clamp(1.75rem, 3vw, 2.35rem)" }}
            >
              {content.about.title}
            </h2>
            <p className="text-sm sm:text-base text-ink-secondary mt-3 leading-relaxed">
              {content.about.intro}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {content.about.pillars.map((pillar, idx) => {
              const Icon = pillarIcons[idx % pillarIcons.length];
              return (
                <div
                  key={pillar.title}
                  className="relative bg-white rounded-2xl border border-surface-border p-4 sm:p-6 shadow-sm hover:shadow-md transition-shadow overflow-hidden"
                >
                  <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-navy via-royal to-enlight-gold" />
                  <div className="flex items-center justify-between mb-4 pt-1">
                    <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-royal to-navy text-white flex items-center justify-center shadow-sm">
                      <Icon className="w-5 h-5 text-enlight-gold" />
                    </div>
                    <span className="font-heading font-extrabold text-2xl text-navy/10">
                      0{idx + 1}
                    </span>
                  </div>
                  <h3 className="font-heading font-bold text-navy text-base">
                    {pillar.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-ink-secondary mt-2 leading-relaxed">
                    {pillar.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. PURPOSE-BUILT ACADEMIC PROGRAMME CARDS (Classes VI - X) */}
      <section id="academics" className="relative py-12 sm:py-16 md:py-20 bg-white border-b border-surface-border overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-dots-pattern opacity-20 pointer-events-none"
        />
        <div className="relative max-w-institutional mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-12">
            <span className="inline-block px-3.5 py-1 rounded-full bg-royal-light border border-blue-200 text-royal text-[11px] font-heading font-bold uppercase tracking-widest mb-3">
              Academic Programmes
            </span>
            <h2
              className="font-heading font-extrabold text-navy"
              style={{ fontSize: "clamp(1.75rem, 3vw, 2.4rem)" }}
            >
              Courses Offered (Classes VI–XII)
            </h2>
            <p className="text-sm sm:text-base text-ink-secondary mt-2.5">
              Foundation (VI–VIII), Secondary (IX), Board Preparation (X), and Senior Secondary (XI–XII).
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {juniorProgrammes.map((prog) => {
              const progSubjects = prog.subject_ids?.length
                ? subjects.filter((s) => prog.subject_ids!.includes(s.id))
                : subjects.filter((s) => ["ENG", "EGR", "MATH", "SCI", "SST"].includes(s.code));
              const isBoardClass = prog.class_code === "X" || prog.class_code === "IX";
              const tierBadge =
                prog.class_code === "X"
                  ? "Board Prep"
                  : prog.class_code === "IX"
                  ? "Secondary"
                  : "Foundation";

              return (
                <article
                  key={prog.id}
                  className="group bg-white rounded-2xl border border-surface-border shadow-md hover:shadow-xl transition-all duration-200 flex flex-col justify-between overflow-hidden"
                >
                  <div>
                    {/* Rich Royal Blue Gradient Header with Gold Class Medallion */}
                    <div className="bg-gradient-to-r from-navy to-royal px-5 py-4 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="w-9 h-9 rounded-full bg-enlight-gold text-navy font-heading font-extrabold text-sm flex items-center justify-center shadow-sm">
                          {prog.class_code}
                        </span>
                        <h3 className="font-heading font-bold text-white text-base tracking-wide uppercase">
                          {prog.class_label}
                        </h3>
                      </div>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-heading font-bold uppercase tracking-wider ${
                          isBoardClass
                            ? "bg-white/15 border border-white/25 text-enlight-gold"
                            : "bg-white/10 text-blue-100"
                        }`}
                      >
                        {tierBadge}
                      </span>
                    </div>

                    <div className="p-5 sm:p-6">
                      <p className="text-xs sm:text-sm text-ink-secondary leading-relaxed mb-4">
                        {prog.description}
                      </p>
                      <p className="text-[11px] font-heading font-bold uppercase tracking-wider text-royal mb-2.5">
                        Core Subjects
                      </p>
                      <ul className="grid grid-cols-2 sm:grid-cols-1 gap-x-3 gap-y-1.5 text-xs sm:text-sm text-ink-primary">
                        {progSubjects.map((sub) => (
                          <li key={sub.id} className="flex items-center gap-1.5 sm:gap-2 min-w-0">
                            <CheckCircle2 className="w-3.5 h-3.5 text-royal shrink-0" />
                            <span className="truncate">{sub.name}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="px-6 pb-6 pt-2">
                    <Link
                      href={`/admissions?class=${encodeURIComponent(prog.class_label)}`}
                      className="w-full py-2.5 px-4 rounded-full bg-royal group-hover:bg-navy text-white text-xs sm:text-sm font-heading font-bold text-center inline-flex items-center justify-center gap-1.5 transition-colors shadow-sm"
                    >
                      <span>Apply for {prog.class_label}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </article>
              );
            })}

            {/* Bespoke Royal Blue Directory Card */}
            <div className="relative bg-gradient-to-br from-navy to-royal text-white rounded-2xl p-7 shadow-md flex flex-col justify-between overflow-hidden">
              <div className="relative z-10">
                <span className="inline-block px-3 py-1 rounded-full bg-enlight-gold text-navy text-[10px] font-heading font-bold uppercase tracking-wider mb-4">
                  Full Syllabus View
                </span>
                <h3 className="font-heading font-extrabold text-xl text-white">
                  Compare Classes VI–XII
                </h3>
                <p className="text-xs sm:text-sm text-blue-100 mt-2 leading-relaxed">
                  Explore the interactive class-by-class curriculum directory and active batch schedules.
                </p>
              </div>
              <Link
                href="/academics"
                className="relative z-10 mt-6 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-white hover:bg-enlight-gold text-navy text-xs sm:text-sm font-heading font-bold transition-colors shadow-sm"
              >
                <span>Open Academic Directory</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Dedicated Senior Secondary Programme Section (Classes XI–XII) */}
          <div className="mt-12 rounded-2xl border border-surface-border bg-surface-soft p-6 sm:p-8 lg:p-10">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-surface-border">
              <div>
                <span className="inline-block px-3 py-1 rounded-full bg-navy text-enlight-gold text-[10px] font-heading font-bold uppercase tracking-wider mb-2.5">
                  Senior Secondary Programme
                </span>
                <h3 className="font-heading font-extrabold text-2xl sm:text-3xl text-navy">
                  Classes XI &amp; XII
                </h3>
                <p className="text-xs sm:text-sm text-ink-secondary mt-1.5 max-w-2xl leading-relaxed">
                  Stream-focused academic guidance for Senior Secondary students, with subjects and batches configured directly by the Enlight administration.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 shrink-0">
                {seniorProgrammes.map((sp) => (
                  <Link
                    key={sp.id}
                    href={`/admissions?class=${encodeURIComponent(sp.class_label)}`}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-royal hover:bg-navy text-white text-xs sm:text-sm font-heading font-bold transition-colors shadow-sm"
                  >
                    <span>Apply for {sp.class_label}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                ))}
              </div>
            </div>

            {streams.length === 0 ? (
              <div className="pt-6 text-xs sm:text-sm text-ink-secondary">
                Senior Secondary streams and subject combinations for Classes XI and XII are published here once finalized by the administration. Guardians may submit an admission enquiry for Class XI or Class XII above.
              </div>
            ) : (
              <div className="pt-6 grid grid-cols-1 md:grid-cols-3 gap-5">
                {streams.map((st) => {
                  const mappedSubjectIds = streamSubjects
                    .filter((m) => m.stream_id === st.id)
                    .map((m) => m.subject_id);
                  const streamSubjs = subjects.filter((s) =>
                    mappedSubjectIds.includes(s.id)
                  );
                  return (
                    <div
                      key={st.id}
                      className="bg-white rounded-xl border border-surface-border p-5 shadow-sm"
                    >
                      <h4 className="font-heading font-bold text-navy text-base">
                        {st.name}
                      </h4>
                      <p className="text-xs text-ink-secondary mt-1 leading-relaxed">
                        {st.description}
                      </p>
                      {streamSubjs.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {streamSubjs.map((sub) => (
                            <span
                              key={sub.id}
                              className="px-2.5 py-0.5 rounded bg-royal-light text-royal text-[11px] font-semibold"
                            >
                              {sub.name}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 4. FLAGSHIP SCHOLARSHIP CAMPAIGN */}
      <section className="relative py-16 md:py-20 bg-gradient-to-br from-navy via-navy to-royal text-white overflow-hidden">
        <div className="relative max-w-institutional mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-enlight-gold text-navy text-xs font-heading font-bold uppercase tracking-wider mb-4">
                <Award className="w-3.5 h-3.5" />
                <span>Flagship Scholarship Campaign</span>
              </div>
              <h2
                className="font-heading font-extrabold text-white leading-tight"
                style={{ fontSize: "clamp(1.85rem, 3.4vw, 2.65rem)" }}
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
                  <div className="bg-white/10 border border-white/15 rounded-xl p-4">
                    <span className="block text-[11px] uppercase tracking-wider text-enlight-gold font-bold">
                      Eligibility
                    </span>
                    <span className="text-sm font-semibold text-white mt-1 block">
                      {activeExam.eligible_classes}
                    </span>
                  </div>
                  <div className="bg-white/10 border border-white/15 rounded-xl p-4">
                    <span className="block text-[11px] uppercase tracking-wider text-enlight-gold font-bold">
                      Status
                    </span>
                    <span className="text-sm font-semibold text-white mt-1 block">
                      {activeExam.status === "registration_open"
                        ? "Registration Open"
                        : "Registration Closed"}
                    </span>
                  </div>
                  <div className="bg-white/10 border border-white/15 rounded-xl p-4">
                    <span className="block text-[11px] uppercase tracking-wider text-enlight-gold font-bold">
                      Deadline
                    </span>
                    <span className="text-sm font-semibold text-white mt-1 block">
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
                <div className="relative w-full max-w-[280px] sm:max-w-xs mx-auto lg:mx-0">
                  <div
                    aria-hidden="true"
                    className="hidden sm:block absolute -inset-2 rounded-2xl bg-enlight-gold/30 rotate-2"
                  />
                  <div className="relative bg-white p-1.5 sm:p-2 rounded-xl shadow-2xl">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={popupSettings.poster_url}
                      alt={activeExam?.title || "Enlight Scholarship Notice"}
                      className="w-full h-auto object-contain rounded-lg"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 5. BATCH TIMINGS & SCHEDULE (Signature Split Cards) */}
      <section id="timings" className="py-16 md:py-20 bg-surface-soft border-b border-surface-border">
        <div className="max-w-institutional mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="inline-block px-3.5 py-1 rounded-full bg-navy text-enlight-gold text-[11px] font-heading font-bold uppercase tracking-widest mb-3">
              Daily Schedule
            </span>
            <h2
              className="font-heading font-extrabold text-navy"
              style={{ fontSize: "clamp(1.75rem, 3vw, 2.35rem)" }}
            >
              Class Timings &amp; Batches
            </h2>
            <p className="text-sm sm:text-base text-ink-secondary mt-2">
              Convenient morning and evening batches designed around school hours.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {batches.map((batch) => {
              const prog = programmes.find((p) => p.id === batch.programme_id);
              return (
                <div
                  key={batch.id}
                  className="bg-white rounded-2xl border border-surface-border shadow-md overflow-hidden flex flex-col justify-between"
                >
                  <div className="bg-gradient-to-r from-navy to-royal px-5 sm:px-6 py-4 flex items-center justify-between gap-3 text-white">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Clock className="w-5 h-5 text-enlight-gold shrink-0" />
                      <h3 className="font-heading font-bold text-sm sm:text-base truncate">
                        {batch.name}
                      </h3>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full bg-white/15 text-enlight-gold text-[11px] font-heading font-bold whitespace-nowrap shrink-0">
                      {prog?.class_label || "Classes VI–X"}
                    </span>
                  </div>

                  <div className="p-5 sm:p-6 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <span className="inline-block px-3.5 py-1.5 rounded-lg bg-enlight-gold-soft border border-enlight-gold font-heading font-extrabold text-lg sm:text-2xl text-navy">
                        {formatTime12h(batch.start_time)} – {formatTime12h(batch.end_time)}
                      </span>
                      <Link
                        href="/admissions"
                        className="inline-flex items-center gap-1.5 px-4 py-2 sm:px-5 sm:py-2.5 rounded-full bg-royal hover:bg-navy text-white text-xs font-heading font-bold transition-colors shrink-0"
                      >
                        <span>Enquire</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                    <div className="flex flex-wrap gap-1.5 pt-2 border-t border-surface-border">
                      {batch.class_days.map((day) => (
                        <span
                          key={day}
                          className="px-2.5 py-1 rounded bg-surface-soft border border-surface-border text-[11px] font-heading font-semibold text-navy"
                        >
                          {day}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. MANAGING DIRECTOR LEADERSHIP (Layered Branded Showcase) */}
      <section className="relative py-12 sm:py-16 md:py-20 bg-white border-b border-surface-border overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-dots-pattern opacity-20 pointer-events-none"
        />
        <div className="relative max-w-institutional mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-surface-soft rounded-2xl border border-surface-border p-5 sm:p-10 lg:p-12 grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8 lg:gap-12 items-center shadow-sm">
            <div className="md:col-span-4 flex justify-center">
              <div className="relative w-48 sm:w-64">
                <div
                  aria-hidden="true"
                  className="absolute -inset-2.5 rounded-2xl bg-gradient-to-br from-royal to-navy -rotate-2"
                />
                <div
                  aria-hidden="true"
                  className="absolute -bottom-2 -right-2 w-16 h-16 rounded-full bg-enlight-gold"
                />
                <div className="relative aspect-[4/5] rounded-xl overflow-hidden border-4 border-white shadow-lg bg-white">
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
            </div>

            <div className="md:col-span-8">
              <span className="inline-block px-3.5 py-1 rounded-full bg-navy text-enlight-gold text-xs font-heading font-bold uppercase tracking-wider mb-3">
                Institutional Leadership
              </span>
              <h2
                className="font-heading font-extrabold text-navy"
                style={{ fontSize: "clamp(1.75rem, 3vw, 2.25rem)" }}
              >
                {content.director.name}
              </h2>
              <p className="text-sm font-heading font-bold text-royal mt-0.5 mb-4">
                {content.director.designation}
              </p>
              <p className="text-sm sm:text-base text-ink-primary leading-relaxed mb-3">
                {content.director.bio}
              </p>
              <p className="text-sm text-ink-secondary leading-relaxed mb-5">
                {content.director.vision}
              </p>
              {content.director.quote && (
                <blockquote className="p-4 rounded-xl bg-white border-l-4 border-enlight-gold shadow-sm text-sm sm:text-base font-medium italic text-navy">
                  &ldquo;{content.director.quote}&rdquo;
                </blockquote>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 7. ANNOUNCEMENTS & ADMISSIONS CTA */}
      <section className="py-16 md:py-20 bg-surface-soft">
        <div className="max-w-institutional mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Notice Board */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-surface-border shadow-md overflow-hidden">
            <div className="bg-gradient-to-r from-navy to-royal px-6 py-4 flex items-center justify-between gap-4 text-white">
              <h2 className="font-heading font-bold text-lg">
                Latest Announcements
              </h2>
              <Link
                href="/announcements"
                className="text-xs font-heading font-bold text-enlight-gold hover:underline"
              >
                View All →
              </Link>
            </div>
            <div className="p-6">
              {announcements.length === 0 ? (
                <p className="py-4 text-sm text-ink-secondary">
                  No active announcements at this time.
                </p>
              ) : (
                <div className="divide-y divide-surface-border">
                  {announcements.slice(0, 3).map((ann) => (
                    <article key={ann.id} className="py-4 first:pt-0 last:pb-0 flex gap-4 items-start">
                      <div className="px-2.5 py-1.5 rounded-lg bg-royal-light border border-blue-200 text-royal text-[11px] font-heading font-bold shrink-0 text-center">
                        <time dateTime={ann.published_at}>
                          {formatDateIST(ann.published_at)}
                        </time>
                      </div>
                      <div>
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
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Admissions & Contact Card */}
          <div className="lg:col-span-5 bg-gradient-to-br from-navy to-royal text-white rounded-2xl p-6 sm:p-8 shadow-lg">
            <span className="inline-block px-3 py-1 rounded-full bg-enlight-gold text-navy text-[11px] font-heading font-bold uppercase tracking-wider mb-4">
              Admissions Open
            </span>
            <h2 className="font-heading font-extrabold text-2xl text-white">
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
                className="flex-1 py-2.5 px-5 rounded-full bg-enlight-gold hover:bg-yellow-300 text-navy text-sm font-heading font-bold text-center transition-colors shadow-sm"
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
