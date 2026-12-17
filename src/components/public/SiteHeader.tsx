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
  { href: "/announcements", label: "Announcements" },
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
      <div className="bg-navy text-white text-xs">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-9 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0 shrink-0">
            <span className="inline-flex items-center gap-1.5 text-slate-200 truncate">
              <MapPin className="w-3.5 h-3.5 text-enlight-gold shrink-0" />
              <span className="truncate">Hailakandi, Assam</span>
            </span>
            <a
              href={`tel:${institution.phone_primary.replace(/\s+/g, "")}`}
              className="hidden sm:inline-flex items-center gap-1.5 text-slate-200 hover:text-white transition-colors"
            >
              <Phone className="w-3.5 h-3.5 text-enlight-gold shrink-0" />
              <span>{institution.phone_primary}</span>
            </a>
          </div>
          {latestAnnouncement ? (
            <Link
              href="/announcements"
              className="hidden md:inline-flex items-center gap-2 text-slate-100 hover:text-enlight-gold transition-colors truncate min-w-0 max-w-xs lg:max-w-md"
            >
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-enlight-gold shrink-0" />
              <span className="truncate">{latestAnnouncement.title}</span>
            </Link>
          ) : (
            <span className="hidden md:inline text-slate-300">
              Session {institution.academic_session}
            </span>
          )}
        </div>
      </div>

      {/* Main Navigation */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-3 group shrink-0">
          <Image
            src={institution.logo_url || "/images/enlight-logo.png"}
            alt={`${institution.institution_name} Logo`}
            width={36}
            height={36}
            className="w-9 h-9 rounded-md object-cover border border-surface-border bg-surface-soft"
            priority
          />
          <div className="leading-tight">
            <span className="block font-heading font-semibold text-base text-navy tracking-tight">
              {institution.institution_name}
            </span>
            <span className="block text-[11px] text-ink-secondary">
              Classes VI–X • CBSE &amp; ASSEB
            </span>
          </div>
        </Link>

        <nav aria-label="Primary" className="hidden lg:flex items-center gap-6">
          {NAV_LINKS.map((link) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-medium transition-colors py-1 border-b-2 ${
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
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 rounded-md bg-navy hover:bg-navy-700 text-white text-sm font-medium transition-colors"
          >
            Admissions
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={mobileOpen}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-md border border-surface-border text-navy hover:bg-surface-soft transition-colors"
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
          <div className="fixed inset-y-0 right-0 w-full max-w-xs bg-white shadow-xl flex flex-col justify-between p-6">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-surface-border">
                <span className="font-heading font-semibold text-navy">
                  Menu
                </span>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close navigation menu"
                  className="inline-flex items-center justify-center w-9 h-9 rounded-md border border-surface-border text-ink-secondary hover:text-navy"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="mt-6 flex flex-col gap-1" aria-label="Mobile">
                {NAV_LINKS.map((link) => {
                  const active =
                    link.href === "/"
                      ? pathname === "/"
                      : pathname.startsWith(link.href);
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      className={`px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                        active
                          ? "bg-navy-50 text-navy font-semibold"
                          : "text-ink-primary hover:bg-surface-soft"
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
                className="block w-full text-center px-4 py-2.5 rounded-md bg-navy text-white text-sm font-medium hover:bg-navy-700"
              >
                Apply for Admission
              </Link>
              <a
                href={`tel:${institution.phone_primary.replace(/\s+/g, "")}`}
                className="block w-full text-center px-4 py-2.5 rounded-md border border-surface-border text-navy text-sm font-medium hover:bg-surface-soft"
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
