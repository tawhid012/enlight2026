import Link from "next/link";
import Image from "next/image";
import { Mail, MapPin, Phone } from "lucide-react";
import type { InstitutionSettings, WebsiteSocialLinks } from "@/lib/types";

interface SiteFooterProps {
  institution: InstitutionSettings;
  social?: WebsiteSocialLinks;
}

export function SiteFooter({ institution, social }: SiteFooterProps) {
  return (
    <footer className="bg-navy text-slate-200 border-t border-navy-700">
      <div className="max-w-institutional mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-12">
          {/* Institutional Brand */}
          <div className="md:col-span-4">
            <div className="flex items-center gap-3.5 mb-4">
              <Image
                src={institution.logo_url || "/images/enlight-logo.png"}
                alt={`${institution.institution_name} Logo`}
                width={44}
                height={44}
                className="w-11 h-11 rounded object-cover bg-white border border-navy-700"
              />
              <div>
                <span className="block font-heading font-semibold text-white text-base tracking-tight">
                  {institution.institution_name}
                </span>
                <span className="block text-[11px] uppercase tracking-[0.08em] text-slate-400">
                  Classes VI–X • Hailakandi
                </span>
              </div>
            </div>
            <p className="text-sm text-slate-300 leading-relaxed max-w-sm">
              {institution.tagline}
            </p>
            {(social?.facebookUrl || social?.instagramUrl) && (
              <div className="flex gap-5 mt-5 text-xs">
                {social.facebookUrl && (
                  <a
                    href={social.facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-slate-300 hover:text-enlight-gold underline underline-offset-4 transition-colors"
                  >
                    Facebook
                  </a>
                )}
                {social.instagramUrl && (
                  <a
                    href={social.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-slate-300 hover:text-enlight-gold underline underline-offset-4 transition-colors"
                  >
                    Instagram
                  </a>
                )}
              </div>
            )}
          </div>

          {/* Academic Navigation */}
          <div className="md:col-span-2">
            <h3 className="font-heading font-semibold text-white text-xs uppercase tracking-[0.08em] mb-4">
              Academics
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-300">
              <li>
                <Link href="/academics" className="hover:text-white transition-colors">
                  Programmes (VI–X)
                </Link>
              </li>
              <li>
                <Link href="/academics#subjects" className="hover:text-white transition-colors">
                  Subjects Offered
                </Link>
              </li>
              <li>
                <Link href="/academics#timings" className="hover:text-white transition-colors">
                  Batch Schedule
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
            <h3 className="font-heading font-semibold text-white text-xs uppercase tracking-[0.08em] mb-4">
              Admissions &amp; Notices
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-300">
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
                  Institutional Notices
                </Link>
              </li>
              <li>
                <Link href="/admin/login" className="hover:text-white transition-colors">
                  Administrator Login
                </Link>
              </li>
            </ul>
          </div>

          {/* Verified Contact */}
          <div className="md:col-span-3">
            <h3 className="font-heading font-semibold text-white text-xs uppercase tracking-[0.08em] mb-4">
              Contact
            </h3>
            <ul className="space-y-3 text-sm text-slate-300">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-enlight-gold shrink-0 mt-0.5" />
                <span className="leading-relaxed">{institution.address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-enlight-gold shrink-0" />
                <a
                  href={`tel:${institution.phone_primary.replace(/\s+/g, "")}`}
                  className="hover:text-white transition-colors"
                >
                  {institution.phone_primary}
                </a>
              </li>
              {institution.email && (
                <li className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-enlight-gold shrink-0" />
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

        <div className="mt-14 pt-6 border-t border-navy-700 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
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
