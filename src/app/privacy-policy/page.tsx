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
      <section className="bg-gradient-to-r from-navy to-royal text-white py-14 md:py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="inline-block px-3 py-1 rounded-full bg-enlight-gold text-navy text-xs font-heading font-bold uppercase tracking-wider mb-3">
            Legal &amp; Data Protection
          </span>
          <h1
            className="font-heading font-extrabold text-white"
            style={{ fontSize: "clamp(2rem, 3.6vw, 2.65rem)" }}
          >
            Privacy Policy
          </h1>
          <p className="text-sm text-blue-100 mt-2">
            {institution.institution_name} • Hailakandi, Assam
          </p>
        </div>
      </section>

      <section className="py-14 md:py-16 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 text-sm sm:text-[15px] text-ink-secondary leading-[1.75]">
          <div>
            <h2 className="font-heading text-lg font-bold text-navy mb-2">
              1. Information We Collect
            </h2>
            <p>
              When a parent or legal guardian submits an admission enquiry or scholarship registration, we collect only the necessary academic and contact details—student full name, current class, applying class, current school, guardian name, guardian phone number, and optional email or residential address—with explicit guardian consent.
            </p>
          </div>
          <div>
            <h2 className="font-heading text-lg font-bold text-navy mb-2">
              2. How We Use Information
            </h2>
            <p>
              Submitted information is used solely for academic administration: reviewing admission enquiries, organizing scholarship examinations, assigning batches, issuing official fee receipts, and sending consented fee due reminders to guardians.
            </p>
          </div>
          <div>
            <h2 className="font-heading text-lg font-bold text-navy mb-2">
              3. Protection of Minor Student Records
            </h2>
            <p>
              Enlight Coaching Centre serves students in Classes VI–XII. Student records, guardian phone numbers, and fee ledgers are strictly private, protected by server-side access controls and database Row Level Security, and accessible only to authorized institution administrators. Student data is never published publicly or sold to third parties.
            </p>
          </div>
          <div>
            <h2 className="font-heading text-lg font-bold text-navy mb-2">
              4. Fee Payments &amp; Financial Security
            </h2>
            <p>
              Online fee payments, when enabled, are processed through Razorpay&apos;s secure payment infrastructure and verified server-side. Enlight Coaching Centre never collects or stores debit card, credit card, or UPI PIN credentials.
            </p>
          </div>
          <div>
            <h2 className="font-heading text-lg font-bold text-navy mb-2">
              5. Data Retention, Correction &amp; Deletion
            </h2>
            <p>
              Enquiry and enrollment records are retained only as long as necessary for institutional administration and financial recordkeeping. Parents or legal guardians may request access, correction, or deletion of enquiry records by contacting the coaching centre office at{" "}
              <a
                href={`tel:${institution.phone_primary.replace(/\s+/g, "")}`}
                className="text-royal font-semibold underline"
              >
                {institution.phone_primary}
              </a>
              {institution.email ? (
                <>
                  {" "}or{" "}
                  <a href={`mailto:${institution.email}`} className="text-royal font-semibold underline">
                    {institution.email}
                  </a>
                </>
              ) : null}
              .
            </p>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
