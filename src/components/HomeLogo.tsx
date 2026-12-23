import type { MouseEvent, ReactNode } from "react";
import { cloudEnabled } from "@/lib/cloud/config";
import { Logo } from "./Logo";

/** The builder's home: the projects page, or the one local project when Supabase isn't set up. */
export const HOME = cloudEnabled ? "/projects" : "/";

/** The logo, or a link with its own words. It leads home from every page of the builder. A plain link, so the next page starts clean. */
export function HomeLogo({ onClick, children }: { onClick?: (e: MouseEvent<HTMLAnchorElement>) => void; children?: ReactNode }) {
  const label = cloudEnabled ? "All projects" : "Studio Builder home";
  return (
    // eslint-disable-next-line @next/next/no-html-link-for-pages
    <a className={children ? "sb-back" : "sb-logo"} href={HOME} aria-label={label} title={label} onClick={onClick}>
      {children ?? <Logo />}
    </a>
  );
}
