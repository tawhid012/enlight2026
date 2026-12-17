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
        className="relative w-full max-w-md bg-white rounded-xl border border-surface-border shadow-2xl overflow-hidden"
      >
        <div className="bg-navy px-5 py-3 flex items-center justify-between">
          <div className="inline-flex items-center gap-2 text-xs font-heading font-bold uppercase tracking-wider text-enlight-gold">
            <Award className="w-4 h-4" />
            <span>Scholarship Notice</span>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close scholarship notice"
            className="w-7 h-7 rounded-full bg-white/10 text-white hover:bg-white/20 flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {settings.poster_url && (
          <div className="bg-surface-soft border-b border-surface-border flex items-center justify-center max-h-60 overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={settings.poster_url}
              alt={settings.title}
              className="w-full max-h-60 object-contain"
            />
          </div>
        )}

        <div className="p-6">
          <h2
            id="scholarship-popup-title"
            className="font-heading text-xl font-bold text-navy leading-snug mb-2"
          >
            {settings.title}
          </h2>
          <p className="text-sm text-ink-secondary leading-relaxed mb-4">
            {settings.description}
          </p>

          {associatedExam?.registration_deadline && (
            <p className="text-xs text-ink-secondary flex items-center gap-1.5 mb-5">
              <Calendar className="w-3.5 h-3.5 text-royal" />
              <span>
                Registration Deadline:{" "}
                <strong className="text-navy font-semibold">
                  {formatDateIST(associatedExam.registration_deadline)}
                </strong>
              </span>
            </p>
          )}

          <div className="flex flex-col gap-2">
            <Link
              href="/scholarship"
              onClick={() => setOpen(false)}
              className="w-full py-2.5 px-4 rounded-full bg-royal hover:bg-navy text-white text-sm font-heading font-semibold text-center transition-colors duration-200"
            >
              {settings.cta_label || "Apply for Scholarship"}
            </Link>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="w-full py-2 px-4 rounded-full text-xs font-medium text-ink-secondary hover:text-navy hover:bg-surface-soft transition-colors"
            >
              Skip for now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
