import { describe, expect, it } from "vitest";
import {
  boxStyle,
  buttonStyle,
  cellPlacement,
  containerStyle,
  embedQuery,
  embedUrl,
  fontsInTree,
  headingLevel,
  headingStyle,
  imgStyle,
  num,
  pinStyle,
  sectionGrid,
  spanPlacement,
  str,
  styleOf,
  textStyle,
} from "@/lib/styles";
import { DEFAULT_THEME } from "@/lib/theme";
import { blk, root } from "./helpers";

const theme = DEFAULT_THEME;

describe("value helpers", () => {
  it("num and str fall back on bad input", () => {
    expect(num(4, 1)).toBe(4);
    expect(num(NaN, 1)).toBe(1);
    expect(num("4", 1)).toBe(1);
    expect(str("a")).toBe("a");
    expect(str(3, "d")).toBe("d");
  });

  it("styleOf maps the legacy surface preset unless bg is set", () => {
    expect(styleOf(blk("a", "card", { props: { surface: "accent" } }))).toEqual({ bg: "theme:accent" });
    expect(styleOf(blk("a", "card", { props: { surface: "accent", style: { bg: "#000" } } }))).toEqual({ bg: "#000" });
    expect(styleOf(blk("a", "card", { props: { style: "junk" } }))).toEqual({});
  });

  it("fontsInTree lists custom fonts and skips theme fonts", () => {
    const tree = root([
      blk("a", "heading", { props: { style: { font: "Fraunces" } } }),
      blk("b", "stack", { children: [blk("c", "text", { props: { style: { font: "theme:body" } } })] }),
    ]);
    expect(fontsInTree(tree)).toEqual(["Fraunces"]);
  });
});

describe("boxStyle", () => {
  it("turns theme colours into CSS variables", () => {
    expect(boxStyle({ bg: "theme:surface" }, theme).background).toBe("var(--site-surface)");
    expect(boxStyle({ bg: "swatch:brand" }, theme).background).toBe("var(--site-sw-brand)");
  });

  it("swaps foreground on dark fills and the accent fill", () => {
    const dark = boxStyle({ bg: "theme:dark" }, theme);
    expect(dark["--fg"]).toBe("var(--site-onDark)");
    const light = boxStyle({ bg: "theme:surface" }, theme);
    expect(light["--fg"]).toBeUndefined();
    const accent = boxStyle({ bg: "theme:accent" }, theme);
    expect(accent["--fg"]).toBe("var(--site-onAccent)");
    expect(accent["--btn-fg"]).toBe("var(--site-accent)");
  });

  it("builds borders, shadows, opacity and radius", () => {
    const s = boxStyle({ borderWidth: 2, shadow: "md", opacity: 50, radius: 0 }, theme);
    expect(s.border).toBe("2px solid var(--site-muted)");
    expect(s.boxShadow).toContain("rgb(0 0 0");
    expect(s.opacity).toBe(0.5);
    expect(s.borderRadius).toBe(0);
    expect(boxStyle({ opacity: 100 }, theme).opacity).toBeUndefined();
  });

  it("uses the fallback radius only when there is a fill", () => {
    expect(boxStyle({}, theme, "8px").borderRadius).toBeUndefined();
    expect(boxStyle({ bg: "#fff" }, theme, "8px").borderRadius).toBe("8px");
  });
});

describe("textStyle", () => {
  it("sets inherited variables on containers and direct properties on leaves", () => {
    expect(textStyle({ font: "theme:heading", color: "theme:accent" }, true)).toEqual({
      "--site-font-heading": "var(--site-font-heading)",
      "--site-font-body": "var(--site-font-heading)",
      "--fg": "var(--site-accent)",
      "--fg2": "var(--site-accent)",
    });
    const leaf = textStyle({ color: "red", size: 20, letterSpacing: 0.1, transform: "uppercase", italic: true }, false);
    expect(leaf).toMatchObject({ color: "red", fontSize: 20, letterSpacing: "0.1em", textTransform: "uppercase", fontStyle: "italic" });
  });

  it("ignores size and weight on containers", () => {
    expect(textStyle({ size: 20, weight: 700 }, true)).toEqual({});
  });
});

describe("layout", () => {
  it("full-bleed sections run to the page edges", () => {
    const s = containerStyle(blk("s", "section", { props: { fullBleed: true, padding: 32 } }), "desktop", theme);
    expect(s.margin).toBe("0 calc(-1 * (var(--page-margin) + var(--page-bleed, 0px)))");
    expect(s.padding).toBe("0 calc(var(--page-margin) + var(--page-bleed, 0px))");
  });

  it("sections take no padding, so their squares line up into one grid", () => {
    expect(containerStyle(blk("s", "section", { props: { padding: 40, style: { bg: "#000" } } }), "desktop", theme).padding).toBe(0);
    expect(containerStyle(blk("s", "section", { props: { padding: 40 } }), "desktop", theme).padding).toBe(0);
  });

  it("grids use their column count per breakpoint", () => {
    const g = blk("g", "grid", { props: { colsDesktop: 4, colsTablet: 2 } });
    expect(containerStyle(g, "desktop", theme).gridTemplateColumns).toBe("repeat(4, minmax(0, 1fr))");
    expect(containerStyle(g, "tablet", theme).gridTemplateColumns).toBe("repeat(2, minmax(0, 1fr))");
    expect(containerStyle(g, "mobile", theme).gridTemplateColumns).toBe("repeat(1, minmax(0, 1fr))");
  });

  it("cards get the theme radius when filled", () => {
    expect(containerStyle(blk("c", "card", { props: { style: { bg: "theme:surface" } } }), "desktop", theme).borderRadius).toBe("var(--site-radius)");
  });

  it("section grid is 18 squares, and 6 on mobile", () => {
    expect(sectionGrid(6, "desktop").gridTemplateColumns).toBe("repeat(18, minmax(0, 1fr))");
    expect(sectionGrid(6, "desktop").gridTemplateRows).toMatch(/^repeat\(6, /);
    expect(sectionGrid(6, "mobile").gridTemplateColumns).toBe("repeat(6, minmax(0, 1fr))");
  });

  it("cellPlacement places on squares at every breakpoint", () => {
    const cell = { col: 3, row: 2, w: 8, h: 4 };
    expect(cellPlacement(cell, "desktop", blk("t", "text"))).toMatchObject({ gridColumn: "3 / span 8", gridRow: "2 / span 4" });
    expect(cellPlacement({ col: 1, row: 1, w: 6, h: 3 }, "mobile", blk("i", "image"))).toMatchObject({ gridColumn: "1 / span 6", gridRow: "1 / span 3" });
  });

  it("spanPlacement spans 12 columns except inside grids", () => {
    const b = blk("t", "text", { span: { desktop: 6 } });
    expect(spanPlacement(b, "desktop", blk("s", "stack"), null).gridColumn).toBe("span 6");
    expect(spanPlacement(b, "mobile", blk("s", "stack"), null).gridColumn).toBe("span 12");
    expect(spanPlacement(b, "desktop", blk("s", "stack"), 3).gridColumn).toBe("span 3");
    expect(spanPlacement(b, "desktop", blk("g", "grid"), null).gridColumn).toBeUndefined();
  });

  it("pinned sections stick and get a background", () => {
    expect(pinStyle(blk("s", "section", { props: { pin: "top" } }))).toMatchObject({ position: "sticky", top: 0, background: "var(--site-background)" });
    expect(pinStyle(blk("s", "section", { props: { pin: "bottom", style: { bg: "#000" } } })).background).toBeUndefined();
    expect(pinStyle(blk("s", "stack", { props: { pin: "top" } }))).toEqual({});
  });
});

describe("leaf blocks", () => {
  it("heading level defaults to h2 and size follows breakpoint", () => {
    expect(headingLevel(blk("h", "heading", { props: { level: "h9" } }))).toBe("h2");
    const h1 = blk("h", "heading", { props: { level: "h1" } });
    expect(headingStyle(h1, "desktop", theme).fontSize).toBe(52);
    expect(headingStyle(h1, "mobile", theme).fontSize).toBe(34);
    expect(headingStyle(blk("h", "heading", { props: { style: { size: 99 } } }), "desktop", theme).fontSize).toBe(99);
  });

  it("button variants", () => {
    expect(buttonStyle(blk("b", "button"), theme).background).toBe("var(--btn-bg)");
    expect(buttonStyle(blk("b", "button", { props: { variant: "text" } }), theme).textDecoration).toBe("underline");
    expect(buttonStyle(blk("b", "button", { props: { fullWidth: true } }), theme)).toMatchObject({ display: "flex", width: "100%" });
  });

  it("imgStyle contains, crops or fills", () => {
    expect(imgStyle(blk("i", "image"), false).height).toBe("auto");
    expect(imgStyle(blk("i", "image", { props: { fit: false, height: 200 } }), false)).toMatchObject({ height: 200, objectFit: "cover" });
    expect(imgStyle(blk("i", "image"), true)).toMatchObject({ height: "100%", objectFit: "contain" });
  });
});

describe("video embeds", () => {
  it("turns YouTube and Vimeo pages into embed URLs", () => {
    expect(embedUrl("https://www.youtube.com/watch?v=dQw4w9WgXcQ")).toBe("https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ");
    expect(embedUrl("https://youtu.be/dQw4w9WgXcQ")).toBe("https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ");
    expect(embedUrl("https://vimeo.com/76979871")).toBe("https://player.vimeo.com/video/76979871");
    expect(embedUrl("https://example.com/clip.mp4")).toBeNull();
  });

  it("embedQuery mutes autoplay and hides controls unless asked", () => {
    const b = blk("v", "video", { props: { loop: true } });
    expect(new URLSearchParams(embedQuery(b, true)).get("mute")).toBe("1");
    expect(new URLSearchParams(embedQuery(b, false)).get("controls")).toBe("0");
    expect(new URLSearchParams(embedQuery(b, false)).get("loop")).toBe("1");
    expect(embedQuery(blk("v", "video", { props: { controls: true } }), false)).toBe("");
  });
});
