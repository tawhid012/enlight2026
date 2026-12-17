import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Bell, Calendar, FileText, Phone } from "lucide-react";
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
  const { announcements, institution, content } = await getPublicSiteData();

  return (
    <PublicShell>
      <section className="bg-gradient-to-r from-navy to-royal text-white py-14 md:py-16">
        <div className="max-w-institutional mx-auto px-4 sm:px-6 lg:px-8">
          <span className="inline-block px-3 py-1 rounded-full bg-enlight-gold text-navy text-xs font-heading font-bold uppercase tracking-wider mb-3">
            Notice Board
          </span>
          <h1
            className="font-heading font-extrabold text-white leading-tight"
            style={{ fontSize: "clamp(2rem, 3.6vw, 2.75rem)" }}
          >
            Announcements &amp; Notices
          </h1>
          <p className="text-base text-blue-100 mt-3 max-w-2xl leading-relaxed">
            Official updates regarding admissions, class schedules, and scholarship examinations for {content.admissions_status.sessionLabel}.
          </p>
        </div>
      </section>

      <section className="py-14 md:py-16 bg-white">
        <div className="max-w-institutional mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-8">
            {announcements.length === 0 ? (
              <div className="p-8 rounded-2xl border border-surface-border bg-surface-soft text-center text-sm text-ink-secondary">
                There are no active announcements at this time.
              </div>
            ) : (
              <div className="space-y-5">
                {announcements.map((ann) => (
                  <article
                    key={ann.id}
                    className="p-6 rounded-2xl border border-surface-border bg-white shadow-sm flex flex-col sm:flex-row gap-5 items-start"
                  >
                    <div className="px-3 py-2 rounded-xl bg-royal-light border border-blue-200 text-royal text-xs font-heading font-bold shrink-0">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5" />
                        <time dateTime={ann.published_at}>
                          {formatDateIST(ann.published_at)}
                        </time>
                      </div>
                      {ann.expires_at && (
                        <p className="text-[10px] text-ink-secondary font-normal mt-1">
                          Valid until {formatDateIST(ann.expires_at)}
                        </p>
                      )}
                    </div>
                    <div className="flex-1">
                      <h2 className="font-heading text-lg font-bold text-navy">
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
                          className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-royal hover:text-navy underline"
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

          <aside className="lg:col-span-4 space-y-6">
            <div className="p-6 rounded-2xl bg-gradient-to-br from-navy to-royal text-white space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-heading font-bold uppercase tracking-wider text-enlight-gold">
                <Bell className="w-4 h-4" />
                <span>Quick Links</span>
              </div>
              <h3 className="font-heading font-bold text-lg text-white">
                {content.admissions_status.sessionLabel}
              </h3>
              <p className="text-xs sm:text-sm text-blue-100 leading-relaxed">
                {content.admissions_status.note}
              </p>
              <div className="pt-2 flex flex-col gap-2.5">
                <Link
                  href="/admissions"
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-enlight-gold hover:bg-yellow-300 text-navy text-xs font-heading font-bold transition-colors"
                >
                  <span>Apply for Admission</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  href="/scholarship"
                  className="inline-flex items-center justify-center px-4 py-2.5 rounded-full border border-white/25 hover:bg-white/10 text-white text-xs font-heading font-semibold transition-colors"
                >
                  Scholarship Examination
                </Link>
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-surface-soft border border-surface-border text-xs sm:text-sm space-y-2">
              <h3 className="font-heading font-bold text-navy">
                Notice Verification
              </h3>
              <p className="text-ink-secondary leading-relaxed">
                For questions regarding any published notice, contact the coaching centre office directly:
              </p>
              <p className="pt-1">
                <a
                  href={`tel:${institution.phone_primary.replace(/\s+/g, "")}`}
                  className="inline-flex items-center gap-1.5 font-semibold text-royal hover:text-navy"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>{institution.phone_primary}</span>
                </a>
              </p>
            </div>
          </aside>
        </div>
      </section>
    </PublicShell>
  );
}
