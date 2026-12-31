import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { Inter, Geist_Mono } from "next/font/google";
import { Providers } from "@/components/providers";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
});

const SITE_URL = (
  process.env.NEXT_PUBLIC_APP_URL ?? "https://vidyahq.onrender.com"
).replace(/\/$/, "");

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "VidyaHQ — Institute Portal, Free Student Calculators & Study Guides",
    template: "%s | VidyaHQ",
  },
  description:
    "Smart Education Institute Portal with free student calculators (Percentage, 75% Attendance Target, CGPA Converter, Exam Countdown) and study guides for JEE, NEET, and Board exams.",
  keywords: [
    "VidyaHQ",
    "institute management portal",
    "free student calculators",
    "75 percent attendance calculator",
    "CGPA to percentage converter",
    "percentage calculator for students",
    "exam countdown planner",
    "study guides India",
  ],
  authors: [{ name: "Arif Shekh", url: SITE_URL }],
  creator: "Arif Shekh",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: SITE_URL,
    siteName: "VidyaHQ",
    title: "VidyaHQ — Institute Portal & Free Student Tools",
    description:
      "Manage institute operations cleanly and use free instant student calculators & exam preparation guides — no login required for tools.",
  },
  twitter: {
    card: "summary_large_image",
    title: "VidyaHQ — Institute Portal & Free Student Tools",
    description:
      "Free Percentage, 75% Attendance, CGPA, and Exam Countdown calculators plus study guides.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F7F8FC" },
    { media: "(prefers-color-scheme: dark)", color: "#0B1020" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${inter.variable} ${geistMono.variable}`}>
      <head>
        <meta name="color-scheme" content="light dark" />
        <Script
          src="https://www.googletagmanager.com/gtm.js?id=GTM-K94GPNFM"
          strategy="beforeInteractive"
        />
        <Script id="google-tag-init" strategy="beforeInteractive">
          {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());`}
        </Script>
      </head>
      <body className="min-h-screen bg-background font-sans text-foreground antialiased selection:bg-primary/20 selection:text-primary">
        <a
          href="#main-content"
          className="visually-hidden fixed left-3 top-3 z-[100] rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white shadow-lg"
        >
          Skip to main content
        </a>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
