import type { Metadata, Viewport } from "next";
import { DM_Sans, Playfair_Display, Noto_Sans_Tamil } from "next/font/google";
import "./globals.css";
import { SITE } from "@/data/site";
import SiteChrome from "@/components/SiteChrome";

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
});

const notoTamil = Noto_Sans_Tamil({
  subsets: ["tamil"],
  variable: "--font-tamil-noto",
  display: "swap",
  weight: ["400", "500", "600"],
});

export const viewport: Viewport = {
  themeColor: "#234B35",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title: {
    default: "VIRUPPAM — Traditional Cold Pressed Oils from Theni",
    template: "%s · VIRUPPAM",
  },
  description: SITE.description,
  keywords: [
    "cold pressed oil",
    "wood pressed oil",
    "mara chekku oil",
    "chekku oil",
    "groundnut oil",
    "sesame oil",
    "nallennai",
    "coconut oil",
    "Theni",
    "Vaigai Dam",
    "VIRUPPAM",
  ],
  openGraph: {
    title: "VIRUPPAM — Traditional Cold Pressed Oils from Theni",
    description: SITE.description,
    type: "website",
    locale: "en_IN",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${dmSans.variable} ${playfair.variable} ${notoTamil.variable}`}
    >
      <body className="min-h-screen bg-cream text-charcoal antialiased">
        <SiteChrome>{children}</SiteChrome>
      </body>
    </html>
  );
}
