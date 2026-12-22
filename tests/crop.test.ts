import { describe, expect, it } from "vitest";
import { cropAt, cropPatch, dragged, drawnSize, forNewPicture, placeOf, withCrop } from "@/lib/crop";
import { compileSite } from "@/lib/export/compile";
import { imageFrameStyle, imgStyle } from "@/lib/styles";
import { DEFAULT_PROJECT } from "@/lib/project";
import { blk, page, project } from "./helpers";

const img = (props = {}) => blk("i", "image", { props: { src: "asset:big", fit: false, ...props }, place: { desktop: { col: 1, row: 1, w: 9, h: 6 } } });
const section = (props: Record<string, unknown>, children: ReturnType<typeof blk>[] = []) => blk("s", "section", { props: { cellGrid: 18, layered: true, ...props }, children });
const compile = (b: ReturnType<typeof blk>) =>
  compileSite({ pages: [page("/", [b])], project: project(), assetPath: (r) => `/assets/${r.slice(6)}.jpg`, pictureSize: () => ({ width: 8000, height: 4000 }) });

describe("moving a picture inside its block", () => {
  it("starts where Crop focus put it, and leaves untouched pictures as they were", () => {
    expect(placeOf(img({ focus: "top" }), "desktop")).toEqual({ x: 50, y: 0, zoom: 1 });
    expect(imgStyle(img({ focus: "top" }), true, "mobile").objectPosition).toBe("top");
    expect(imageFrameStyle(img(), DEFAULT_PROJECT.theme, true).overflow).toBeUndefined();
  });

  it("follows desktop on phones until they get their own place", () => {
    const b = withCrop(img(), "desktop", { x: 20, y: 30, zoom: 2 });
    expect(cropAt(b, "mobile")).toEqual({ x: 20, y: 30, zoom: 2 });
    const own = withCrop(b, "mobile", { x: 90, y: 50, zoom: 1 });
    expect([cropAt(own, "desktop")!.x, cropAt(own, "tablet")!.x, cropAt(own, "mobile")!.x]).toEqual([20, 20, 90]);
    expect(cropPatch(own, "mobile", null)).toEqual(cropPatch(b, "desktop", { x: 20, y: 30, zoom: 2 }));
    expect(cropPatch(b, "desktop", null)).toEqual({ crop: undefined });
  });

  it("moves with the pointer, stops at the picture's edges and jumps to the middle", () => {
    const box = { w: 100, h: 100 };
    const drawn = drawnSize(box, { w: 400, h: 200 }, true, 1);
    expect(drawn).toEqual({ w: 200, h: 100 });
    const from = { x: 50, y: 50, zoom: 1 };
    // 25px to the right shows more of the picture's left. Up and down there is no room.
    expect(dragged(from, 25, 40, box, drawn)).toEqual({ x: 25, y: 50, zoom: 1 });
    expect(dragged(from, 500, 0, box, drawn).x).toBe(0);
    expect(dragged({ ...from, x: 20 }, -27, 0, box, drawn, 6).x).toBe(50);
    // A whole picture smaller than its block moves in the space around it.
    expect(dragged(from, 0, 10, box, drawnSize(box, { w: 400, h: 200 }, false, 1)).y).toBe(70);
  });

  it("starts over when the picture is replaced", () => {
    const b = withCrop(img(), "desktop", { x: 20, y: 30, zoom: 2 });
    expect(forNewPicture(b, { src: "asset:other" })).toEqual({ src: "asset:other", crop: undefined });
    expect(forNewPicture(b, { alt: "A" })).toEqual({ alt: "A" });
    const s = section({ style: { bgImage: "a" }, bgCrop: { desktop: { x: 1, y: 1, zoom: 1 } } });
    expect(forNewPicture(s, { style: { bgImage: "a", bgDim: 20 } })).not.toHaveProperty("bgCrop");
    expect(forNewPicture(s, { style: { bgImage: "b" } })).toHaveProperty("bgCrop", undefined);
  });

  it("exports the place per screen size, with enough pixels for the zoom", () => {
    const out = compile(section({}, [withCrop(withCrop(img(), "desktop", { x: 20, y: 30, zoom: 2 }), "mobile", { x: 90, y: 50, zoom: 1 })]));
    const css = Object.entries(out.files).filter(([f]) => f.endsWith(".css")).map(([, v]) => v).join("\n");
    expect(css).toMatch(/\.b-i__z \{[^}]*transform: scale\(2\);\s*transform-origin: 20% 30%/);
    expect(css).toMatch(/max-width: 640px[\s\S]*\.b-i__z \{[^}]*transform: none/);
    expect(css).toMatch(/\.b-i__e \{[^}]*overflow: hidden/);
    const src = out.files["app/page.tsx"];
    expect(src).toContain("/assets/img/big-4000.webp 4000w, /assets/img/big-5760.webp 5760w");
    // Half the page, cropped from 2:1 to 3:2, at twice the size.
    expect(src).toContain('(max-width: 1440px) 134vw');
    expect(compile(section({}, [img()])).files["app/page.tsx"]).not.toContain("__z");
  });

  it("exports a moved and a zoomed background picture", () => {
    const at = (zoom: number) => compile(section({ style: { bgImage: "asset:big", bgDim: 30 }, bgCrop: { desktop: { x: 10, y: 80, zoom } } }));
    const text = (o: ReturnType<typeof compile>) => Object.values(o.files).join("\n");
    expect(text(at(1))).toContain("10% 80% / cover no-repeat");
    expect(at(1).files["app/page.tsx"]).not.toContain("fx-pic");
    expect(at(2).files["app/page.tsx"]).toContain('<div className="fx-pic"><div /></div>');
    expect(text(at(2))).toMatch(/\.fx-pic > \* \{[^}]*left: -10%;\s*top: -80%;\s*width: 200%;\s*height: 200%/);
  });
});
