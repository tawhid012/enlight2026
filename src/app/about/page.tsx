import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BookOpen, CheckCircle2, ShieldCheck, Target, Users } from "lucide-react";
import { PublicShell } from "@/components/public/PublicShell";
import { getPublicSiteData } from "@/lib/repository";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn about Enlight Coaching Centre's educational philosophy, teaching approach, and Managing Director Murshidul Alom Laskar in Hailakandi, Assam.",
  alternates: { canonical: "/about" },
};

export default async function AboutPage() {
  const { content, subjects, institution } = await getPublicSiteData();
  const pillarIcons = [BookOpen, Target, Users, ShieldCheck];

  return (
    <PublicShell>
      <section className="bg-gradient-to-r from-navy to-royal text-white py-14 md:py-16">
        <div className="max-w-institutional mx-auto px-4 sm:px-6 lg:px-8">
          <span className="inline-block px-3 py-1 rounded-full bg-enlight-gold text-navy text-xs font-heading font-bold uppercase tracking-wider mb-3">
            About the Institution
          </span>
          <h1
            className="font-heading font-extrabold text-white max-w-3xl leading-tight"
            style={{ fontSize: "clamp(2rem, 3.6vw, 2.75rem)" }}
          >
            {content.about.title}
          </h1>
          <p className="text-base text-blue-100 mt-3 max-w-2xl leading-relaxed">
            {content.about.intro}
          </p>
        </div>
      </section>

      {/* Teaching Philosophy & Pillars */}
      <section className="py-14 md:py-20 bg-surface-soft border-b border-surface-border">
        <div className="max-w-institutional mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-10">
            <span className="text-xs font-heading font-bold uppercase tracking-wider text-royal">
              Our Pedagogy
            </span>
            <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-navy mt-1 mb-3">
              Teaching Approach &amp; Academic Standards
            </h2>
            <p className="text-sm sm:text-base text-ink-secondary leading-relaxed">
              {content.about.philosophy}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {content.about.pillars.map((p, idx) => {
              const Icon = pillarIcons[idx % pillarIcons.length];
              return (
                <div
                  key={p.title}
                  className="relative bg-white rounded-2xl border border-surface-border p-6 shadow-sm overflow-hidden"
                >
                  <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-navy via-royal to-enlight-gold" />
                  <div className="flex items-center justify-between mb-4 pt-1">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-royal to-navy text-white flex items-center justify-center">
                      <Icon className="w-5 h-5 text-enlight-gold" />
                    </div>
                    <span className="font-heading font-extrabold text-2xl text-navy/10">
                      0{idx + 1}
                    </span>
                  </div>
                  <h3 className="font-heading text-base font-bold text-navy">{p.title}</h3>
                  <p className="text-xs sm:text-sm text-ink-secondary mt-2 leading-relaxed">
                    {p.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Curriculum & Weekly Learning Structure */}
      <section className="py-14 md:py-20 bg-white border-b border-surface-border">
        <div className="max-w-institutional mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-6 space-y-5">
            <span className="text-xs font-heading font-bold uppercase tracking-wider text-royal">
              Academic Scope
            </span>
            <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-navy">
              Built for Classes VI–XII (CBSE, ASSEB &amp; Senior Secondary)
            </h2>
            <p className="text-sm sm:text-base text-ink-secondary leading-relaxed">
              We support students across middle school, secondary board years, and senior secondary streams so they build durable subject mastery rather than relying on last-minute memorization.
            </p>
            <div className="space-y-3 pt-2">
              <div className="p-4 rounded-xl bg-surface-soft border border-surface-border">
                <h3 className="font-heading font-bold text-navy text-sm">
                  Classes VI – VIII (Foundation)
                </h3>
                <p className="text-xs sm:text-sm text-ink-secondary mt-1">
                  Strengthening core concepts in language, mathematics, science, and social studies alongside disciplined study habits.
                </p>
              </div>
              <div className="p-4 rounded-xl bg-surface-soft border border-surface-border">
                <h3 className="font-heading font-bold text-navy text-sm">
                  Classes IX – X (Secondary &amp; Board Preparation)
                </h3>
                <p className="text-xs sm:text-sm text-ink-secondary mt-1">
                  Structured syllabus coverage, regular assessments, and focused doubt-clearing for school and board examinations.
                </p>
              </div>
              <div className="p-4 rounded-xl bg-surface-soft border border-surface-border">
                <h3 className="font-heading font-bold text-navy text-sm">
                  Classes XI – XII (Senior Secondary)
                </h3>
                <p className="text-xs sm:text-sm text-ink-secondary mt-1">
                  Stream-specific instruction and assessments tailored to administrator-configured Senior Secondary offerings.
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 bg-gradient-to-br from-navy to-royal text-white rounded-2xl p-6 sm:p-8 shadow-md">
            <span className="inline-block px-3 py-1 rounded-full bg-enlight-gold text-navy text-[11px] font-heading font-bold uppercase tracking-wider mb-4">
              How We Teach
            </span>
            <h3 className="font-heading font-bold text-xl text-white mb-4">
              Structured Learning Cycle
            </h3>
            <ul className="space-y-3.5 text-sm text-blue-100">
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-4 h-4 text-enlight-gold shrink-0 mt-1" />
                <span>
                  <strong className="text-white">Concept-First Instruction:</strong> Every topic is explained from fundamentals before moving to exercises.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-4 h-4 text-enlight-gold shrink-0 mt-1" />
                <span>
                  <strong className="text-white">Core Subject Coverage:</strong>{" "}
                  {subjects.map((s) => s.name).join(", ")}.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-4 h-4 text-enlight-gold shrink-0 mt-1" />
                <span>
                  <strong className="text-white">Small Batch Attention:</strong> Controlled batch strength so teachers can monitor each student&apos;s progress.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-4 h-4 text-enlight-gold shrink-0 mt-1" />
                <span>
                  <strong className="text-white">Regular Assessments &amp; Doubt Clearing:</strong> Periodic evaluations and dedicated support sessions.
                </span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Managing Director */}
      <section className="py-14 md:py-20 bg-surface-soft border-b border-surface-border">
        <div className="max-w-institutional mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-2xl border border-surface-border p-6 sm:p-10 grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 items-center shadow-sm">
            <div className="md:col-span-4 flex justify-center">
              <div className="relative w-60 sm:w-64">
                <div
                  aria-hidden="true"
                  className="absolute -inset-2.5 rounded-2xl bg-gradient-to-br from-royal to-navy -rotate-2"
                />
                <div
                  aria-hidden="true"
                  className="absolute -bottom-2 -right-2 w-14 h-14 rounded-full bg-enlight-gold"
                />
                <div className="relative aspect-[4/5] rounded-xl overflow-hidden border-4 border-white shadow-lg bg-white">
                  <Image
                    src={content.director.photoUrl || "/images/director-murshidul.png"}
                    alt={`${content.director.name}, ${content.director.designation}`}
                    width={332}
                    height={416}
                    loading="eager"
                    className="w-full h-full object-cover object-top"
                  />
                </div>
              </div>
            </div>
            <div className="md:col-span-8">
              <span className="inline-block px-3 py-1 rounded-full bg-navy text-enlight-gold text-xs font-heading font-bold uppercase tracking-wider mb-3">
                Institutional Leadership
              </span>
              <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-navy">
                {content.director.name}
              </h2>
              <p className="text-sm font-heading font-bold text-royal mt-0.5 mb-4">
                {content.director.designation}
              </p>
              <p className="text-sm sm:text-base text-ink-primary leading-relaxed mb-3">
                {content.director.bio}
              </p>
              <p className="text-sm text-ink-secondary leading-relaxed mb-5">
                {content.director.vision}
              </p>
              {content.director.quote && (
                <blockquote className="p-4 rounded-xl bg-surface-soft border-l-4 border-enlight-gold text-sm sm:text-base italic text-navy mb-6">
                  &ldquo;{content.director.quote}&rdquo;
                </blockquote>
              )}
              <Link
                href="/admissions"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-royal hover:bg-navy text-white text-sm font-heading font-bold transition-colors"
              >
                <span>Apply for Admission</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* FAQs */}
      {content.faqs?.length > 0 && (
        <section className="py-14 md:py-16 bg-white">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="font-heading text-2xl font-extrabold text-navy text-center mb-8">
              Frequently Asked Questions
            </h2>
            <div className="space-y-4">
              {content.faqs.map((faq) => (
                <div
                  key={faq.question}
                  className="p-5 rounded-xl border border-surface-border bg-surface-soft"
                >
                  <h3 className="font-heading font-bold text-navy text-sm sm:text-base">
                    {faq.question}
                  </h3>
                  <p className="text-xs sm:text-sm text-ink-secondary mt-1.5 leading-relaxed">
                    {faq.answer}
                  </p>
                </div>
              ))}
            </div>
            <p className="text-center text-xs text-ink-secondary mt-6">
              Need more details? Call {institution.phone_primary} or{" "}
              <Link href="/contact" className="text-royal font-semibold underline">
                visit our centre
              </Link>
              .
            </p>
          </div>
        </section>
      )}
    </PublicShell>
  );
}
