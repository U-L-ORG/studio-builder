import type { ReactNode } from "react";
import { Bricolage_Grotesque } from "next/font/google";
import "@/styles/tokens.css";
import "@/styles/editor.css";
import { UiColors } from "@/components/UiColors";
import { FIRST_PAINT } from "@/lib/ui-colors";

/** The builder's own typeface. Served from our own build, not from Google at runtime. */
const uiFont = Bricolage_Grotesque({ subsets: ["latin", "latin-ext"], variable: "--font-ui" });

export const metadata = { title: "Studio Builder", robots: { index: false, follow: false } };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-theme="dark" className={uiFont.variable} suppressHydrationWarning>
      <head>
        {/* Before the first paint, so nobody sees a flash of the wrong look or colours. */}
        <script dangerouslySetInnerHTML={{ __html: FIRST_PAINT }} />
      </head>
      <body>
        <UiColors />
        {children}
      </body>
    </html>
  );
}
