import type { Metadata } from "next";
import { Calendar, FileText } from "lucide-react";
import { PublicShell } from "@/components/public/PublicShell";
import { getPublicSiteData } from "@/lib/repository";
import { formatDateIST } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Announcements",
  description:
    "Official announcements, batch schedules, and notices from Enlight Coaching Centre, Hailakandi.",
  alternates: { canonical: "/announcements" },
};

export default async function AnnouncementsPage() {
  const { announcements } = await getPublicSiteData();

  return (
    <PublicShell>
      <section className="bg-surface-soft border-b border-surface-border py-14">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <span className="text-xs font-semibold uppercase tracking-wider text-enlight-blue">
            Institutional Notice Board
          </span>
          <h1 className="font-heading text-3xl sm:text-4xl font-semibold text-navy mt-1">
            Announcements &amp; Notices
          </h1>
          <p className="text-base text-ink-secondary mt-3 max-w-2xl">
            Official updates regarding admissions, class schedules, and scholarship examinations.
          </p>
        </div>
      </section>

      <section className="py-14 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          {announcements.length === 0 ? (
            <div className="p-8 border border-surface-border rounded-lg bg-surface-soft text-center text-sm text-ink-secondary">
              There are no active announcements at this time.
            </div>
          ) : (
            <div className="space-y-5">
              {announcements.map((ann) => (
                <article
                  key={ann.id}
                  className="p-6 border border-surface-border rounded-lg bg-white"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-secondary mb-2">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-enlight-blue" />
                      <time dateTime={ann.published_at}>
                        Published {formatDateIST(ann.published_at)}
                      </time>
                    </span>
                    {ann.expires_at && (
                      <span>Valid until {formatDateIST(ann.expires_at)}</span>
                    )}
                  </div>
                  <h2 className="font-heading text-xl font-semibold text-navy">
                    {ann.title}
                  </h2>
                  <p className="text-sm text-ink-secondary mt-2 leading-relaxed whitespace-pre-line">
                    {ann.description}
                  </p>
                  {ann.attachment_url && (
                    <a
                      href={ann.attachment_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-enlight-blue hover:text-navy underline"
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
      </section>
    </PublicShell>
  );
}
