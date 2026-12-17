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
      <section className="bg-surface-ivory border-b border-surface-border py-16 md:py-20">
        <div className="max-w-institutional mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-heading font-semibold uppercase tracking-[0.12em] text-oxford">
            Notice Board
          </p>
          <h1
            className="font-editorial font-medium text-navy mt-2 leading-[1.15]"
            style={{ fontSize: "clamp(2rem, 3.6vw, 2.85rem)" }}
          >
            Announcements &amp; Notices
          </h1>
          <p className="text-base sm:text-[17px] text-ink-secondary mt-4 max-w-2xl leading-[1.7]">
            Official updates regarding admissions, class schedules, and scholarship examinations.
          </p>
        </div>
      </section>

      <section className="py-16 md:py-24 bg-white">
        <div className="max-w-institutional mx-auto px-4 sm:px-6 lg:px-8">
          {announcements.length === 0 ? (
            <p className="py-8 text-sm text-ink-secondary border-t border-b border-surface-border">
              There are no active announcements at this time.
            </p>
          ) : (
            <div className="divide-y divide-surface-border border-t border-b border-surface-border">
              {announcements.map((ann) => (
                <article
                  key={ann.id}
                  className="py-8 grid grid-cols-1 md:grid-cols-12 gap-4 items-baseline"
                >
                  <div className="md:col-span-3 space-y-1 text-xs text-ink-secondary">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 text-oxford shrink-0" />
                      <time dateTime={ann.published_at}>
                        {formatDateIST(ann.published_at)}
                      </time>
                    </div>
                    {ann.expires_at && (
                      <p className="text-[11px] text-ink-muted pl-5">
                        Valid until {formatDateIST(ann.expires_at)}
                      </p>
                    )}
                  </div>
                  <div className="md:col-span-7">
                    <h2 className="font-heading text-lg font-semibold text-navy">
                      {ann.title}
                    </h2>
                    <p className="text-sm sm:text-[15px] text-ink-secondary mt-2 leading-relaxed whitespace-pre-line">
                      {ann.description}
                    </p>
                  </div>
                  <div className="md:col-span-2 md:text-right">
                    {ann.attachment_url && (
                      <a
                        href={ann.attachment_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-oxford hover:text-navy underline"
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
      </section>
    </PublicShell>
  );
}
