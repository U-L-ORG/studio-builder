import type { ReactNode } from "react";
import { HomeLogo } from "@/components/HomeLogo";
import { BlocksScene } from "./BlocksScene";
import "@/styles/login.css";

/** The frame around logging in: the panel, next to a page being built on the squares. `still` shows the page already built. */
export function LoginShell({ children, still = false }: { children: ReactNode; still?: boolean }) {
  return (
    <main className="sb-login" data-still={still || undefined}>
      <section className="sb-login-panel">
        <HomeLogo />
        <div className="sb-login-body">{children}</div>
      </section>
      <BlocksScene />
    </main>
  );
}
