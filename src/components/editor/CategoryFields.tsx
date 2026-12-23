"use client";

import { useId } from "react";
import type { Block } from "@/lib/schema";
import { labelsFor } from "@/lib/blocks";
import { categoryOf } from "@/lib/filter";
import { plainText } from "@/lib/richtext";
import { flatten } from "@/lib/tree";
import { categoryList } from "@/site/categories";
import { useEditor } from "@/store/editor";
import { DraftText } from "./Inspector";

/** One category (or several, with a comma between), suggesting the ones already used. */
export function CategoryInput({ label, value, used, disabled, onChange }: { label: string; value: string; used: string[]; disabled: boolean; onChange: (v: string) => void }) {
  const list = useId();
  return (
    <label className="sb-field">
      <span>{label}</span>
      <DraftText kind="text" value={value} placeholder="Shoes, or Shoes, Sale" disabled={disabled} list={list} onChange={onChange} />
      <datalist id={list}>
        {used.map((c) => (
          <option key={c} value={c} />
        ))}
      </datalist>
    </label>
  );
}

const usedIn = (grid: Block) => categoryList(grid.children.map(categoryOf));

/** What an element in the grid is called: its first words, else its name in Layers. */
function nameOf(b: Block, labels: Map<string, string>): string {
  if (b.name) return b.name;
  const words = flatten(b).find((x) => (x.type === "heading" || x.type === "text") && typeof x.props.text === "string" && x.props.text.trim());
  const text = words ? plainText(words.props.text as string).replace(/\s+/g, " ").trim() : "";
  return (text.length > 28 ? `${text.slice(0, 27)}…` : text) || (labels.get(b.id) ?? b.type);
}

/** On a grid with a filter: the category of each element inside it, in one list. */
export function CategoryFields({ grid, disabled }: { grid: Block; disabled: boolean }) {
  const updateProps = useEditor((s) => s.updateProps);
  const labels = useEditor((s) => labelsFor(s.page.root));
  const used = usedIn(grid);
  return (
    <div className="sb-field sb-items">
      <span>Categories</span>
      {grid.children.length === 0 && <small className="sb-hint">Put cards or pictures in the grid first.</small>}
      {grid.children.map((c) => (
        <CategoryInput key={c.id} label={nameOf(c, labels)} value={categoryOf(c)} used={used} disabled={disabled || !!c.locked} onChange={(v) => updateProps(c.id, { category: v })} />
      ))}
      <small className="sb-hint">Elements without a category only show with all of them.</small>
    </div>
  );
}

/** The same field on an element inside such a grid. */
export function OwnCategory({ b, grid }: { b: Block; grid: Block }) {
  const updateProps = useEditor((s) => s.updateProps);
  return <CategoryInput label="Category" value={categoryOf(b)} used={usedIn(grid)} disabled={!!b.locked} onChange={(v) => updateProps(b.id, { category: v })} />;
}
