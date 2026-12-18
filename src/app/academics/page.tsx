import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, CheckCircle2, Clock } from "lucide-react";
import { PublicShell } from "@/components/public/PublicShell";
import { AcademicDirectory } from "@/components/public/AcademicDirectory";
import { getPublicSiteData } from "@/lib/repository";
import { formatTime12h } from "@/lib/utils";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Academic Programmes",
  description:
    "Explore Classes VI to XII academic programmes, Senior Secondary streams, subjects, and batch timings at Enlight Coaching Centre.",
  alternates: { canonical: "/academics" },
};

export default async function AcademicsPage() {
  const { programmes, streams, streamSubjects, subjects, batches, content } =
    await getPublicSiteData();

  return (
    <PublicShell>
      <section className="bg-gradient-to-r from-navy to-royal text-white py-14 md:py-16">
        <div className="max-w-institutional mx-auto px-4 sm:px-6 lg:px-8">
          <span className="inline-block px-3 py-1 rounded-full bg-enlight-gold text-navy text-xs font-heading font-bold uppercase tracking-wider mb-3">
            Academic Directory
          </span>
          <h1
            className="font-heading font-extrabold text-white leading-tight"
            style={{ fontSize: "clamp(2rem, 3.6vw, 2.75rem)" }}
          >
            Classes VI–XII Programmes &amp; Subjects
          </h1>
          <p className="text-base text-blue-100 mt-3 max-w-2xl leading-relaxed">
            Select a class below to view subjects offered, eligibility, and active batch timings for {content.admissions_status.sessionLabel}.
          </p>
        </div>
      </section>

      {/* Interactive Class Selector */}
      <section className="py-14 md:py-16 bg-white border-b border-surface-border">
        <div className="max-w-institutional mx-auto px-4 sm:px-6 lg:px-8">
          <AcademicDirectory
            programmes={programmes}
            streams={streams}
            streamSubjects={streamSubjects}
            subjects={subjects}
            batches={batches}
          />
        </div>
      </section>

      {/* Subjects Offered */}
      <section id="subjects" className="py-14 md:py-16 bg-surface-soft border-b border-surface-border">
        <div className="max-w-institutional mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <span className="text-xs font-heading font-bold uppercase tracking-wider text-royal">
              Core Curriculum
            </span>
            <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-navy mt-1">
              Subjects Offered
            </h2>
            <p className="text-sm text-ink-secondary mt-2 max-w-2xl">
              Aligned with CBSE, ASSEB, and Senior Secondary curricula across Classes VI through XII.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {subjects.map((s) => (
              <div
                key={s.id}
                className="bg-white rounded-xl border border-surface-border p-6 shadow-sm overflow-hidden relative"
              >
                <div className="absolute top-0 inset-x-0 h-1 bg-royal" />
                <div className="flex items-center justify-between mb-2.5">
                  <div className="flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-royal" />
                    <h3 className="font-heading text-base font-bold text-navy">
                      {s.name}
                    </h3>
                  </div>
                  <span className="text-[11px] font-mono font-semibold text-royal bg-royal-light px-2 py-0.5 rounded">
                    {s.code}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-ink-secondary leading-relaxed">
                  {s.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Batch Timetable & Academic Support */}
      <section id="timings" className="py-14 md:py-16 bg-white">
        <div className="max-w-institutional mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7">
            <span className="text-xs font-heading font-bold uppercase tracking-wider text-royal">
              Schedule
            </span>
            <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-navy mt-1 mb-6">
              Active Batch Timetable
            </h2>
            {/* Mobile Stacked Timetable Cards */}
            <div className="md:hidden space-y-3">
              {batches.map((b) => (
                <div
                  key={b.id}
                  className="border border-surface-border rounded-xl bg-white p-4 shadow-sm space-y-2.5"
                >
                  <div className="font-heading font-bold text-navy text-sm">
                    {b.name}
                  </div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-royal-light text-royal text-xs font-semibold">
                    <Clock className="w-3.5 h-3.5" />
                    <span>
                      {formatTime12h(b.start_time)} – {formatTime12h(b.end_time)}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {b.class_days.map((day) => (
                      <span
                        key={day}
                        className="px-2 py-0.5 rounded bg-surface-soft border border-surface-border text-[11px] font-medium text-ink-secondary"
                      >
                        {day}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Timetable Table */}
            <div className="hidden md:block border border-surface-border rounded-xl overflow-x-auto shadow-sm">
              <table className="w-full text-left text-sm">
                <thead className="bg-navy text-white text-xs font-heading uppercase tracking-wider">
                  <tr>
                    <th className="px-5 py-4 font-semibold">Batch Name</th>
                    <th className="px-5 py-4 font-semibold">Timing</th>
                    <th className="px-5 py-4 font-semibold">Days</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-border bg-white">
                  {batches.map((b) => (
                    <tr key={b.id}>
                      <td className="px-5 py-4 font-heading font-bold text-navy">
                        {b.name}
                      </td>
                      <td className="px-5 py-4 text-royal font-semibold whitespace-nowrap">
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5" />
                          {formatTime12h(b.start_time)} – {formatTime12h(b.end_time)}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-ink-secondary">
                        {b.class_days.join(", ")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="lg:col-span-5 bg-gradient-to-br from-navy to-royal text-white rounded-2xl p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <span className="inline-block px-3 py-1 rounded-full bg-enlight-gold text-navy text-[11px] font-heading font-bold uppercase tracking-wider mb-4">
                Academic Support
              </span>
              <h3 className="font-heading font-bold text-xl text-white mb-3">
                What Every Batch Includes
              </h3>
              <ul className="space-y-3 text-xs sm:text-sm text-blue-100">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-enlight-gold shrink-0 mt-0.5" />
                  <span>Structured chapter-by-chapter coverage aligned with school exams</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-enlight-gold shrink-0 mt-0.5" />
                  <span>Small batch sizes for individual attention and classroom discipline</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-enlight-gold shrink-0 mt-0.5" />
                  <span>Dedicated doubt-clearing sessions and periodic progress checks</span>
                </li>
              </ul>
            </div>
            <Link
              href="/admissions"
              className="mt-6 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-enlight-gold hover:bg-yellow-300 text-navy text-sm font-heading font-bold transition-colors"
            >
              <span>Apply for Admission</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
