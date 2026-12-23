"use client";

import type { CSSProperties } from "react";
import { makeBlock } from "@/lib/blocks";
import { photosOf } from "@/lib/gallery";
import type { Project } from "@/lib/project";
import type { Block, Breakpoint } from "@/lib/schema";
import { embedUrl, num, pageGridStyle } from "@/lib/styles";
import { pageTheme, pageVars } from "@/lib/page-color";
import { SiteScope } from "@/store/project";
import { GRID_GAP, PreviewBlock, gridStyle } from "./Renderer";

/** For small previews: videos stand still, embeds (YouTube, Vimeo, maps, booking calendars) aren't loaded and nothing sticks. */
export const still = (b: Block): Block => (b.type === "photoGallery" && !photosOf(b).length ? emptyGallery(b) : {
  ...b,
  props:
    b.type === "video"
      ? { ...b.props, autoplay: false, controls: false, src: embedUrl(String(b.props.src ?? "")) ? "" : b.props.src }
      : b.type === "section" && b.props.pin
        ? { ...b.props, pin: "none" }
        : b.type === "mapEmbed"
          ? { ...b.props, address: "", code: "" }
          : b.type === "booking" && b.props.show === "page"
            ? { ...b.props, link: "" }
            : b.props,
  children: b.children.map(still),
});

/** A gallery without photos draws nothing on a site; in a preview, grey tiles show what it will look like. */
const emptyGallery = (b: Block): Block => ({
  ...b,
  type: "grid",
  children: Array.from({ length: num(b.props.colsDesktop, 3) * 2 }, (_, i) => makeBlock("image", { id: `${b.id}-${i}`, props: { src: "", alt: "", fit: false, height: 230 } })),
});

/** A page (or part of one) drawn small, by the same renderer as the editor, in the project's own theme. */
export function PreviewStage({ project, root, bp, width, scale, margin, fill, squares }: {
  project: Project;
  root: Block;
  bp: Breakpoint;
  /** The page width it is laid out at, before it is scaled down. */
  width: number;
  scale: number;
  margin: number;
  /** At least as tall as the box it is in. */
  fill?: boolean;
  /** Lay sections out on the page's 18 columns, as the canvas does. */
  squares?: boolean;
}) {
  const theme = pageTheme(project.theme, root);
  return (
    <SiteScope.Provider value={theme === project.theme ? project : { ...project, theme }}>
      <div
        style={{
          ...(pageVars(theme) as CSSProperties),
          ["--page-margin" as string]: `${margin}px`,
          width,
          minHeight: fill ? `${100 / scale}%` : undefined,
          transform: `scale(${scale})`,
          transformOrigin: "0 0",
          background: "var(--site-background)",
          color: "var(--site-text)",
          fontFamily: "var(--site-font-body)",
          fontSize: "var(--site-base)",
          colorScheme: "light",
        }}
      >
        <div style={{ padding: `0 ${margin}px`, boxSizing: "border-box", ...(squares ? { ...pageGridStyle(), containerType: "inline-size" } : gridStyle(GRID_GAP)), alignContent: "start" }}>
          {root.children.map((c) => (
            <PreviewBlock key={c.id} block={c} bp={bp} parent={root} />
          ))}
        </div>
      </div>
    </SiteScope.Provider>
  );
}
