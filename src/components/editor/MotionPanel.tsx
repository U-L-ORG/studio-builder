"use client";

import { useState } from "react";
import { useProject } from "@/store/project";
import { EffectsPanel, ItemCard, useItemUse } from "./EffectsPanel";
import { motionItem } from "./effect-items";
import { Icon } from "./icons";

/** The Motion panel: every ready-made effect by what it works on, and the animations saved in this project. */
export function MotionPanel() {
  const [tab, setTab] = useState<"effects" | "mine">("effects");
  const [q, setQ] = useState("");
  return (
    <div className="sb-panel">
      <div className="sb-panel-head">
        <div className="sb-segment" role="group" aria-label="Show">
          {(["effects", "mine"] as const).map((t) => (
            <button key={t} aria-pressed={tab === t} onClick={() => setTab(t)}>
              {t === "effects" ? "Effects" : "Saved by you"}
            </button>
          ))}
        </div>
        <label className="sb-search">
          <Icon name="search" size={14} />
          <span className="sb-visually-hidden">Search</span>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={tab === "effects" ? "Search all effects" : "Search saved animations"} />
        </label>
      </div>
      {tab === "effects" ? <EffectsPanel query={q} /> : <Mine query={q} />}
    </div>
  );
}

function Mine({ query }: { query: string }) {
  const mine = useProject((s) => s.project.motions);
  const { use, isOn, note } = useItemUse(null);
  const list = mine.filter((m) => m.name.toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <>
      <div className="sb-panel-body">
        {note}
        <div className="sb-motion-cards">
          {list.map((m) => {
            const item = motionItem(m);
            return (
              <ItemCard key={m.id} item={item} active={isOn(item)} onUse={() => use(item)}>
                <button className="sb-icon-btn sb-icon-btn--sm" aria-label={`Delete the ${m.name} animation`} title="Delete (blocks keep their animation)" onClick={() => useProject.getState().removeMotion(m.id)}>
                  <Icon name="x" size={12} />
                </button>
              </ItemCard>
            );
          })}
        </div>
        {!list.length && <p className="sb-hint">{mine.length ? `No saved animations match “${query}”.` : "Animations you save from a block's settings show up here, for every page in this project."}</p>}
      </div>
      <p className="sb-panel-foot">Click one to use it on the selection, or drag it onto any element.</p>
    </>
  );
}
