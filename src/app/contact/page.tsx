import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Clock, ExternalLink, Mail, MapPin, Phone } from "lucide-react";
import { PublicShell } from "@/components/public/PublicShell";
import { getPublicSiteData } from "@/lib/repository";
import { formatTime12h } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contact Enlight Coaching Centre at Bhatirkupa Part One, Near MRC High School, Hailakandi, Assam.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage() {
  const { institution, batches, content } = await getPublicSiteData();
  const mapsQuery = encodeURIComponent(institution.address);

  return (
    <PublicShell>
      <section className="bg-gradient-to-r from-navy to-royal text-white py-14 md:py-16">
        <div className="max-w-institutional mx-auto px-4 sm:px-6 lg:px-8">
          <span className="inline-block px-3 py-1 rounded-full bg-enlight-gold text-navy text-xs font-heading font-bold uppercase tracking-wider mb-3">
            Get in Touch
          </span>
          <h1
            className="font-heading font-extrabold text-white leading-tight"
            style={{ fontSize: "clamp(2rem, 3.6vw, 2.75rem)" }}
          >
            Contact &amp; Location
          </h1>
          <p className="text-base text-blue-100 mt-3 max-w-2xl leading-relaxed">
            Visit our coaching centre in Hailakandi or reach out to our administration office for admission enquiries.
          </p>
        </div>
      </section>

      <section className="py-14 md:py-16 bg-white border-b border-surface-border">
        <div className="max-w-institutional mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-12 gap-6 lg:gap-8">
          <div className="md:col-span-4 p-6 rounded-2xl border border-surface-border bg-surface-soft">
            <div className="w-10 h-10 rounded-xl bg-royal text-enlight-gold flex items-center justify-center mb-4">
              <MapPin className="w-5 h-5" />
            </div>
            <h2 className="font-heading text-lg font-bold text-navy mb-2">
              Centre Address
            </h2>
            <p className="text-sm text-ink-secondary leading-relaxed mb-4">
              {institution.address}
            </p>
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${mapsQuery}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-heading font-bold text-royal hover:text-navy underline underline-offset-4"
            >
              <span>Open in Google Maps</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="md:col-span-4 p-6 rounded-2xl border border-surface-border bg-surface-soft">
            <div className="w-10 h-10 rounded-xl bg-royal text-enlight-gold flex items-center justify-center mb-4">
              <Phone className="w-5 h-5" />
            </div>
            <h2 className="font-heading text-lg font-bold text-navy mb-2">
              Telephone &amp; Email
            </h2>
            <p className="text-base font-bold text-navy">
              <a
                href={`tel:${institution.phone_primary.replace(/\s+/g, "")}`}
                className="hover:text-royal transition-colors"
              >
                {institution.phone_primary}
              </a>
            </p>
            {institution.email && (
              <p className="text-sm text-ink-secondary mt-3 flex items-center gap-2">
                <Mail className="w-4 h-4 text-royal" />
                <a href={`mailto:${institution.email}`} className="hover:text-navy">
                  {institution.email}
                </a>
              </p>
            )}
            <p className="text-xs text-ink-secondary mt-4">
              Guardians are welcome to call or visit during coaching hours for admission guidance.
            </p>
          </div>

          <div className="md:col-span-4 p-6 sm:p-8 rounded-2xl bg-gradient-to-br from-navy to-royal text-white flex flex-col justify-between shadow-md">
            <div>
              <span className="inline-block px-3 py-1 rounded-full bg-enlight-gold text-navy text-[10px] font-heading font-bold uppercase tracking-wider mb-3">
                {content.admissions_status.sessionLabel}
              </span>
              <h2 className="font-heading text-xl font-bold mb-2">
                Admission Enquiry
              </h2>
              <p className="text-sm text-blue-100 leading-relaxed">
                Submit an admission enquiry online and our administration office will contact the guardian.
              </p>
            </div>
            <Link
              href="/admissions"
              className="mt-6 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-enlight-gold text-navy text-sm font-heading font-bold hover:bg-yellow-300 transition-colors"
            >
              <span>Apply for Admission</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Class Timings & Directions Info */}
      <section className="py-14 md:py-16 bg-surface-soft">
        <div className="max-w-institutional mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-6 bg-white rounded-2xl border border-surface-border p-6 sm:p-8">
            <h2 className="font-heading text-xl font-bold text-navy mb-4 flex items-center gap-2">
              <Clock className="w-5 h-5 text-royal" />
              <span>Active Coaching Batch Timings</span>
            </h2>
            <div className="divide-y divide-surface-border text-sm">
              {batches.map((b) => (
                <div key={b.id} className="py-3.5 flex items-center justify-between gap-4">
                  <div>
                    <p className="font-heading font-bold text-navy">{b.name}</p>
                    <p className="text-xs text-ink-secondary">{b.class_days.join(", ")}</p>
                  </div>
                  <span className="font-heading font-bold text-royal whitespace-nowrap">
                    {formatTime12h(b.start_time)} – {formatTime12h(b.end_time)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 bg-white rounded-2xl border border-surface-border p-6 sm:p-8">
            <h2 className="font-heading text-xl font-bold text-navy mb-4">
              Common Questions
            </h2>
            <div className="space-y-4">
              {content.faqs.map((faq) => (
                <div key={faq.question}>
                  <h3 className="font-heading font-bold text-sm text-navy">
                    {faq.question}
                  </h3>
                  <p className="text-xs sm:text-sm text-ink-secondary mt-1 leading-relaxed">
                    {faq.answer}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
