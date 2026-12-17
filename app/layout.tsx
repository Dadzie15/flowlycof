import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Manrope, Syne } from "next/font/google";
import { IconSprite } from "@/components/site/icons";
import "./globals.css";

const syne = Syne({ subsets: ["latin"], weight: ["600", "700", "800"], variable: "--font-syne" });
const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument",
});
const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope" });

export const metadata: Metadata = {
  // Set NEXT_PUBLIC_SITE_URL to the live domain when deploying so share previews use absolute URLs.
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: "FlowlyCof — Coffee, Reimagined.",
  description:
    "FlowlyCof is a modern coffee house: carefully selected beans, thoughtfully crafted drinks and unforgettable flavours for those who appreciate every sip.",
  openGraph: {
    title: "FlowlyCof — Coffee, Reimagined.",
    description: "Carefully selected beans, thoughtfully crafted drinks and unforgettable flavours.",
    images: [{ url: "/img/hero-1200.webp", width: 960, height: 1200 }],
  },
};

export const viewport: Viewport = { themeColor: "#35170F" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${syne.variable} ${instrumentSerif.variable} ${manrope.variable}`}
      // The intro script (components/site/intro.tsx) sets data-intro on <html> before hydration.
      suppressHydrationWarning
    >
      <head>
        {/* Without JavaScript, entrance animations never run: show their elements in place instead of
            leaving them at motion's starting style (opacity near 0). */}
        <noscript>
          <style>{`[style*="opacity:0"]{opacity:1!important;transform:none!important;filter:none!important}`}</style>
        </noscript>
      </head>
      <body>
        <IconSprite />
        {children}
      </body>
    </html>
  );
}
