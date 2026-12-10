import type { Metadata } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://samyraa.vercel.app"),
  title: {
    default: "Samyra — Modern Eastern Wear",
    template: "%s — Samyra",
  },
  description:
    "Ready-to-wear luxury basics and modern Eastern wear in rich burgundy, chocolate brown, and ivory. Custom orders available, delivering across Pakistan and worldwide.",
  keywords: [
    "Samyra",
    "Modern Eastern Wear",
    "Modest Clothing Pakistan",
    "Luxury Basics",
    "Kurta Sets",
    "Ready to Wear Pakistan",
    "Custom Eastern Wear",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    url: "https://samyraa.vercel.app",
    siteName: "Samyra",
    title: "Samyra — Modern Eastern Wear",
    description:
      "Ready-to-wear luxury basics and modern Eastern wear. Custom orders available, delivering across Pakistan and worldwide.",
    images: [
      {
        url: "/images/story-banner.jpg",
        width: 1200,
        height: 675,
        alt: "Samyra — Modern Eastern Wear",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Samyra — Modern Eastern Wear",
    description:
      "Ready-to-wear luxury basics and modern Eastern wear. Delivering across Pakistan and worldwide.",
    images: ["/images/story-banner.jpg"],
  },
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon.png", type: "image/png", sizes: "512x512" },
    ],
    apple: [{ url: "/icon.png", sizes: "512x512" }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${inter.variable} ${cormorant.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-ivory text-ink">
        {children}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
