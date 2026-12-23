"use client";

import { useEffect, useState, type HTMLAttributes, type ReactNode } from "react";
import { askedFor, categoryList, isIn } from "./categories";

export type FilterSettings = {
  /** The button that shows everything, and what screen readers call the row of buttons. */
  all: string;
  label: string;
  look: "buttons" | "words";
  align: "start" | "center" | "end";
};

/**
 * The category the visitor picked ("" = all). With `remember` it is kept in the page's address, so going back
 * to the list keeps it, and a link can open the list with one picked: /shop?filter=Shoes.
 */
export function usePick(categories: string[], remember: boolean): [string, (c: string) => void] {
  const [pick, setPick] = useState("");
  const key = JSON.stringify(categories);
  useEffect(() => {
    if (remember) setPick(askedFor(window.location.search, JSON.parse(key)));
  }, [remember, key]);
  const choose = (c: string) => {
    setPick(c);
    if (!remember) return;
    const url = new URL(window.location.href);
    if (c) url.searchParams.set("filter", c);
    else url.searchParams.delete("filter");
    window.history.replaceState(null, "", url);
  };
  // A category that is gone (its last entry was changed in the builder) shows everything again.
  return [categories.includes(pick) ? pick : "", choose];
}

type BarProps = FilterSettings & { categories: string[]; pick: string; onPick: (c: string) => void; count: number };

/** One button per category. Nothing to choose between: no buttons. */
export function FilterBar({ all, label, look, align, categories, pick, onPick, count }: BarProps) {
  if (categories.length < 2) return null;
  return (
    <div className="ft-bar" data-look={look} data-align={align} role="group" aria-label={label}>
      {["", ...categories].map((c) => (
        <button key={c} type="button" aria-pressed={c === pick} onClick={() => onPick(c)}>
          {c || all}
        </button>
      ))}
      <span className="ft-count" role="status">
        {pick ? pick + ": " + count : ""}
      </span>
    </div>
  );
}

type Props = Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
  /** Tells this list apart from others on the page. */
  name: string;
  settings: FilterSettings;
  /** Each entry's categories, in order. */
  of: string[];
  /** Selector of each entry inside the list. Left out: they are its children, in order. */
  at?: string[];
  /** Entries shown at once; 0 = all. */
  limit?: number;
  /** The buttons are the list's own first row, instead of standing above it. */
  inside?: boolean;
  remember?: boolean;
  /** The entries, or how to draw them given whether all categories show. */
  children?: ReactNode | ((all: boolean) => ReactNode);
};

/**
 * A list with buttons that narrow it to one category. Every entry stays on the page and the others are hidden with CSS,
 * so entries can be any kind of block and keep their animations. Without scripts the whole list shows.
 */
export default function Filter({ name, settings, of, at, limit = 0, inside = false, remember = true, children, ...list }: Props) {
  const categories = categoryList(of);
  const [pick, choose] = usePick(categories, remember);
  const [used, setUsed] = useState(false);
  const hidden: string[] = [];
  let count = 0;
  of.forEach((text, i) => {
    if (isIn(text, pick) && (!limit || count < limit)) count++;
    else hidden.push('[data-filter="' + name + '"] > ' + (at ? at[i] : ":nth-child(" + (i + 1) + ")"));
  });
  const bar = (
    <FilterBar
      {...settings}
      categories={categories}
      pick={pick}
      count={count}
      onPick={(c) => {
        setUsed(true);
        choose(c);
      }}
    />
  );
  return (
    <>
      {inside ? null : bar}
      <div {...list} data-filter={name} data-picked={pick ? "" : undefined} data-filter-used={used ? "" : undefined}>
        {inside ? bar : null}
        {typeof children === "function" ? children(!pick) : children}
      </div>
      {hidden.length ? <style>{hidden.join(",") + "{display:none!important}"}</style> : null}
    </>
  );
}
