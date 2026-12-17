import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink, Mail, MapPin, Phone } from "lucide-react";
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
      <section className="bg-surface-soft border-b border-surface-border py-14">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <span className="text-xs font-semibold uppercase tracking-wider text-enlight-blue">
            Get in Touch
          </span>
          <h1 className="font-heading text-3xl sm:text-4xl font-semibold text-navy mt-1">
            Contact &amp; Location
          </h1>
          <p className="text-base text-ink-secondary mt-3 max-w-2xl">
            Visit our coaching centre or reach out to our administration office for admission enquiries.
          </p>
        </div>
      </section>

      <section className="py-14 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 border border-surface-border rounded-lg bg-surface-soft/50">
            <MapPin className="w-5 h-5 text-enlight-blue mb-3" />
            <h2 className="font-heading text-base font-semibold text-navy mb-2">
              Centre Address
            </h2>
            <p className="text-sm text-ink-secondary leading-relaxed mb-4">
              {institution.address}
            </p>
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${mapsQuery}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-enlight-blue hover:text-navy"
            >
              <span>Open in Google Maps</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="p-6 border border-surface-border rounded-lg bg-surface-soft/50">
            <Phone className="w-5 h-5 text-enlight-blue mb-3" />
            <h2 className="font-heading text-base font-semibold text-navy mb-2">
              Telephone
            </h2>
            <p className="text-sm text-ink-primary font-medium">
              <a
                href={`tel:${institution.phone_primary.replace(/\s+/g, "")}`}
                className="hover:text-enlight-blue"
              >
                {institution.phone_primary}
              </a>
            </p>
            {institution.email && (
              <p className="text-sm text-ink-secondary mt-3 flex items-center gap-2">
                <Mail className="w-4 h-4 text-enlight-blue" />
                <a href={`mailto:${institution.email}`} className="hover:text-navy">
                  {institution.email}
                </a>
              </p>
            )}
          </div>

          <div className="p-6 border border-surface-border rounded-lg bg-navy text-white flex flex-col justify-between">
            <div>
              <h2 className="font-heading text-base font-semibold mb-2">
                Admission Enquiry
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                Submit an admission enquiry online and our team will contact the guardian.
              </p>
            </div>
            <Link
              href="/admissions"
              className="mt-6 inline-block text-center px-4 py-2.5 rounded-md bg-enlight-gold text-navy text-sm font-semibold hover:bg-yellow-400 transition-colors"
            >
              Apply for Admission
            </Link>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
