"use client";

import { useCallback, useEffect, useState } from "react";
import { checkSite, exportIssues, type Issue, type IssueLevel } from "@/lib/checker";
import { useEditor } from "@/store/editor";
import { usePages } from "@/store/pages";
import { useProject } from "@/store/project";
import { useUi } from "@/store/ui";
import { Icon } from "./icons";

const LEVELS: { level: IssueLevel; title: string; one: string; many: string }[] = [
  { level: "fix", title: "Fix before handover", one: "to fix", many: "to fix" },
  { level: "review", title: "Worth a look", one: "to review", many: "to review" },
  { level: "tip", title: "Tips", one: "tip", many: "tips" },
];

/** Open the page an issue is on and select its block. */
async function show(i: Issue) {
  if (!i.pageId) return;
  if (!(await usePages.getState().open(i.pageId))) return;
  useUi.getState().setPanel("check");
  if (!i.blockId) {
    useEditor.getState().select(null);
    return;
  }
  useEditor.getState().select(i.blockId);
  // What to fix is in the block's settings.
  useUi.getState().hidePanel("inspector", false);
  requestAnimationFrame(() => document.querySelector(`[data-block-id="${CSS.escape(i.blockId!)}"]`)?.scrollIntoView({ block: "center", behavior: "smooth" }));
}

/**
 * Site check: everything to fix before a site is handed over or published (placeholder text, missing alt text,
 * broken links, SEO gaps, colours that are hard to read, export problems), each with a way to jump to it.
 */
export function SiteCheckPanel() {
  const [issues, setIssues] = useState<Issue[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const run = useCallback(async () => {
    setBusy(true);
    setError(null);
    try {
      const { pages, warnings: unread } = await usePages.getState().loadAll();
      const project = useProject.getState().project;
      // Loaded on demand, like Export: the compiler isn't needed until then.
      const { exportWarnings } = await import("@/lib/export/download");
      const warnings = await exportWarnings(pages, project);
      setIssues([...checkSite(pages, project), ...exportIssues([...unread, ...warnings])].sort((a, b) => LEVELS.findIndex((l) => l.level === a.level) - LEVELS.findIndex((l) => l.level === b.level)));
    } catch (e) {
      setError(`Couldn't check the site: ${(e as Error).message}`);
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => {
    run();
  }, [run]);

  const count = (l: IssueLevel) => issues?.filter((i) => i.level === l).length ?? 0;
  const ready = issues && !count("fix") && !count("review");

  return (
    <div className="sb-panel">
      <div className="sb-panel-head">
        <h2 className="sb-panel-title">Site check</h2>
        <p className="sb-hint">What to fix before the site is handed over or published, on every page.</p>
        <button className="sb-btn" style={{ alignSelf: "flex-start" }} onClick={run} disabled={busy}>
          {busy ? "Checking…" : "Check again"}
        </button>
      </div>
      <div className="sb-panel-body sb-check">
        {error && <p className="sb-error">{error}</p>}
        {issues && (
          <div className="sb-check-summary" role="status" aria-live="polite">
            {ready ? (
              <span className="sb-pill sb-pill--ok">
                <Icon name="check" size={12} /> Ready to hand over{count("tip") ? `, with ${count("tip")} ${count("tip") === 1 ? "tip" : "tips"}` : ""}
              </span>
            ) : (
              LEVELS.map(({ level, one, many }) =>
                count(level) ? (
                  <span key={level} className="sb-pill" data-level={level}>
                    {count(level)} {count(level) === 1 ? one : many}
                  </span>
                ) : null,
              )
            )}
          </div>
        )}
        {issues &&
          LEVELS.map(({ level, title }) => {
            const list = issues.filter((i) => i.level === level);
            if (!list.length) return null;
            return (
              <section key={level} className="sb-check-group">
                <h3 className="sb-section-title">{title}</h3>
                <ul className="sb-check-list">
                  {list.map((i, n) => (
                    <li key={n} className="sb-check-item" data-level={level}>
                      <span className="sb-check-area">{i.area}</span>
                      <span className="sb-check-msg">{i.message}</span>
                      {i.fix && <span className="sb-hint">{i.fix}</span>}
                      {i.panel && (
                        <button className="sb-link" onClick={() => useUi.getState().setPanel(i.panel!)}>
                          {i.panel === "theme" ? "Open the Brand kit" : i.panel === "cms" ? "Open CMS" : i.panel === "announcement" ? "Open the announcement bar" : i.panel === "chat" ? "Open the chat bubble" : "Open Settings"}
                        </button>
                      )}
                      {i.pageId && (
                        <button className="sb-link" onClick={() => show(i)}>
                          {i.blockId ? "Show me" : "Open the page"}
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
      </div>
    </div>
  );
}
