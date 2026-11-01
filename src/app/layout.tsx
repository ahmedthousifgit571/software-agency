import type { Metadata, Viewport } from "next";
import { Anton, Inter, JetBrains_Mono } from "next/font/google";
import SmoothScrollProvider from "@/components/SmoothScrollProvider";
import "./globals.css";

const anton = Anton({
  variable: "--font-anton",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  axes: ["opsz"],
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "NEXUS STUDIO | Full-Stack & AI Design Agency",
  description:
    "Founder-led digital agency for Web Development, Mobile Apps, AI Automations, n8n Workflows, UI/UX Design and Branding. One team designs and builds your product.",
  openGraph: {
    title: "NEXUS STUDIO | Full-Stack & AI Design Agency",
    description:
      "Founder-led digital agency for Web Development, Mobile Apps, AI Automations, n8n Workflows, UI/UX Design and Branding.",
    type: "website",
  },
};

// Phone browsers paint their toolbar in this colour, so it runs straight into the dark hero.
export const viewport: Viewport = {
  themeColor: "#0a0a0a",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${anton.variable} ${inter.variable} ${jetbrains.variable}`}>
      {/* suppressHydrationWarning: browser extensions such as ColorZilla write attributes onto <body>. */}
      <body suppressHydrationWarning>
        <noscript>
          <style>{`.hero-char{transform:none}`}</style>
        </noscript>
        <SmoothScrollProvider>{children}</SmoothScrollProvider>
      </body>
    </html>
  );
}
