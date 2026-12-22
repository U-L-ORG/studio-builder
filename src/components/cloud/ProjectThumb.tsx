"use client";

import { memo, useEffect, useMemo, useRef, useState } from "react";
import { googleFontsHref } from "@/lib/theme";
import { loadThumb } from "@/lib/cloud/workspaces";
import { SiteFonts } from "@/components/editor/SiteFonts";
import { PreviewStage, still } from "@/components/editor/PreviewStage";
import { fontsInTree } from "@/components/editor/Renderer";

const WIDTH = 1440;
/** More than fits in a card; the rest of a long page isn't drawn. */
const SECTIONS = 6;
const cache = new Map<string, Awaited<ReturnType<typeof loadThumb>>>();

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
        <>
          <SiteFonts href={fonts} />
          <PreviewStage project={data.project} root={root} bp="desktop" width={WIDTH} scale={scale} margin={40} fill />
        </>
      ) : (
        data !== undefined && <span className="sb-thumb-empty">Empty page</span>
      )}
    </div>
  );
});
