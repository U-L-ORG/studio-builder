import type { MouseEvent } from "react";
import { cloudEnabled } from "@/lib/cloud/config";

/** The builder's home: the projects page, or the one local project when Supabase isn't set up. */
export const HOME = cloudEnabled ? "/projects" : "/";

/** The SB mark. It leads home from every page of the builder. A plain link, so the next page starts clean. */
export function HomeLogo({ onClick }: { onClick?: (e: MouseEvent<HTMLAnchorElement>) => void }) {
  const label = cloudEnabled ? "All projects" : "Studio Builder home";
  return (
    // eslint-disable-next-line @next/next/no-html-link-for-pages
    <a className="sb-logo" href={HOME} aria-label={label} title={label} onClick={onClick}>
      SB
    </a>
  );
}
