import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { ServiceWorker } from "@/components/layout/service-worker";
import { AppToaster } from "@/components/layout/theme-toggle";
import { SITE_URL } from "@/lib/site";
import { THEME_COLOR, THEME_SCRIPT } from "@/lib/theme";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta", display: "swap" });
const title = "RankBoost AI – YouTube & Instagram SEO Studio";
const description = "Generate powerful titles, captions, hashtags, keywords, and content strategies with one AI-powered creator toolkit.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: title, template: "%s | RankBoost AI" },
  description,
  applicationName: "RankBoost AI",
  manifest: "/manifest.json",
  icons: { icon: [{ url: "/favicon.ico", sizes: "48x48" }, { url: "/icon.svg", type: "image/svg+xml" }], apple: "/apple-touch-icon.png" },
  openGraph: { type: "website", siteName: "RankBoost AI", title, description, images: [{ url: "/og.png", width: 1200, height: 630, alt: "RankBoost AI. Create Better. Rank Smarter. Grow Faster." }] },
  twitter: { card: "summary_large_image", title, description, images: ["/og.png"] },
};
export const viewport: Viewport = { themeColor: THEME_COLOR.light };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={jakarta.variable} data-scroll-behavior="smooth" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} /></head>
      <body>
        {children}
        <AppToaster />
        <ServiceWorker />
      </body>
    </html>
  );
}
