"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Award, Calendar, X } from "lucide-react";
import type { ScholarshipExam, ScholarshipPopupSettings } from "@/lib/types";
import { formatDateIST } from "@/lib/utils";

interface ScholarshipPopupProps {
  settings: ScholarshipPopupSettings;
  exams: ScholarshipExam[];
}

const SESSION_KEY = "enlight_scholarship_popup_seen";

export function ScholarshipPopup({ settings, exams }: ScholarshipPopupProps) {
  const [open, setOpen] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const associatedExam = settings.exam_id
    ? exams.find((e) => e.id === settings.exam_id)
    : exams.find((e) => e.status === "registration_open");

  const now = Date.now();
  const withinWindow =
    (!settings.start_at || new Date(settings.start_at).getTime() <= now) &&
    (!settings.end_at || new Date(settings.end_at).getTime() >= now);

  const isExamOpen = associatedExam?.status === "registration_open";
  const shouldTrigger = Boolean(settings.is_enabled && withinWindow && isExamOpen);

  useEffect(() => {
    if (!shouldTrigger) return;
    try {
      if (sessionStorage.getItem(SESSION_KEY) === "true") return;
    } catch {
      // Ignore
    }

    const delayMs = Math.max(0, (settings.delay_seconds ?? 2) * 1000);
    const timer = window.setTimeout(() => {
      previousFocusRef.current = document.activeElement as HTMLElement | null;
      setOpen(true);
      try {
        sessionStorage.setItem(SESSION_KEY, "true");
      } catch {
        // Ignore
      }
    }, delayMs);

    return () => window.clearTimeout(timer);
  }, [shouldTrigger, settings.delay_seconds]);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    const focusable = dialogRef.current?.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
    );
    focusable?.[0]?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        return;
      }
      if (e.key === "Tab" && focusable && focusable.length > 0) {
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
      previousFocusRef.current?.focus();
    };
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-900/65"
      role="dialog"
      aria-modal="true"
      aria-labelledby="scholarship-popup-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) setOpen(false);
      }}
    >
      <div
        ref={dialogRef}
        className="relative w-full max-w-md bg-white rounded-md border border-surface-border shadow-2xl overflow-hidden"
      >
        <div className="h-1 bg-enlight-gold w-full" />
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Close scholarship notice"
          className="absolute top-3.5 right-3.5 z-10 w-8 h-8 rounded bg-white/95 text-ink-secondary hover:text-navy flex items-center justify-center border border-surface-border transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {settings.poster_url && (
          <div className="bg-surface-ivory border-b border-surface-border flex items-center justify-center max-h-60 overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={settings.poster_url}
              alt={settings.title}
              className="w-full max-h-60 object-contain"
            />
          </div>
        )}

        <div className="p-6 sm:p-7">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-heading font-semibold uppercase tracking-[0.08em] text-oxford mb-2">
            <Award className="w-3.5 h-3.5 text-enlight-gold" />
            <span>Scholarship Announcement</span>
          </div>
          <h2
            id="scholarship-popup-title"
            className="font-editorial text-2xl font-medium text-navy leading-snug mb-2"
          >
            {settings.title}
          </h2>
          <p className="text-sm text-ink-secondary leading-relaxed mb-4">
            {settings.description}
          </p>

          {associatedExam?.registration_deadline && (
            <p className="text-xs text-ink-secondary flex items-center gap-1.5 mb-5">
              <Calendar className="w-3.5 h-3.5 text-oxford" />
              <span>
                Registration Deadline:{" "}
                <strong className="text-navy font-medium">
                  {formatDateIST(associatedExam.registration_deadline)}
                </strong>
              </span>
            </p>
          )}

          <div className="flex flex-col gap-2">
            <Link
              href="/scholarship"
              onClick={() => setOpen(false)}
              className="w-full py-2.5 px-4 rounded bg-navy hover:bg-oxford text-white text-sm font-heading font-medium text-center transition-colors duration-200"
            >
              {settings.cta_label || "Apply for Scholarship"}
            </Link>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="w-full py-2 px-4 rounded text-xs font-medium text-ink-secondary hover:text-navy hover:bg-surface-porcelain transition-colors"
            >
              Skip for now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
