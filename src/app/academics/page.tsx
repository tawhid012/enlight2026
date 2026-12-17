import type { Metadata } from "next";
import { PublicShell } from "@/components/public/PublicShell";
import { AcademicDirectory } from "@/components/public/AcademicDirectory";
import { getPublicSiteData } from "@/lib/repository";
import { formatTime12h } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Academic Programmes",
  description:
    "Explore Classes VI to X academic programmes, subjects (English, Mathematics, Science, Social Science), and batch timings at Enlight Coaching Centre.",
  alternates: { canonical: "/academics" },
};

export default async function AcademicsPage() {
  const { programmes, subjects, batches } = await getPublicSiteData();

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
            Classes VI–X Programmes &amp; Subjects
          </h1>
          <p className="text-base text-blue-100 mt-3 max-w-2xl leading-relaxed">
            Select a class below to view subjects offered and active batch timings.
          </p>
        </div>
      </section>

      <section className="py-16 md:py-24 bg-white border-b border-surface-border">
        <div className="max-w-institutional mx-auto px-4 sm:px-6 lg:px-8">
          <AcademicDirectory
            programmes={programmes}
            subjects={subjects}
            batches={batches}
          />
        </div>
      </section>

      <section id="subjects" className="py-16 md:py-24 bg-surface-ivory border-b border-surface-border">
        <div className="max-w-institutional mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-heading font-semibold uppercase tracking-[0.12em] text-oxford">
            Curriculum
          </p>
          <h2 className="font-editorial text-2xl sm:text-3xl font-medium text-navy mt-2 mb-8">
            Subjects Offered
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-8">
            {subjects.map((s) => (
              <div key={s.id} className="pt-5 border-t border-surface-border">
                <div className="flex items-baseline justify-between mb-2">
                  <h3 className="font-heading text-lg font-semibold text-navy">
                    {s.name}
                  </h3>
                  <span className="text-xs font-mono text-ink-secondary">
                    {s.code}
                  </span>
                </div>
                <p className="text-sm text-ink-secondary leading-relaxed">
                  {s.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="timings" className="py-16 md:py-24 bg-white">
        <div className="max-w-institutional mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-heading font-semibold uppercase tracking-[0.12em] text-oxford">
            Schedule
          </p>
          <h2 className="font-editorial text-2xl sm:text-3xl font-medium text-navy mt-2 mb-8">
            Active Batch Timetable
          </h2>
          <div className="border border-surface-border overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-surface-porcelain border-b border-surface-border text-xs font-heading uppercase tracking-wider text-ink-secondary">
                <tr>
                  <th className="px-6 py-4 font-semibold">Batch Name</th>
                  <th className="px-6 py-4 font-semibold">Timing</th>
                  <th className="px-6 py-4 font-semibold">Days</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-border">
                {batches.map((b) => (
                  <tr key={b.id}>
                    <td className="px-6 py-4 font-heading font-semibold text-navy">{b.name}</td>
                    <td className="px-6 py-4 text-oxford font-medium whitespace-nowrap">
                      {formatTime12h(b.start_time)} – {formatTime12h(b.end_time)}
                    </td>
                    <td className="px-6 py-4 text-ink-secondary">
                      {b.class_days.join(", ")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
