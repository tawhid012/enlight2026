"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { MapPin, Menu, Phone, X } from "lucide-react";
import type { Announcement, InstitutionSettings } from "@/lib/types";

interface SiteHeaderProps {
  institution: InstitutionSettings;
  latestAnnouncement?: Announcement | null;
}

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/academics", label: "Academics" },
  { href: "/scholarship", label: "Scholarship" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader({ institution, latestAnnouncement }: SiteHeaderProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileOpen]);

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-surface-border">
      {/* Top Institutional Utility Bar */}
      <div className="bg-navy text-slate-200 text-xs border-b border-navy-700/60">
        <div className="max-w-institutional mx-auto px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-between gap-4">
          <div className="flex items-center gap-5 min-w-0 shrink-0">
            <span className="inline-flex items-center gap-1.5 text-slate-200 truncate">
              <MapPin className="w-3.5 h-3.5 text-enlight-gold shrink-0" />
              <span className="truncate">Hailakandi, Assam</span>
            </span>
            <a
              href={`tel:${institution.phone_primary.replace(/\s+/g, "")}`}
              className="hidden sm:inline-flex items-center gap-1.5 text-slate-200 hover:text-white transition-colors duration-200"
            >
              <Phone className="w-3.5 h-3.5 text-enlight-gold shrink-0" />
              <span>{institution.phone_primary}</span>
            </a>
          </div>

          {latestAnnouncement ? (
            <Link
              href="/announcements"
              className="hidden md:inline-flex items-center gap-2 text-slate-200 hover:text-enlight-gold transition-colors duration-200 truncate min-w-0 max-w-xs lg:max-w-md"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-enlight-gold shrink-0" />
              <span className="truncate">{latestAnnouncement.title}</span>
            </Link>
          ) : (
            <span className="hidden md:inline text-slate-300">
              Academic Session {institution.academic_session}
            </span>
          )}
        </div>
      </div>

      {/* Main Institutional Navigation (80px height) */}
      <div className="max-w-institutional mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-6">
        <Link href="/" className="flex items-center gap-3.5 group shrink-0">
          <Image
            src={institution.logo_url || "/images/enlight-logo.png"}
            alt={`${institution.institution_name} Official Logo`}
            width={44}
            height={44}
            className="w-11 h-11 rounded object-cover border border-surface-border bg-surface-porcelain"
            priority
          />
          <div className="leading-tight">
            <span className="block font-heading font-semibold text-[17px] text-navy tracking-tight group-hover:text-oxford transition-colors duration-200">
              {institution.institution_name}
            </span>
            <span className="block text-[11px] uppercase tracking-[0.08em] text-ink-secondary mt-0.5">
              Classes VI–X • Hailakandi
            </span>
          </div>
        </Link>

        <nav aria-label="Primary" className="hidden lg:flex items-center gap-8">
          {NAV_LINKS.map((link) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`text-[14.5px] font-heading font-medium py-1.5 border-b-2 transition-colors duration-200 ${
                  active
                    ? "text-navy border-enlight-gold"
                    : "text-ink-secondary border-transparent hover:text-navy"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/admissions"
            className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 rounded bg-navy hover:bg-oxford text-white text-sm font-heading font-medium transition-colors duration-200"
          >
            Admissions
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={mobileOpen}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded border border-surface-border text-navy hover:bg-surface-porcelain transition-colors duration-200"
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Accessible Mobile Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <div
            className="fixed inset-0 bg-navy-900/50"
            onClick={() => setMobileOpen(false)}
          />
          <div className="fixed inset-y-0 right-0 w-full max-w-xs bg-white shadow-2xl flex flex-col justify-between p-6">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-surface-border">
                <span className="font-heading font-semibold text-navy text-base">
                  Navigation
                </span>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close navigation menu"
                  className="inline-flex items-center justify-center w-9 h-9 rounded border border-surface-border text-ink-secondary hover:text-navy"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="mt-6 flex flex-col gap-1" aria-label="Mobile">
                {[...NAV_LINKS, { href: "/announcements", label: "Announcements" }].map((link) => {
                  const active =
                    link.href === "/"
                      ? pathname === "/"
                      : pathname.startsWith(link.href);
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      className={`px-3.5 py-2.5 rounded text-sm font-heading font-medium transition-colors duration-150 ${
                        active
                          ? "bg-surface-ivory text-navy border-l-2 border-enlight-gold"
                          : "text-ink-primary hover:bg-surface-porcelain"
                      }`}
                    >
                      {link.label}
                    </Link>
                  );
                })}
              </nav>
            </div>

            <div className="pt-6 border-t border-surface-border space-y-3">
              <Link
                href="/admissions"
                className="block w-full text-center px-4 py-2.5 rounded bg-navy text-white text-sm font-heading font-medium hover:bg-oxford transition-colors"
              >
                Apply for Admission
              </Link>
              <a
                href={`tel:${institution.phone_primary.replace(/\s+/g, "")}`}
                className="block w-full text-center px-4 py-2.5 rounded border border-surface-border text-navy text-sm font-medium hover:bg-surface-porcelain transition-colors"
              >
                Call {institution.phone_primary}
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
