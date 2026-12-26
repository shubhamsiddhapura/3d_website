import type { Metadata, Viewport } from "next";
import { asset } from "@/lib/config";
import "./globals.css";

export const metadata: Metadata = {
  title: "Dwarkesh Dairy",
  description: "Fresh Gir and Holstein milk from our own gaushala, bottled at dawn and brought to your door.",
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#fff3df" };

const fonts = `@font-face{font-family:Anek;src:url(${asset("fonts/anek.woff2")}) format("woff2");font-weight:400 750;font-stretch:100% 125%;font-display:swap}@font-face{font-family:AnekDeva;src:url(${asset("fonts/anek-devanagari.woff2")}) format("woff2");font-weight:500 800;font-display:swap}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preload" href={asset("fonts/anek.woff2")} as="font" type="font/woff2" crossOrigin="anonymous" />
        <style dangerouslySetInnerHTML={{ __html: fonts }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
