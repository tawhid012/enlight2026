import type { Metadata } from "next";
import { PublicShell } from "@/components/public/PublicShell";
import { getPublicSiteData } from "@/lib/repository";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Privacy Policy and student data protection standards at Enlight Coaching Centre.",
  alternates: { canonical: "/privacy-policy" },
};

export default async function PrivacyPolicyPage() {
  const { institution } = await getPublicSiteData();

  return (
    <PublicShell>
      <section className="bg-surface-ivory border-b border-surface-border py-16 md:py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-heading font-semibold uppercase tracking-[0.12em] text-oxford">
            Legal &amp; Data Protection
          </p>
          <h1
            className="font-editorial font-medium text-navy mt-2"
            style={{ fontSize: "clamp(2rem, 3.6vw, 2.75rem)" }}
          >
            Privacy Policy
          </h1>
          <p className="text-sm text-ink-secondary mt-3">
            {institution.institution_name} • Hailakandi, Assam
          </p>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 text-sm sm:text-[15px] text-ink-secondary leading-[1.75]">
          <div>
            <h2 className="font-heading text-lg font-semibold text-navy mb-2">
              1. Information We Collect
            </h2>
            <p>
              When a parent or legal guardian submits an admission enquiry or scholarship registration, we collect only the necessary academic and contact details (student name, class, current school, guardian name, phone number, and optional email/address) with explicit guardian consent.
            </p>
          </div>
          <div>
            <h2 className="font-heading text-lg font-semibold text-navy mb-2">
              2. Protection of Minor Student Records
            </h2>
            <p>
              Enlight Coaching Centre serves students in Classes VI–X. Student records, guardian phone numbers, and fee ledgers are strictly private and accessible only to authorized institution administrators. They are never published or shared with third parties for marketing.
            </p>
          </div>
          <div>
            <h2 className="font-heading text-lg font-semibold text-navy mb-2">
              3. Fee Payments &amp; Financial Security
            </h2>
            <p>
              Online fee payments, when enabled, are processed through Razorpay&apos;s secure payment infrastructure. Enlight Coaching Centre does not store debit card, credit card, or UPI PIN credentials.
            </p>
          </div>
          <div>
            <h2 className="font-heading text-lg font-semibold text-navy mb-2">
              4. Data Retention &amp; Deletion Requests
            </h2>
            <p>
              Guardians may request correction or deletion of enquiry records by contacting the coaching centre office at{" "}
              <a
                href={`tel:${institution.phone_primary.replace(/\s+/g, "")}`}
                className="text-oxford underline"
              >
                {institution.phone_primary}
              </a>
              .
            </p>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
