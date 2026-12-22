import type { CSSProperties } from "react";

export type SocialLink = {
  name: string;
  href: string;
  /** SVG path on a 24 × 24 box. */
  icon: string;
  /** The network's own colour, when the block uses those. */
  color?: string;
};

/** Icons that open the business's profiles in a new tab. */
export default function SocialLinks({ className, style, links, look, names }: { className?: string; style?: CSSProperties; links: SocialLink[]; look: "plain" | "filled" | "outline"; names: boolean }) {
  return (
    <ul className={className} style={style} data-social={look}>
      {links.map((l, i) => (
        <li key={i}>
          <a href={l.href} target="_blank" rel="noopener noreferrer" aria-label={names ? undefined : l.name} style={l.color ? ({ "--so-color": l.color } as CSSProperties) : undefined}>
            <span className="so-icon">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d={l.icon} />
              </svg>
            </span>
            {names ? <span>{l.name}</span> : null}
          </a>
        </li>
      ))}
    </ul>
  );
}
