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
      <section className="bg-surface-soft border-b border-surface-border py-14">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <h1 className="font-heading text-3xl font-semibold text-navy">
            Privacy Policy
          </h1>
          <p className="text-sm text-ink-secondary mt-2">
            {institution.institution_name} • Hailakandi, Assam
          </p>
        </div>
      </section>

      <section className="py-12 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-6 text-sm text-ink-secondary leading-relaxed">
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
                className="text-enlight-blue underline"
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
