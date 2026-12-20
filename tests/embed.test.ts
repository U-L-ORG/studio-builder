import { describe, expect, it } from "vitest";
import { compileSite } from "@/lib/export/compile";
import { embedDoc, embedOf, embedSrc } from "@/lib/embed";
import { blk, page, project } from "./helpers";

const embed = (props: Record<string, unknown>) => blk("e", "embed", { props: { mode: "url", url: "", code: "", isolated: true, title: "", height: 400, ...props } });

describe("embedSrc", () => {
  it("takes https links, protocol-relative ones and pasted iframe codes", () => {
    expect(embedSrc("https://cal.com/demo")).toBe("https://cal.com/demo");
    expect(embedSrc("//maps.example.com/x")).toBe("https://maps.example.com/x");
    expect(embedSrc('<iframe width="600" src="https://www.google.com/maps/embed?pb=1&amp;x=2"></iframe>')).toBe("https://www.google.com/maps/embed?pb=1&x=2");
  });
  it("turns YouTube pages into the player", () => {
    expect(embedSrc("https://www.youtube.com/watch?v=dQw4w9WgXcQ")).toBe("https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ");
  });
  it("refuses http, scripts and junk", () => {
    for (const s of ["", "http://example.com", "javascript:alert(1)", "data:text/html,hi", "not a link", "<iframe src='javascript:x'></iframe>"]) expect(embedSrc(s), s).toBeNull();
  });
});

describe("embedOf", () => {
  it("reads the link or code, and keeps code in a frame by default", () => {
    expect(embedOf(embed({ url: "https://a.example.com" }))).toEqual({ kind: "url", src: "https://a.example.com/", title: "Embedded content" });
    expect(embedOf(embed({ mode: "html", code: "<b>x</b>", title: "Box" }))).toEqual({ kind: "html", html: "<b>x</b>", isolated: true, title: "Box" });
    expect(embedOf(embed({ mode: "html", code: "<b>x</b>", isolated: false }))?.kind).toBe("html");
    expect(embedOf(embed({ mode: "html", code: "   " }))).toBeNull();
  });
  it("wraps code in a document whose links open in a new tab", () => {
    expect(embedDoc("<a href='x'>x</a>")).toContain('<base target="_blank">');
  });
});

describe("export", () => {
  const out = compileSite({
    pages: [page("/", [embed({ url: "https://cal.com/demo", title: "Book a call" }), embed({ mode: "html", code: "<script>1</script>" }), embed({ mode: "html", code: "<script>2</script>", isolated: false })])],
    project: project(),
    assetPath: () => null,
  });
  const home = out.files["app/page.tsx"];

  it("writes a link as a lazy frame with a title", () => {
    expect(home).toContain(`src={"https://cal.com/demo"} title={"Book a call"}`);
    expect(home).toContain(`loading="lazy"`);
  });
  it("puts framed code in a sandbox without same-origin", () => {
    expect(home).toMatch(/srcDoc=\{".*<script>1<\/script>.*"\}/);
    expect(home).toContain(`sandbox="allow-scripts`);
    expect(home).not.toContain("allow-same-origin");
  });
  it("runs page code through the EmbedCode component", () => {
    expect(home).toContain(`<EmbedCode`);
    expect(home).toContain(`html={"<script>2</script>"}`);
    expect(out.files["components/EmbedCode.tsx"]).toContain("createElement(\"script\")");
  });
  it("warns about a link it can't embed", () => {
    const r = compileSite({ pages: [page("/", [embed({ url: "http://x.example.com" })])], project: project(), assetPath: () => null });
    expect(r.warnings.some((w) => w.includes("can't be embedded"))).toBe(true);
  });
});
