import type { Metadata } from "next";
import { Inter, Manrope } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
  weight: ["500", "600", "700"],
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://enlightcoaching.in";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Enlight Coaching Centre | Classes VI–X Academic Coaching, Hailakandi",
    template: "%s | Enlight Coaching Centre",
  },
  description:
    "Enlight Coaching Centre in Hailakandi, Assam offers structured CBSE & ASSEB academic coaching for Classes VI–X in English, Mathematics, Science, and Social Science.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: siteUrl,
    siteName: "Enlight Coaching Centre",
    title: "Enlight Coaching Centre | Classes VI–X Academic Coaching, Hailakandi",
    description:
      "Structured academic learning and personalized guidance for students of Classes VI–X in Hailakandi, Assam.",
    images: [
      {
        url: "/images/enlight-logo.png",
        width: 256,
        height: 171,
        alt: "Enlight Coaching Centre Official Logo",
      },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${manrope.variable}`}>
      <body className="font-sans text-ink-primary bg-white antialiased selection:bg-enlight-gold/30 selection:text-navy">
        {children}
      </body>
    </html>
  );
}
