"use client";

import { memo, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import type { Block } from "@/lib/schema";
import { googleFontsHref, themeVars } from "@/lib/theme";
import { embedUrl } from "@/lib/styles";
import { loadThumb } from "@/lib/cloud/workspaces";
import { GRID_GAP, PreviewBlock, fontsInTree, gridStyle } from "@/components/editor/Renderer";
import { SiteScope } from "@/store/project";

const WIDTH = 1440;
/** More than fits in a card; the rest of a long page isn't drawn. */
const SECTIONS = 6;
const cache = new Map<string, Awaited<ReturnType<typeof loadThumb>>>();

/** Videos stand still, and embeds (YouTube, Vimeo, maps) aren't loaded. */
const still = (b: Block): Block => ({
  ...b,
  props: b.type === "video" ? { ...b.props, autoplay: false, controls: false, src: embedUrl(String(b.props.src ?? "")) ? "" : b.props.src } : b.type === "mapEmbed" ? { ...b.props, address: "", code: "" } : b.props,
  children: b.children.map(still),
});

/** The top of a project's home page, drawn small by the same renderer as the editor. Loads once it scrolls into view. */
export const ProjectThumb = memo(function ProjectThumb({ id, version }: { id: string; version: string }) {
  const key = `${id}:${version}`;
  const [data, setData] = useState(cache.get(key));
  const [scale, setScale] = useState(0);
  const el = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = el.current!;
    const ro = new ResizeObserver(() => setScale(box.clientWidth / WIDTH));
    ro.observe(box);
    const hit = cache.get(key);
    setData(hit);
    if (hit !== undefined) return () => ro.disconnect();
    let live = true;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        loadThumb(id).then(
          (d) => {
            cache.set(key, d);
            if (live) setData(d);
          },
          () => live && setData(null),
        );
      },
      { rootMargin: "300px" },
    );
    io.observe(box);
    return () => {
      live = false;
      io.disconnect();
      ro.disconnect();
    };
  }, [id, key]);

  const root = useMemo(() => data && still({ ...data.root, children: data.root.children.filter((c) => !c.hidden).slice(0, SECTIONS) }), [data]);
  const fonts = data && root ? googleFontsHref([data.project.theme.headingFont, data.project.theme.bodyFont, ...fontsInTree(root)]) : null;

  return (
    <div ref={el} className="sb-thumb" aria-hidden="true" inert data-loading={data === undefined || undefined}>
      {data && root && root.children.length > 0 && scale > 0 ? (
        <SiteScope.Provider value={data.project}>
          {fonts && <link rel="stylesheet" href={fonts} precedence="default" />}
          <div
            style={{
              ...(themeVars(data.project.theme) as CSSProperties),
              ["--page-margin" as string]: "40px",
              width: WIDTH,
              minHeight: `${100 / scale}%`,
              transform: `scale(${scale})`,
              transformOrigin: "0 0",
              background: "var(--site-background)",
              color: "var(--site-text)",
              fontFamily: "var(--site-font-body)",
              fontSize: "var(--site-base)",
              colorScheme: "light",
            }}
          >
            <div style={{ padding: "0 40px", boxSizing: "border-box", ...gridStyle(GRID_GAP), alignContent: "start" }}>
              {root.children.map((c) => (
                <PreviewBlock key={c.id} block={c} bp="desktop" parent={root} />
              ))}
            </div>
          </div>
        </SiteScope.Provider>
      ) : (
        data !== undefined && <span className="sb-thumb-empty">Empty page</span>
      )}
    </div>
  );
});
