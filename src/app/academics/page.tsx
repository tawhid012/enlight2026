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
      <section className="bg-surface-soft border-b border-surface-border py-14">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <span className="text-xs font-semibold uppercase tracking-wider text-enlight-blue">
            Academic Directory
          </span>
          <h1 className="font-heading text-3xl sm:text-4xl font-semibold text-navy mt-1">
            Classes VI–X Programmes &amp; Subjects
          </h1>
          <p className="text-base text-ink-secondary mt-3 max-w-2xl">
            Select a class below to view subjects offered and active batch timings.
          </p>
        </div>
      </section>

      <section className="py-14 bg-white border-b border-surface-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <AcademicDirectory
            programmes={programmes}
            subjects={subjects}
            batches={batches}
          />
        </div>
      </section>

      <section id="subjects" className="py-14 bg-surface-soft border-b border-surface-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <h2 className="font-heading text-2xl font-semibold text-navy mb-6">
            Subjects Offered
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {subjects.map((s) => (
              <div
                key={s.id}
                className="p-5 rounded-lg bg-white border border-surface-border"
              >
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-heading font-semibold text-navy">{s.name}</h3>
                  <span className="text-xs font-mono text-ink-secondary bg-surface-soft px-2 py-0.5 rounded border border-surface-border">
                    {s.code}
                  </span>
                </div>
                <p className="text-xs text-ink-secondary leading-relaxed">
                  {s.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="timings" className="py-14 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <h2 className="font-heading text-2xl font-semibold text-navy mb-6">
            Active Batch Timetable
          </h2>
          <div className="overflow-x-auto border border-surface-border rounded-lg">
            <table className="w-full text-left text-sm">
              <thead className="bg-surface-soft border-b border-surface-border text-xs uppercase text-ink-secondary">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Batch Name</th>
                  <th className="px-5 py-3.5 font-semibold">Timing</th>
                  <th className="px-5 py-3.5 font-semibold">Days</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-border">
                {batches.map((b) => (
                  <tr key={b.id}>
                    <td className="px-5 py-4 font-medium text-navy">{b.name}</td>
                    <td className="px-5 py-4 text-enlight-blue font-medium">
                      {formatTime12h(b.start_time)} – {formatTime12h(b.end_time)}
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
      </section>
    </PublicShell>
  );
}
