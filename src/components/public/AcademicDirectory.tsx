"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Clock, Layers } from "lucide-react";
import type {
  AcademicProgramme,
  AcademicStream,
  Batch,
  StreamSubjectMapping,
  Subject,
} from "@/lib/types";
import { formatTime12h } from "@/lib/utils";

interface AcademicDirectoryProps {
  programmes: AcademicProgramme[];
  streams: AcademicStream[];
  streamSubjects: StreamSubjectMapping[];
  subjects: Subject[];
  batches: Batch[];
}

export function AcademicDirectory({
  programmes,
  streams,
  streamSubjects,
  subjects,
  batches,
}: AcademicDirectoryProps) {
  const [selectedId, setSelectedId] = useState<string>(programmes[0]?.id ?? "");
  const activeProgramme =
    programmes.find((p) => p.id === selectedId) ?? programmes[0];

  if (!activeProgramme) {
    return (
      <div className="p-8 border border-surface-border bg-surface-soft text-center text-sm text-ink-secondary rounded-xl">
        Academic programmes are currently being updated by the institution.
      </div>
    );
  }

  const isSeniorSecondary =
    activeProgramme.class_code === "XI" || activeProgramme.class_code === "XII";

  // Never auto-reuse VI-X subjects for XI & XII!
  const programmeSubjects = isSeniorSecondary
    ? []
    : activeProgramme.subject_ids?.length
    ? subjects.filter((s) => activeProgramme.subject_ids!.includes(s.id))
    : subjects.filter((s) => ["ENG", "EGR", "MATH", "SCI", "SST"].includes(s.code));

  const programmeBatches = batches.filter((b) => b.programme_id === activeProgramme.id);

  return (
    <div className="border border-surface-border rounded-2xl bg-white overflow-hidden shadow-sm">
      {/* Class Selector Tabs */}
      <div
        role="tablist"
        aria-label="Academic Classes"
        className="grid grid-cols-4 sm:flex sm:flex-wrap border-b border-surface-border bg-surface-soft"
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
              className={`px-2 py-3 sm:px-5 sm:py-3.5 text-xs sm:text-sm font-heading font-semibold transition-colors duration-150 border-b-2 text-center ${
                isSelected
                  ? "bg-white text-royal border-enlight-gold"
                  : "text-ink-secondary border-transparent hover:text-navy hover:bg-white/60"
              }`}
            >
              {prog.class_label}
            </button>
          );
        })}
      </div>

      {/* Selected Class Panel */}
      <div className="p-5 sm:p-8" role="tabpanel">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6 pb-6 border-b border-surface-border">
          <div>
            <span className="text-[11px] font-heading font-bold uppercase tracking-wider text-royal">
              {isSeniorSecondary ? "Senior Secondary Programme" : "Academic Programme"}
            </span>
            <h3 className="font-heading text-2xl sm:text-3xl font-extrabold text-navy mt-1">
              {activeProgramme.class_label}
            </h3>
            <p className="text-sm text-ink-secondary mt-2 max-w-2xl leading-relaxed">
              {activeProgramme.description}
            </p>
            {activeProgramme.eligibility && (
              <p className="text-xs text-ink-secondary mt-2.5">
                <strong className="text-ink-primary font-semibold">Eligibility:</strong>{" "}
                {activeProgramme.eligibility}
              </p>
            )}
          </div>
          <Link
            href={`/admissions?class=${encodeURIComponent(activeProgramme.class_label)}`}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-royal hover:bg-navy text-white text-sm font-heading font-bold shrink-0 transition-colors self-start"
          >
            <span>Apply for {activeProgramme.class_label}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pt-6">
          {/* Subjects or Senior Secondary Streams */}
          {isSeniorSecondary ? (
            <div>
              <h4 className="font-heading text-xs font-bold uppercase tracking-wider text-ink-secondary flex items-center gap-2 mb-4">
                <Layers className="w-4 h-4 text-royal" />
                <span>Configured Streams &amp; Subjects</span>
              </h4>
              {streams.length === 0 ? (
                <div className="p-5 rounded-xl bg-surface-soft border border-surface-border text-sm text-ink-secondary">
                  Senior Secondary streams and subjects for {activeProgramme.class_label} are currently being configured by the administration. Please submit an admission enquiry for stream availability.
                </div>
              ) : (
                <div className="space-y-4">
                  {streams.map((st) => {
                    const mappedIds = streamSubjects
                      .filter(
                        (m) =>
                          m.stream_id === st.id &&
                          m.programme_id === activeProgramme.id
                      )
                      .map((m) => m.subject_id);
                    const streamSubjs = subjects.filter((s) => mappedIds.includes(s.id));
                    return (
                      <div
                        key={st.id}
                        className="p-4 rounded-xl border border-surface-border bg-surface-soft"
                      >
                        <p className="font-heading font-bold text-navy text-sm">
                          {st.name} Stream
                        </p>
                        <p className="text-xs text-ink-secondary mt-0.5">
                          {st.description}
                        </p>
                        {streamSubjs.length > 0 ? (
                          <div className="mt-3 flex flex-wrap gap-1.5">
                            {streamSubjs.map((sub) => (
                              <span
                                key={sub.id}
                                className="px-2.5 py-1 rounded bg-white border border-surface-border text-xs font-medium text-navy"
                              >
                                {sub.name}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <p className="text-xs text-ink-muted mt-2">
                            Subjects will be finalized upon batch confirmation.
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            <div>
              <h4 className="font-heading text-xs font-bold uppercase tracking-wider text-ink-secondary flex items-center gap-2 mb-4">
                <BookOpen className="w-4 h-4 text-royal" />
                <span>Subjects Covered</span>
              </h4>
              <div className="divide-y divide-surface-border border border-surface-border rounded-xl overflow-hidden">
                {programmeSubjects.map((sub) => (
                  <div
                    key={sub.id}
                    className="px-4 py-3 flex items-start justify-between gap-4 bg-white"
                  >
                    <div>
                      <p className="text-sm font-semibold text-navy">{sub.name}</p>
                      {sub.description && (
                        <p className="text-xs text-ink-secondary mt-0.5">
                          {sub.description}
                        </p>
                      )}
                    </div>
                    <span className="text-[11px] font-mono text-royal bg-royal-light px-2 py-0.5 rounded shrink-0">
                      {sub.code}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Available Batches */}
          <div>
            <h4 className="font-heading text-xs font-bold uppercase tracking-wider text-ink-secondary flex items-center gap-2 mb-4">
              <Clock className="w-4 h-4 text-royal" />
              <span>Available Batches &amp; Timings</span>
            </h4>
            {programmeBatches.length === 0 ? (
              <p className="text-sm text-ink-secondary p-4 border border-surface-border rounded-xl bg-surface-soft">
                Batch schedule for {activeProgramme.class_label} will be assigned upon admission confirmation.
              </p>
            ) : (
              <div className="space-y-3">
                {programmeBatches.map((batch) => (
                  <div
                    key={batch.id}
                    className="p-4 border border-surface-border rounded-xl bg-surface-soft flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div>
                      <p className="text-sm font-bold text-navy">{batch.name}</p>
                      <p className="text-xs text-ink-secondary mt-0.5">
                        {batch.class_days.join(" • ")}
                      </p>
                    </div>
                    <div className="text-sm font-bold text-royal shrink-0">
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
