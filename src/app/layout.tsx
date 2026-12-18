import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://enlightcoaching.in";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Enlight Coaching Centre | Classes VI–XII Academic Coaching, Hailakandi",
    template: "%s | Enlight Coaching Centre",
  },
  description:
    "Enlight Coaching Centre in Hailakandi, Assam offers structured academic coaching for Classes VI–XII across Foundation, Secondary, Board Prep, and Senior Secondary programmes.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: siteUrl,
    siteName: "Enlight Coaching Centre",
    title: "Enlight Coaching Centre | Classes VI–XII Academic Coaching, Hailakandi",
    description:
      "Structured academic learning and personalized guidance for students of Classes VI–XII in Hailakandi, Assam.",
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
    <html lang="en" className={`${inter.variable} ${jakarta.variable}`}>
      <body className="font-sans text-ink-primary bg-white antialiased selection:bg-enlight-gold/35 selection:text-navy">
        {children}
      </body>
    </html>
  );
}
