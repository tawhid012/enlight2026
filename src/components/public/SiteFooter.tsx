import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Clock, Mail, MapPin, Phone } from "lucide-react";
import type { Batch, InstitutionSettings, WebsiteSocialLinks } from "@/lib/types";
import { formatTime12h } from "@/lib/utils";

interface SiteFooterProps {
  institution: InstitutionSettings;
  batches?: Batch[];
  social?: WebsiteSocialLinks;
}

export function SiteFooter({ institution, batches = [], social }: SiteFooterProps) {
  return (
    <footer className="bg-navy text-slate-200 border-t-4 border-enlight-gold">
      {/* Top Institutional Action Strip */}
      <div className="bg-gradient-to-r from-royal to-navy border-b border-white/10">
        <div className="max-w-institutional mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <p className="font-heading font-bold text-white text-base">
              Academic Session {institution.academic_session} • Classes VI–XII
            </p>
            <p className="text-xs text-blue-100/90 mt-0.5">
              CBSE, ASSEB &amp; Senior Secondary Coaching in Hailakandi, Assam
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link
              href="/admissions"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-enlight-gold hover:bg-yellow-300 text-navy text-xs font-heading font-bold transition-colors"
            >
              <span>Apply for Admission</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              href="/scholarship"
              className="inline-flex items-center px-4 py-2 rounded-full border border-white/25 hover:bg-white/10 text-white text-xs font-heading font-semibold transition-colors"
            >
              Scholarship Test
            </Link>
          </div>
        </div>
      </div>

      {/* Main Footer Body */}
      <div className="max-w-institutional mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-12">
          {/* Brand & Timings Summary */}
          <div className="md:col-span-4">
            <div className="flex items-center gap-3.5 mb-4">
              <div className="p-0.5 rounded-xl bg-gradient-to-br from-enlight-gold to-white">
                <Image
                  src={institution.logo_url || "/images/enlight-logo.png"}
                  alt={`${institution.institution_name} Logo`}
                  width={52}
                  height={52}
                  loading="eager"
                  className="w-12 h-12 rounded-[10px] object-cover bg-white"
                />
              </div>
              <div>
                <span className="block font-heading font-extrabold text-white text-lg tracking-tight">
                  {institution.institution_name}
                </span>
                <span className="block text-[11px] font-heading font-bold uppercase tracking-wider text-enlight-gold">
                  Classes VI–XII • Hailakandi
                </span>
              </div>
            </div>
            <p className="text-sm text-blue-100/80 leading-relaxed max-w-sm">
              {institution.tagline}
            </p>
            <div className="mt-5 p-3.5 rounded-xl bg-white/5 border border-white/10 text-xs text-blue-100 space-y-1 max-w-sm">
              <p className="font-heading font-bold text-enlight-gold flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                <span>Batch Hours</span>
              </p>
              <p>
                {batches.length > 0
                  ? batches
                      .slice(0, 2)
                      .map((b) => `${formatTime12h(b.start_time)} – ${formatTime12h(b.end_time)}`)
                      .join("  |  ")
                  : "Schedule available on Academics page"}
              </p>
            </div>
            {(social?.facebookUrl || social?.instagramUrl) && (
              <div className="flex gap-5 mt-5 text-xs">
                {social.facebookUrl && (
                  <a
                    href={social.facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-100 hover:text-enlight-gold underline underline-offset-4 transition-colors"
                  >
                    Facebook
                  </a>
                )}
                {social.instagramUrl && (
                  <a
                    href={social.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-100 hover:text-enlight-gold underline underline-offset-4 transition-colors"
                  >
                    Instagram
                  </a>
                )}
              </div>
            )}
          </div>

          {/* Academic Navigation */}
          <div className="md:col-span-2">
            <h3 className="font-heading font-bold text-enlight-gold text-xs uppercase tracking-wider pb-2 mb-4 border-b border-white/10">
              Academics
            </h3>
            <ul className="space-y-2.5 text-sm text-blue-100/85">
              <li>
                <Link href="/academics" className="hover:text-white transition-colors">
                  Programmes (VI–XII)
                </Link>
              </li>
              <li>
                <Link href="/academics#subjects" className="hover:text-white transition-colors">
                  Subjects Offered
                </Link>
              </li>
              <li>
                <Link href="/academics#timings" className="hover:text-white transition-colors">
                  Batch Timings
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-white transition-colors">
                  About Enlight
                </Link>
              </li>
            </ul>
          </div>

          {/* Admissions & Notices */}
          <div className="md:col-span-3">
            <h3 className="font-heading font-bold text-enlight-gold text-xs uppercase tracking-wider pb-2 mb-4 border-b border-white/10">
              Admissions &amp; Notices
            </h3>
            <ul className="space-y-2.5 text-sm text-blue-100/85">
              <li>
                <Link href="/admissions" className="hover:text-white transition-colors">
                  Apply for Admission
                </Link>
              </li>
              <li>
                <Link href="/scholarship" className="hover:text-white transition-colors">
                  Scholarship Examination
                </Link>
              </li>
              <li>
                <Link href="/announcements" className="hover:text-white transition-colors">
                  Announcements
                </Link>
              </li>
              <li>
                <Link href="/admin/login" className="hover:text-white transition-colors">
                  Admin Portal
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div className="md:col-span-3">
            <h3 className="font-heading font-bold text-enlight-gold text-xs uppercase tracking-wider pb-2 mb-4 border-b border-white/10">
              Contact
            </h3>
            <ul className="space-y-3.5 text-sm text-blue-100/85">
              <li className="flex items-start gap-3">
                <span className="w-7 h-7 rounded-lg bg-white/10 text-enlight-gold flex items-center justify-center shrink-0 mt-0.5">
                  <MapPin className="w-3.5 h-3.5" />
                </span>
                <span className="leading-relaxed">{institution.address}</span>
              </li>
              <li className="flex items-center gap-3">
                <span className="w-7 h-7 rounded-lg bg-white/10 text-enlight-gold flex items-center justify-center shrink-0">
                  <Phone className="w-3.5 h-3.5" />
                </span>
                <a
                  href={`tel:${institution.phone_primary.replace(/\s+/g, "")}`}
                  className="hover:text-white font-medium transition-colors"
                >
                  {institution.phone_primary}
                </a>
              </li>
              {institution.email && (
                <li className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-lg bg-white/10 text-enlight-gold flex items-center justify-center shrink-0">
                    <Mail className="w-3.5 h-3.5" />
                  </span>
                  <a
                    href={`mailto:${institution.email}`}
                    className="hover:text-white transition-colors"
                  >
                    {institution.email}
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="bg-navy-900 border-t border-white/10">
        <div className="max-w-institutional mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-blue-200/75 text-center sm:text-left">
          <p>
            © {new Date().getFullYear()} {institution.institution_name}. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <Link href="/privacy-policy" className="hover:text-white transition-colors">
              Privacy Policy
            </Link>
            <span>Developed by Limux Agency</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
