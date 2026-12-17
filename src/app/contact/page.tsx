import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ExternalLink, Mail, MapPin, Phone } from "lucide-react";
import { PublicShell } from "@/components/public/PublicShell";
import { getPublicSiteData } from "@/lib/repository";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contact Enlight Coaching Centre at Bhatirkupa Part One, Near MRC High School, Hailakandi, Assam.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage() {
  const { institution } = await getPublicSiteData();
  const mapsQuery = encodeURIComponent(institution.address);

  return (
    <PublicShell>
      <section className="bg-surface-ivory border-b border-surface-border py-16 md:py-20">
        <div className="max-w-institutional mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-heading font-semibold uppercase tracking-[0.12em] text-oxford">
            Get in Touch
          </p>
          <h1
            className="font-editorial font-medium text-navy mt-2 leading-[1.15]"
            style={{ fontSize: "clamp(2rem, 3.6vw, 2.85rem)" }}
          >
            Contact &amp; Location
          </h1>
          <p className="text-base sm:text-[17px] text-ink-secondary mt-4 max-w-2xl leading-[1.7]">
            Visit our coaching centre or reach out to our administration office for admission enquiries.
          </p>
        </div>
      </section>

      <section className="py-16 md:py-24 bg-white">
        <div className="max-w-institutional mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-14">
          <div className="md:col-span-4 pt-6 border-t border-surface-border">
            <div className="flex items-center gap-2 text-xs font-heading font-semibold uppercase tracking-[0.1em] text-oxford mb-3">
              <MapPin className="w-4 h-4" />
              <span>Centre Address</span>
            </div>
            <p className="text-sm sm:text-[15px] text-ink-primary leading-relaxed mb-4">
              {institution.address}
            </p>
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${mapsQuery}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-heading font-medium text-oxford hover:text-navy underline underline-offset-4"
            >
              <span>Open in Google Maps</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="md:col-span-4 pt-6 border-t border-surface-border">
            <div className="flex items-center gap-2 text-xs font-heading font-semibold uppercase tracking-[0.1em] text-oxford mb-3">
              <Phone className="w-4 h-4" />
              <span>Telephone &amp; Email</span>
            </div>
            <p className="text-base font-medium text-navy">
              <a
                href={`tel:${institution.phone_primary.replace(/\s+/g, "")}`}
                className="hover:text-oxford transition-colors"
              >
                {institution.phone_primary}
              </a>
            </p>
            {institution.email && (
              <p className="text-sm text-ink-secondary mt-3 flex items-center gap-2">
                <Mail className="w-4 h-4 text-oxford" />
                <a href={`mailto:${institution.email}`} className="hover:text-navy">
                  {institution.email}
                </a>
              </p>
            )}
          </div>

          <div className="md:col-span-4 p-8 bg-navy text-white flex flex-col justify-between">
            <div>
              <div className="w-10 h-0.5 bg-enlight-gold mb-4" />
              <h2 className="font-editorial text-xl font-medium mb-2">
                Admission Enquiry
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                Submit an admission enquiry online and our administration office will contact the guardian.
              </p>
            </div>
            <Link
              href="/admissions"
              className="mt-6 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-enlight-gold text-navy text-sm font-heading font-semibold hover:bg-yellow-400 transition-colors"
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
