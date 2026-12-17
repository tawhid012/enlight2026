import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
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
  const { content } = await getPublicSiteData();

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

      <section className="py-16 md:py-24 bg-white border-b border-surface-border">
        <div className="max-w-institutional mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
          <div className="lg:col-span-5">
            <p className="text-xs font-heading font-semibold uppercase tracking-[0.12em] text-oxford">
              Pedagogy
            </p>
            <h2 className="font-editorial text-2xl sm:text-3xl font-medium text-navy mt-2 mb-4">
              Teaching Approach
            </h2>
            <p className="text-sm sm:text-[15px] text-ink-secondary leading-[1.75]">
              {content.about.philosophy}
            </p>
          </div>
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-8">
            {content.about.pillars.map((p, idx) => (
              <div key={p.title} className="pt-5 border-t border-surface-border">
                <span className="font-mono text-xs text-oxford">0{idx + 1}</span>
                <h3 className="font-heading text-lg font-semibold text-navy mt-1.5">
                  {p.title}
                </h3>
                <p className="text-sm text-ink-secondary mt-2 leading-relaxed">
                  {p.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24 bg-surface-porcelain">
        <div className="max-w-institutional mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-16 items-center">
          <div className="md:col-span-4 flex justify-center md:justify-start">
            <div className="w-64 sm:w-72 aspect-[4/5] overflow-hidden border border-surface-border bg-white">
              <Image
                src={content.director.photoUrl || "/images/director-murshidul.png"}
                alt={`${content.director.name}, ${content.director.designation}`}
                width={332}
                height={416}
                className="w-full h-full object-cover object-top"
              />
            </div>
          </div>
          <div className="md:col-span-8">
            <p className="text-xs font-heading font-semibold uppercase tracking-[0.12em] text-oxford">
              Institutional Leadership
            </p>
            <h2 className="font-editorial text-2xl sm:text-3xl font-medium text-navy mt-2">
              {content.director.name}
            </h2>
            <p className="text-sm font-heading font-medium text-ink-secondary mt-1 mb-6">
              {content.director.designation}
            </p>
            <p className="text-sm sm:text-[15px] text-ink-primary leading-[1.75] mb-4 max-w-2xl">
              {content.director.bio}
            </p>
            <p className="text-sm sm:text-[15px] text-ink-secondary leading-[1.75] mb-6 max-w-2xl">
              {content.director.vision}
            </p>
            {content.director.quote && (
              <blockquote className="pl-5 border-l-2 border-enlight-gold font-editorial italic text-base sm:text-lg text-navy mb-8 max-w-xl">
                &ldquo;{content.director.quote}&rdquo;
              </blockquote>
            )}
            <Link
              href="/admissions"
              className="inline-flex px-6 py-3 rounded bg-navy hover:bg-oxford text-white text-sm font-heading font-medium transition-colors"
            >
              Apply for Admission
            </Link>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
