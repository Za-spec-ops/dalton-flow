import type { Metadata, Viewport } from "next";
import "./globals.css";
import { withBase } from "@/lib/base-path";

export const metadata: Metadata = {
  title: { default: "DALTON FLOW", template: "%s · DALTON FLOW" },
  description: "Mein Lernen. Mein Ziel. Mein Weg. – Die digitale Lernumgebung für selbstreguliertes Lernen am Dalton-Gymnasium Alsdorf.",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
  icons: { icon: withBase("/icon.svg") },
};

export const viewport: Viewport = {
  themeColor: "#343B52",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de">
      <body className="min-h-dvh antialiased">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:shadow">
          Zum Inhalt springen
        </a>
        {children}
      </body>
    </html>
  );
}
