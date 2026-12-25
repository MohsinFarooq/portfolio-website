import type { Metadata, Viewport } from "next";
import { Instrument_Sans } from "next/font/google";
import Footer from "@/components/footer";
import Header from "@/components/header";
import { profile } from "@/content/profile";
import { SITE_URL } from "@/lib/seo";
import "./globals.css";

const sans = Instrument_Sans({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: `${profile.name}, ${profile.jobTitle}`,
  appleWebApp: { capable: true, title: "Mohsin", statusBarStyle: "black" },
  // Stops phones turning dates into phone links.
  formatDetection: { telephone: false },
  // Keep test versions out of search results.
  ...(process.env.VERCEL_ENV === "preview" && { robots: { index: false } }),
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0A1113",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={sans.variable}>
      <body className="overflow-x-clip">
        <a href="#content" className="sr-only z-[60] rounded-xl bg-main px-5 py-3 font-semibold text-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
          Skip to content
        </a>
        <Header />
        <main id="content" tabIndex={-1} className="outline-none">
          {children}
        </main>
        <Footer year={new Date().getFullYear()} />
      </body>
    </html>
  );
}
