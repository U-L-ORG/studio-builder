import type { ReactNode } from "react";
import { Inter } from "next/font/google";
import "@/styles/tokens.css";
import "@/styles/editor.css";

/** The design boards are drawn in Inter. Served from our own build, not from Google at runtime. */
const inter = Inter({ subsets: ["latin", "latin-ext"], variable: "--font-ui" });

export const metadata = { title: "Studio Builder", robots: { index: false, follow: false } };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-theme="dark" className={inter.variable} suppressHydrationWarning>
      <head>
        {/* Before the first paint, so people who chose light never see a dark flash. */}
        <script dangerouslySetInnerHTML={{ __html: `try{if(localStorage.getItem("sb:appearance")==="light")document.documentElement.dataset.theme="light"}catch{}` }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
