import type { Metadata } from "next";
import "./globals.css";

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
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Manrope:wght@500;600;700&family=Source+Serif+4:ital,wght@0,400;0,500;0,600;1,400&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans text-ink-primary bg-white antialiased selection:bg-enlight-gold/25 selection:text-navy">
        {children}
      </body>
    </html>
  );
}
