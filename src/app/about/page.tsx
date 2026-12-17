import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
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
      <section className="bg-surface-soft border-b border-surface-border py-14">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <span className="text-xs font-semibold uppercase tracking-wider text-enlight-blue">
            About the Institution
          </span>
          <h1 className="font-heading text-3xl sm:text-4xl font-semibold text-navy mt-1">
            {content.about.title}
          </h1>
          <p className="text-base text-ink-secondary mt-3 max-w-2xl leading-relaxed">
            {content.about.intro}
          </p>
        </div>
      </section>

      <section className="py-14 bg-white border-b border-surface-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5">
            <h2 className="font-heading text-2xl font-semibold text-navy mb-3">
              Teaching Approach
            </h2>
            <p className="text-sm text-ink-secondary leading-relaxed">
              {content.about.philosophy}
            </p>
          </div>
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {content.about.pillars.map((p) => (
              <div
                key={p.title}
                className="p-5 rounded-lg border border-surface-border bg-surface-soft/50"
              >
                <ShieldCheck className="w-5 h-5 text-enlight-blue mb-2.5" />
                <h3 className="font-heading text-base font-semibold text-navy">
                  {p.title}
                </h3>
                <p className="text-xs text-ink-secondary mt-1.5 leading-relaxed">
                  {p.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-14 bg-surface-soft">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="bg-white border border-surface-border rounded-lg p-6 sm:p-10 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            <div className="md:col-span-4 flex justify-center">
              <div className="w-56 h-64 rounded-lg overflow-hidden border border-surface-border bg-surface-soft">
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
              <span className="text-xs font-semibold uppercase tracking-wider text-enlight-blue">
                Leadership
              </span>
              <h2 className="font-heading text-2xl font-semibold text-navy mt-1">
                {content.director.name}
              </h2>
              <p className="text-sm text-ink-secondary mb-4">
                {content.director.designation}
              </p>
              <p className="text-sm text-ink-primary leading-relaxed mb-3">
                {content.director.bio}
              </p>
              <p className="text-sm text-ink-secondary leading-relaxed mb-5">
                {content.director.vision}
              </p>
              <blockquote className="pl-4 border-l-2 border-enlight-gold text-sm italic text-navy mb-6">
                &ldquo;{content.director.quote}&rdquo;
              </blockquote>
              <Link
                href="/admissions"
                className="inline-flex px-5 py-2.5 rounded-md bg-navy hover:bg-navy-700 text-white text-sm font-medium transition-colors"
              >
                Apply for Admission
              </Link>
            </div>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
