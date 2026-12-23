"use client";

import { useMemo } from "react";
import type { Block, Breakpoint } from "@/lib/schema";
import { ARTICLE_CSS, articleStyle, longDate, parseArticle, readingTime, type ArticleBlock } from "@/lib/article";
import { useMediaSrcs } from "@/lib/assets";
import { boundColumn } from "@/lib/data/app";
import { titleField } from "@/lib/cms-pages";
import { paragraphStyle, str } from "@/lib/styles";
import Article from "@/site/Article";
import { useSite } from "@/store/project";
import { useRow } from "./RowContext";

export const ArticleCss = () => (
  <style href="sb-article" precedence="default">
    {ARTICLE_CSS}
  </style>
);

const Note = ({ children }: { children: string }) => <div className="sb-data-note">{children}</div>;

/** The page's item's value for a prop connected to it. */
function useItemValue(b: Block) {
  const { collection, row, status } = useRow();
  return (prop: string) => {
    const id = boundColumn(b, prop);
    return collection && row && status === "ready" && id && collection.fields.some((f) => f.id === id) ? row[id] : undefined;
  };
}

/** The text of the page's post, on the canvas and in Preview. */
export function ArticleView({ b, bp, editable }: { b: Block; bp: Breakpoint; editable: boolean }) {
  const theme = useSite((p) => p.theme);
  const { collection, row } = useRow();
  const value = useItemValue(b);
  const text = str(value("text"));
  const cover = str(value("cover"));
  const blocks = useMemo(() => parseArticle(text), [text]);
  const urls = useMediaSrcs([cover, ...blocks.flatMap((x) => (x.t === "img" ? [x.src] : []))]);
  if (!blocks.length && !cover) {
    if (!editable) return null;
    return <Note>{!collection ? "Article: put this on the page that shows one post (CMS → Add a blog makes one)." : boundColumn(b, "text") ? "This post has no text yet. Write it in CMS." : "Article: choose the field it shows in All settings."}</Note>;
  }
  const shown = blocks.flatMap((x): ArticleBlock[] => (x.t !== "img" ? [x] : urls.get(x.src) ? [{ ...x, src: urls.get(x.src)! }] : []));
  const title = collection && titleField(collection);
  return (
    <>
      <ArticleCss />
      <div onClickCapture={editable ? (e) => (e.target as HTMLElement).closest("a") && e.preventDefault() : undefined}>
        <Article blocks={shown} cover={urls.get(cover) ? { t: "img", src: urls.get(cover), alt: str(title && row?.[title.id]) } : null} style={articleStyle(b, bp, theme)} />
      </div>
    </>
  );
}

/** Date, author, category and reading time of the page's post. */
export function PostInfo({ b, editable }: { b: Block; editable: boolean }) {
  const theme = useSite((p) => p.theme);
  const language = useSite((p) => p.settings.language);
  const { collection } = useRow();
  const value = useItemValue(b);
  const text = [str(value("category")), longDate(value("date"), language), str(value("author")), readingTime(str(value("minutes")), language)].filter(Boolean).join(" · ");
  if (!text && editable) return <Note>{!collection ? "Post details: put this on the page that shows one post." : b.bindings.length ? "This post has no date, author or category yet." : "Post details: choose what it shows in All settings."}</Note>;
  return <p style={paragraphStyle(b, theme)}>{text}</p>;
}
