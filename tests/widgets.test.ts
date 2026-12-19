import { describe, expect, it } from "vitest";
import { BLOCKS } from "@/lib/blocks";
import { compileSite } from "@/lib/export/compile";
import { chartModel } from "@/lib/widgets";
import { blk, page, project } from "./helpers";

const mk = (id: string, type: string, props: Record<string, unknown> = {}) => blk(id, type, { props: { ...structuredClone(BLOCKS[type].defaultProps), ...props } });
const compile = (...blocks: ReturnType<typeof blk>[]) => compileSite({ pages: [page("/", blocks), page("/about", [], "About")], project: project(), assetPath: () => null });

describe("chartModel", () => {
  const data = [
    { label: "A", value: 10 },
    { label: "B", value: 25 },
    { label: "C", value: -5 },
  ];

  it("draws one bar per row on an axis that starts at zero and ends on a round number", () => {
    const m = chartModel(mk("c", "chart", { data }));
    const bars = m.shapes.filter((s) => s.tag === "path");
    expect(bars).toHaveLength(2); // C is drawn as 0, so it has no bar
    expect(m.shapes.filter((s) => s.tag === "text").map((s) => s.text)).toEqual(expect.arrayContaining(["0", "30"]));
    expect(bars.every((b) => b.title)).toBe(true);
    expect(m.summary).toBe("Bar chart: A 10, B 25, C 0.");
  });

  it("adds the prefix and suffix to numbers", () => {
    const m = chartModel(mk("c", "chart", { chartType: "line", data, prefix: "$", suffix: "k" }));
    expect(m.shapes.some((s) => s.tag === "polyline")).toBe(true);
    expect(m.summary).toContain("B $25k");
  });

  it("folds more than 8 slices into Other and labels them in a legend", () => {
    const many = Array.from({ length: 11 }, (_, i) => ({ label: `S${i}`, value: i + 1 }));
    const m = chartModel(mk("c", "chart", { chartType: "pie", data: many }));
    expect(m.legend).toHaveLength(8);
    expect(m.legend[7].label).toBe("Other");
    expect(m.legend[0].color).toBe("var(--site-chart-1)");
    expect(m.shapes.filter((s) => s.tag === "path")).toHaveLength(8);
  });

  it("shows a donut's total in the middle, but not for percentages", () => {
    const total = chartModel(mk("c", "chart", { chartType: "donut", data }));
    expect(total.shapes.find((s) => s.tag === "text")?.text).toBe("35");
    const pct = chartModel(mk("c", "chart", { chartType: "donut", data, suffix: "%" }));
    expect(pct.shapes.some((s) => s.tag === "text")).toBe(false);
  });

  it("copes with no data", () => {
    expect(() => chartModel(mk("c", "chart", { data: [] }))).not.toThrow();
    expect(chartModel(mk("c", "chart", { chartType: "pie", data: [] })).shapes.some((s) => s.tag === "circle")).toBe(true);
  });
});

describe("compileSite: interactive blocks", () => {
  it("exports tabs as a client component with formatted panels", () => {
    const out = compile(mk("t", "tabs", { items: [{ title: "One", text: "**Hi** [there](/about)" }, { title: "", text: "Two" }] }));
    const home = out.files["app/page.tsx"];
    expect(home).toContain(`import Tabs from "../components/Tabs";`);
    expect(home).toContain(`titles={["One","Tab 2"]}`);
    expect(home).toContain(`<strong>{"Hi"}</strong>`);
    expect(out.files["components/Tabs.tsx"]).toContain('role="tablist"');
    expect(out.files["app/globals.css"]).toContain(".b-t__t .tb-tab[aria-selected=true]");
    expect(out.warnings).toEqual([]);
  });

  it("exports an accordion as native details, sharing a name when one opens at a time", () => {
    const one = compile(mk("a", "accordion")).files["app/page.tsx"];
    expect(one).toContain(`<details name="b-a" open>`);
    expect(one).not.toContain("components/");
    const many = compile(mk("a", "accordion", { single: false, openFirst: false })).files["app/page.tsx"];
    expect(many).toContain("<details>");
  });

  it("exports a carousel with its slides and settings", () => {
    const out = compile(mk("c", "carousel", { slides: [{ src: "https://x.test/a.jpg", alt: "A", caption: "" }, { src: "javascript:alert(1)", alt: "", caption: "" }], autoplay: true }));
    const home = out.files["app/page.tsx"];
    expect(home).toContain(`"src":"https://x.test/a.jpg"`);
    expect(home).not.toContain("javascript:");
    expect(home).toContain(`"autoplay":true`);
    expect(out.files["components/Carousel.tsx"]).toContain("prefers-reduced-motion");
  });

  it("exports a popup from a button or after a delay, and checks its link", () => {
    const click = compile(mk("p", "popup", { ctaHref: "/missing" }));
    expect(click.files["app/page.tsx"]).toContain(`opens="click" label={"Open"}`);
    expect(click.files["app/page.tsx"]).toContain(`<h2 className="pp-title" id="b-p-title">`);
    expect(click.warnings.join(" ")).toContain("/missing");
    const load = compile(mk("p", "popup", { opens: "load", delay: 5, once: false, ctaLabel: "" }));
    expect(load.files["app/page.tsx"]).toContain(`opens="load" delay={5} once={false}`);
    expect(load.files["app/page.tsx"]).not.toContain("pp-cta");
    expect(load.files["app/globals.css"]).toContain(".b-p__e .pp-dialog::backdrop");
  });

  it("exports a chart as a static SVG with no script", () => {
    const out = compile(mk("c", "chart", { chartType: "pie", title: "Share" }));
    const home = out.files["app/page.tsx"];
    expect(home).toContain(`<svg viewBox="0 0 320 320" role="img"`);
    expect(home).toContain(`<title>{"Jan: 12 (20%)"}</title>`);
    expect(home).toContain(`<h3>{"Share"}</h3>`);
    expect(Object.keys(out.files).some((f) => f.startsWith("components/"))).toBe(false);
    expect(out.files["app/globals.css"]).toContain("--site-chart-2: #f47230");
  });
});
