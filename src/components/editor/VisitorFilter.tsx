"use client";

import type { ComponentProps } from "react";
import type { Block } from "@/lib/schema";
import { FILTER_CSS, filterSettings } from "@/lib/filter";
import { categoryList } from "@/site/categories";
import Filter, { FilterBar } from "@/site/Filter";
import { useSite } from "@/store/project";

/** Filters for visitors (lib/filter) on the canvas and in Preview. The canvas only shows the buttons; they work in Preview. */

export const FilterCss = () => (
  <style href="sb-filter" precedence="default">
    {FILTER_CSS}
  </style>
);

/** Finds a block among the ones in a filtered grid. */
export const blockAt = (b: Block) => `[data-block-id="${b.id.replace(/["\\]/g, "")}"]`;

/** On the canvas, why there are no buttons yet. */
export function FilterNote({ of, where }: { of: string[]; where: string }) {
  if (categoryList(of).length > 1) return null;
  return <p style={{ gridColumn: "1 / -1", margin: "0 0 12px", fontFamily: "var(--site-font-body)", fontSize: 13, color: "var(--fg2)" }}>The filter appears once there are two categories. {where}</p>;
}

/** The buttons as they first look, for the canvas. */
export function FilterRow({ b, of }: { b: Block; of: string[] }) {
  const language = useSite((p) => p.settings.language);
  return (
    <>
      <FilterCss />
      <FilterNote of={of} where="Fill them in under Categories in All settings." />
      {categoryList(of).length > 1 && (
        <div data-filter="" style={{ gridColumn: "1 / -1", justifySelf: "stretch", pointerEvents: "none" }} inert>
          <FilterBar {...filterSettings(b, language)} categories={categoryList(of)} pick="" onPick={() => {}} count={0} />
        </div>
      )}
    </>
  );
}

type Props = Omit<ComponentProps<typeof Filter>, "name" | "settings" | "remember"> & { b: Block; editable: boolean };

export function VisitorFilter({ b, editable, children, ...list }: Props) {
  const language = useSite((p) => p.settings.language);
  const filter = (
    <Filter {...list} name={b.id.replace(/["\\]/g, "")} settings={filterSettings(b, language)} remember={false}>
      {children}
    </Filter>
  );
  return (
    <>
      <FilterCss />
      {editable && <FilterNote of={list.of} where="Fill in the field you chose for more items in CMS." />}
      {editable ? (
        <div style={{ pointerEvents: "none" }} inert>
          {filter}
        </div>
      ) : (
        filter
      )}
    </>
  );
}
