"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Clock } from "lucide-react";
import type { AcademicProgramme, Batch, Subject } from "@/lib/types";
import { formatTime12h } from "@/lib/utils";

interface AcademicDirectoryProps {
  programmes: AcademicProgramme[];
  subjects: Subject[];
  batches: Batch[];
}

export function AcademicDirectory({
  programmes,
  subjects,
  batches,
}: AcademicDirectoryProps) {
  const [selectedId, setSelectedId] = useState<string>(programmes[0]?.id ?? "");
  const activeProgramme =
    programmes.find((p) => p.id === selectedId) ?? programmes[0];

  if (!activeProgramme) {
    return (
      <div className="p-8 border border-surface-border bg-surface-ivory text-center text-sm text-ink-secondary">
        Academic programmes are currently being updated by the institution.
      </div>
    );
  }

  const programmeSubjects = activeProgramme.subject_ids?.length
    ? subjects.filter((s) => activeProgramme.subject_ids!.includes(s.id))
    : subjects;

  const programmeBatches = batches.filter(
    (b) => b.programme_id === activeProgramme.id || batches.length <= 2
  );

  return (
    <div className="border border-surface-border bg-white">
      {/* Class Selector Tabs */}
      <div
        role="tablist"
        aria-label="Academic Classes"
        className="flex flex-wrap border-b border-surface-border bg-surface-ivory"
      >
        {programmes.map((prog) => {
          const isSelected = prog.id === activeProgramme.id;
          return (
            <button
              key={prog.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setSelectedId(prog.id)}
              className={`px-6 py-4 text-sm font-heading font-medium transition-colors duration-150 border-b-2 ${
                isSelected
                  ? "bg-white text-navy border-enlight-gold font-semibold"
                  : "text-ink-secondary border-transparent hover:text-navy hover:bg-white/60"
              }`}
            >
              {prog.class_label}
            </button>
          );
        })}
      </div>

      {/* Selected Class Panel */}
      <div className="p-6 sm:p-10" role="tabpanel">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6 pb-8 border-b border-surface-border">
          <div>
            <span className="text-[11px] font-heading font-semibold uppercase tracking-[0.12em] text-oxford">
              Academic Programme
            </span>
            <h3 className="font-editorial text-2xl sm:text-3xl font-medium text-navy mt-1">
              {activeProgramme.class_label}
            </h3>
            <p className="text-sm sm:text-[15px] text-ink-secondary mt-2.5 max-w-2xl leading-relaxed">
              {activeProgramme.description}
            </p>
            {activeProgramme.eligibility && (
              <p className="text-xs text-ink-secondary mt-3">
                <strong className="text-ink-primary font-medium">Eligibility:</strong>{" "}
                {activeProgramme.eligibility}
              </p>
            )}
          </div>
          <Link
            href={`/admissions?class=${encodeURIComponent(activeProgramme.class_label)}`}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-navy hover:bg-oxford text-white text-sm font-heading font-medium shrink-0 transition-colors self-start"
          >
            <span>Apply for {activeProgramme.class_label}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 pt-8">
          {/* Subjects */}
          <div>
            <h4 className="font-heading text-xs font-semibold uppercase tracking-[0.1em] text-ink-secondary flex items-center gap-2 mb-4">
              <BookOpen className="w-4 h-4 text-oxford" />
              <span>Subjects Covered</span>
            </h4>
            <div className="divide-y divide-surface-border border-t border-b border-surface-border">
              {programmeSubjects.map((sub) => (
                <div
                  key={sub.id}
                  className="py-3.5 flex items-start justify-between gap-4"
                >
                  <div>
                    <p className="text-sm font-medium text-navy">{sub.name}</p>
                    {sub.description && (
                      <p className="text-xs text-ink-secondary mt-0.5">
                        {sub.description}
                      </p>
                    )}
                  </div>
                  <span className="text-[11px] font-mono text-ink-secondary shrink-0">
                    {sub.code}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Available Batches */}
          <div>
            <h4 className="font-heading text-xs font-semibold uppercase tracking-[0.1em] text-ink-secondary flex items-center gap-2 mb-4">
              <Clock className="w-4 h-4 text-oxford" />
              <span>Available Batches &amp; Timings</span>
            </h4>
            {programmeBatches.length === 0 ? (
              <p className="text-sm text-ink-secondary py-4 border-t border-surface-border">
                Batch schedule will be assigned upon admission confirmation.
              </p>
            ) : (
              <div className="divide-y divide-surface-border border-t border-b border-surface-border">
                {programmeBatches.map((batch) => (
                  <div
                    key={batch.id}
                    className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div>
                      <p className="text-sm font-semibold text-navy">{batch.name}</p>
                      <p className="text-xs text-ink-secondary mt-0.5">
                        {batch.class_days.join(" • ")}
                      </p>
                    </div>
                    <div className="text-sm font-medium text-oxford shrink-0">
                      {formatTime12h(batch.start_time)} – {formatTime12h(batch.end_time)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
