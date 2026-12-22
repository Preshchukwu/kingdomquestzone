import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Anton, Fredoka, Quicksand } from "next/font/google";

import { MOTION_BOOT_SCRIPT } from "@/motion/boot-script";
import { MotionRoot } from "@/motion/motion-root";
import "./globals.css";

const anton = Anton({ weight: "400", subsets: ["latin"], variable: "--font-anton", display: "swap" });
const fredoka = Fredoka({ subsets: ["latin"], variable: "--font-fredoka", display: "swap" });
const quicksand = Quicksand({ subsets: ["latin"], variable: "--font-quicksand", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: {
    default: "Kingdom Quest Zone: Christian party games",
    template: "%s · Kingdom Quest Zone",
  },
  description:
    "Kingdom Quest Zone brings clean, God-honouring party games to your events. Book us, or play Truth or Dare: Spirit Quest and Kingdom Match.",
  openGraph: { siteName: "Kingdom Quest Zone", type: "website", locale: "en_NG" },
};

export const viewport: Viewport = {
  themeColor: "#00a3ff",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // suppressHydrationWarning: the boot script adds classes to <html> before React hydrates.
    <html
      lang="en-NG"
      className={`${anton.variable} ${fredoka.variable} ${quicksand.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: MOTION_BOOT_SCRIPT }} />
      </head>
      <body className="grain min-h-dvh">
        <a
          href="#main"
          className="sr-only z-[100] rounded-pill bg-kq-sun px-4 py-2 font-brand font-semibold text-kq-navy focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Skip to content
        </a>
        <MotionRoot />
        {children}
      </body>
    </html>
  );
}
