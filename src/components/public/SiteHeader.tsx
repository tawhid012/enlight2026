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
    <header className="sticky top-0 z-40 bg-white border-b border-surface-border shadow-sm">
      {/* Top Royal Blue Announcement & Utility Strip */}
      <div className="bg-navy text-white text-xs">
        <div className="max-w-institutional mx-auto px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0 shrink-0">
            <span className="inline-flex items-center gap-1.5 text-blue-100 truncate">
              <MapPin className="w-3.5 h-3.5 text-enlight-gold shrink-0" />
              <span className="truncate">Hailakandi, Assam</span>
            </span>
            <span className="hidden sm:inline text-blue-300/60">|</span>
            <span className="hidden sm:inline text-blue-100">
              Classes VI–X • CBSE &amp; ASSEB
            </span>
          </div>

          {latestAnnouncement ? (
            <Link
              href="/announcements"
              className="hidden md:inline-flex items-center gap-2 text-white hover:text-enlight-gold transition-colors duration-200 truncate min-w-0 max-w-xs lg:max-w-lg font-medium"
            >
              <span className="px-1.5 py-0.5 rounded bg-enlight-gold text-navy text-[10px] font-bold uppercase tracking-wider shrink-0">
                Notice
              </span>
              <span className="truncate">{latestAnnouncement.title}</span>
            </Link>
          ) : (
            <span className="hidden md:inline text-blue-100">
              Academic Session {institution.academic_session}
            </span>
          )}
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="max-w-institutional mx-auto px-4 sm:px-6 lg:px-8 h-[76px] flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-3 group shrink-0">
          <Image
            src={institution.logo_url || "/images/enlight-logo.png"}
            alt={`${institution.institution_name} Official Logo`}
            width={48}
            height={48}
            className="w-11 h-11 sm:w-12 sm:h-12 rounded-lg object-cover border border-surface-border bg-surface-soft"
            priority
          />
          <div className="leading-tight">
            <span className="block font-heading font-bold text-base sm:text-lg text-navy tracking-tight group-hover:text-royal transition-colors">
              {institution.institution_name}
            </span>
            <span className="block text-[11px] font-medium text-ink-secondary">
              Quality Coaching • Classes VI–X
            </span>
          </div>
        </Link>

        <nav aria-label="Primary" className="hidden lg:flex items-center gap-7">
          {NAV_LINKS.map((link) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-heading font-semibold py-1.5 border-b-2 transition-colors duration-200 ${
                  active
                    ? "text-royal border-enlight-gold"
                    : "text-ink-primary border-transparent hover:text-royal"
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
            className="hidden xl:inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-surface-border bg-surface-soft hover:bg-navy-50 text-navy text-xs font-heading font-semibold transition-colors"
          >
            <Phone className="w-3.5 h-3.5 text-royal" />
            <span>{institution.phone_primary}</span>
          </a>
          <Link
            href="/admissions"
            className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-royal hover:bg-navy text-white text-sm font-heading font-semibold shadow-sm transition-colors duration-200"
          >
            Enroll Now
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
          <div className="fixed inset-y-0 right-0 w-full max-w-xs bg-white shadow-2xl flex flex-col justify-between p-6">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-surface-border">
                <span className="font-heading font-bold text-navy text-base">
                  Menu
                </span>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close navigation menu"
                  className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-surface-border text-ink-secondary hover:text-navy"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="mt-5 flex flex-col gap-1" aria-label="Mobile">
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
                        className={`px-4 py-2.5 rounded-lg text-sm font-heading font-semibold transition-colors ${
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

            <div className="pt-6 border-t border-surface-border space-y-3">
              <Link
                href="/admissions"
                className="block w-full text-center px-4 py-2.5 rounded-full bg-royal text-white text-sm font-heading font-semibold hover:bg-navy transition-colors"
              >
                Enroll Now
              </Link>
              <a
                href={`tel:${institution.phone_primary.replace(/\s+/g, "")}`}
                className="block w-full text-center px-4 py-2.5 rounded-full border border-surface-border text-navy text-sm font-heading font-semibold hover:bg-surface-soft transition-colors"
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
