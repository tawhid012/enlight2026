"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { ArrowRight, MapPin, Menu, Phone, X } from "lucide-react";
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
    <header className="sticky top-0 z-40 bg-white border-b border-surface-border shadow-sm">
      {/* Top Royal Blue Gradient Utility & Notice Strip */}
      <div className="bg-gradient-to-r from-navy via-navy-700 to-royal text-white text-xs border-b border-enlight-gold/40">
        <div className="max-w-institutional mx-auto px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0 shrink-0">
            <span className="inline-flex items-center gap-1.5 text-blue-100 truncate">
              <MapPin className="w-3.5 h-3.5 text-enlight-gold shrink-0" />
              <span className="truncate font-medium">Hailakandi, Assam</span>
            </span>
            <span className="hidden sm:inline text-white/25">|</span>
            <span className="hidden sm:inline text-blue-100 font-medium">
              Classes VI–XII • CBSE, ASSEB &amp; Senior Secondary
            </span>
          </div>

          {latestAnnouncement ? (
            <Link
              href="/announcements"
              className="hidden md:inline-flex items-center gap-2 text-white hover:text-enlight-gold transition-colors duration-200 truncate min-w-0 max-w-xs lg:max-w-lg font-medium"
            >
              <span className="px-2 py-0.5 rounded-full bg-enlight-gold text-navy text-[10px] font-heading font-extrabold uppercase tracking-wider shrink-0">
                Notice
              </span>
              <span className="truncate">{latestAnnouncement.title}</span>
            </Link>
          ) : (
            <span className="hidden md:inline text-blue-100 font-medium">
              Academic Session {institution.academic_session}
            </span>
          )}
        </div>
      </div>

      {/* Main Institutional Navigation Bar */}
      <div className="max-w-institutional mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-3 sm:gap-4">
        <Link href="/" className="flex items-center gap-3.5 group shrink-0">
          <div className="p-0.5 rounded-xl bg-gradient-to-br from-royal to-enlight-gold shadow-sm">
            <Image
              src={institution.logo_url || "/images/enlight-logo.png"}
              alt={`${institution.institution_name} Official Logo`}
              width={48}
              height={48}
              className="w-11 h-11 sm:w-12 sm:h-12 rounded-[10px] object-cover bg-white"
              priority
            />
          </div>
          <div className="leading-tight">
            <span className="block font-heading font-extrabold text-base sm:text-lg text-navy tracking-tight group-hover:text-royal transition-colors">
              {institution.institution_name}
            </span>
            <span className="block text-[10.5px] font-heading font-bold uppercase tracking-[0.1em] text-royal mt-0.5">
              Classes VI–XII • Hailakandi
            </span>
          </div>
        </Link>

        <nav aria-label="Primary" className="hidden lg:flex items-center gap-1">
          {NAV_LINKS.map((link) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`px-3 xl:px-3.5 py-2 rounded-full text-sm font-heading font-semibold whitespace-nowrap transition-all duration-200 ${
                  active
                    ? "bg-royal-light text-royal shadow-sm ring-1 ring-blue-200"
                    : "text-ink-primary hover:text-royal hover:bg-surface-soft"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5">
          <a
            href={`tel:${institution.phone_primary.replace(/\s+/g, "")}`}
            className="hidden xl:inline-flex items-center gap-2 pl-2 pr-4 py-1.5 rounded-full border border-surface-border bg-surface-soft hover:border-royal text-navy text-xs font-heading font-bold transition-colors"
          >
            <span className="w-6 h-6 rounded-full bg-royal text-white flex items-center justify-center">
              <Phone className="w-3 h-3" />
            </span>
            <span>{institution.phone_primary}</span>
          </a>
          <Link
            href="/admissions"
            className="hidden sm:inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-full bg-gradient-to-r from-royal to-navy hover:from-navy hover:to-royal text-white text-sm font-heading font-bold shadow-md transition-all duration-200"
          >
            <span>Enroll Now</span>
            <ArrowRight className="w-3.5 h-3.5 text-enlight-gold" />
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={mobileOpen}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-surface-border text-navy hover:bg-surface-soft transition-colors"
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
            className="fixed inset-0 bg-navy-900/60"
            onClick={() => setMobileOpen(false)}
          />
          <div className="fixed inset-y-0 right-0 w-full max-w-[300px] bg-white shadow-2xl flex flex-col justify-between p-5 overflow-y-auto">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-surface-border">
                <div className="flex items-center gap-2.5">
                  <Image
                    src={institution.logo_url || "/images/enlight-logo.png"}
                    alt=""
                    width={32}
                    height={32}
                    className="w-8 h-8 rounded-lg object-cover border border-surface-border"
                  />
                  <span className="font-heading font-bold text-navy text-sm">
                    Menu
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close navigation menu"
                  className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-surface-border text-ink-secondary hover:text-navy active:scale-95 transition-transform"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="mt-4 flex flex-col gap-1" aria-label="Mobile">
                {[...NAV_LINKS, { href: "/announcements", label: "Announcements" }].map(
                  (link) => {
                    const active =
                      link.href === "/"
                        ? pathname === "/"
                        : pathname.startsWith(link.href);
                    return (
                      <Link
                        key={link.href}
                        href={link.href}
                        className={`px-4 py-3 rounded-xl text-[15px] font-heading font-semibold transition-all active:scale-[0.99] ${
                          active
                            ? "bg-royal-light text-royal border-l-4 border-enlight-gold"
                            : "text-ink-primary hover:bg-surface-soft"
                        }`}
                      >
                        {link.label}
                      </Link>
                    );
                  }
                )}
              </nav>
            </div>

            <div className="pt-5 border-t border-surface-border space-y-2.5">
              <Link
                href="/admissions"
                className="flex items-center justify-center gap-2 w-full px-4 py-3 rounded-full bg-gradient-to-r from-royal to-navy text-white text-sm font-heading font-bold shadow-sm active:scale-[0.98] transition-transform"
              >
                <span>Enroll Now</span>
                <ArrowRight className="w-4 h-4 text-enlight-gold" />
              </Link>
              <a
                href={`tel:${institution.phone_primary.replace(/\s+/g, "")}`}
                className="flex items-center justify-center gap-2 w-full px-4 py-3 rounded-full border border-surface-border text-navy text-sm font-heading font-semibold hover:bg-surface-soft active:scale-[0.98] transition-all"
              >
                <Phone className="w-4 h-4 text-royal" />
                <span>Call {institution.phone_primary}</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
