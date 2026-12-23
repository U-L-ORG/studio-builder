import type { CSSProperties, ReactNode } from "react";

/** A run of words with the same formatting. */
export type Run = { t: string; b?: boolean; i?: boolean; href?: string };
export type ArticlePicture = { t: "img"; src: string; alt: string; caption?: string; srcSet?: string; sizes?: string; width?: number; height?: number };
export type ArticleBlock = { t: "p" | "h2" | "h3" | "quote"; runs: Run[] } | { t: "ul" | "ol"; items: Run[][] } | { t: "hr" } | ArticlePicture;

const words = (runs: Run[]): ReactNode =>
  runs.map((r, i) => {
    let el: ReactNode = r.t;
    if (r.i) el = <em>{el}</em>;
    if (r.b) el = <strong>{el}</strong>;
    return r.href ? (
      <a key={i} href={r.href}>
        {el}
      </a>
    ) : (
      <span key={i}>{el}</span>
    );
  });

/** The text of a blog post: headings, paragraphs, lists, quotes and pictures, with an optional picture on top. */
export default function Article({ blocks, cover, className, style }: { blocks: unknown; cover?: unknown; className?: string; style?: CSSProperties }) {
  const top = cover as ArticlePicture | null | undefined;
  return (
    <div data-article="" className={className} style={style}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {top?.src ? <img data-cover="" src={top.src} srcSet={top.srcSet} sizes={top.sizes} width={top.width} height={top.height} alt={top.alt} /> : null}
      {((blocks as ArticleBlock[] | null) ?? []).map((b, i) => {
        switch (b.t) {
          case "h2":
            return <h2 key={i}>{words(b.runs)}</h2>;
          case "h3":
            return <h3 key={i}>{words(b.runs)}</h3>;
          case "quote":
            return <blockquote key={i}>{words(b.runs)}</blockquote>;
          case "ul":
          case "ol": {
            const List = b.t;
            return (
              <List key={i}>
                {b.items.map((x, j) => (
                  <li key={j}>{words(x)}</li>
                ))}
              </List>
            );
          }
          case "hr":
            return <hr key={i} />;
          case "img":
            return (
              <figure key={i}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={b.src} srcSet={b.srcSet} sizes={b.sizes} width={b.width} height={b.height} alt={b.alt} loading="lazy" decoding="async" />
                {b.caption ? <figcaption>{b.caption}</figcaption> : null}
              </figure>
            );
          default:
            return <p key={i}>{words(b.runs)}</p>;
        }
      })}
    </div>
  );
}
