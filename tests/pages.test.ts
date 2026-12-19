import { describe, expect, it } from "vitest";
import { cleanRoute, copyRoot, freeRoute, pageName, routeProblem, sortPages } from "@/lib/pages";
import { blk, root } from "./helpers";

const taken = [
  { id: "a", name: "", route: "/" },
  { id: "b", name: "About", route: "/about" },
];

describe("page routes", () => {
  it("cleanRoute slugs each segment and strips accents", () => {
    expect(cleanRoute("About us")).toBe("/about-us");
    expect(cleanRoute("/work/client one/")).toBe("/work/client-one");
    expect(cleanRoute("Café Déjà")).toBe("/cafe-deja");
  });

  it("routeProblem flags home, reserved folders and duplicates", () => {
    expect(routeProblem("/", taken)).not.toBeNull();
    expect(routeProblem("/api", taken)).toMatch(/reserved/);
    expect(routeProblem("/assets/x", taken)).toMatch(/reserved/);
    expect(routeProblem("/apis", taken)).toBeNull();
    expect(routeProblem("/about", taken)).toMatch(/About/);
    expect(routeProblem("/about", taken, "b")).toBeNull();
  });

  it("freeRoute finds the next free address", () => {
    expect(freeRoute("/about", taken)).toBe("/about-2");
    expect(freeRoute("/", taken)).toBe("/page");
    expect(freeRoute("/new", taken)).toBe("/new");
  });

  it("pageName and sortPages put Home first", () => {
    expect(pageName({ name: "", route: "/" })).toBe("Home");
    expect(pageName({ name: "", route: "/team" })).toBe("team");
    const sorted = sortPages([{ id: "z", name: "", route: "/zeta" }, ...taken.slice().reverse()]);
    expect(sorted.map((p) => p.route)).toEqual(["/", "/about", "/zeta"]);
  });

  it("copyRoot keeps the root id and renews child ids", () => {
    const r = root([blk("s1", "section", { children: [blk("h1", "heading")] })]);
    const copy = copyRoot(r);
    expect(copy.id).toBe("root");
    expect(copy.children[0].id).not.toBe("s1");
    expect(copy.children[0].children[0].id).not.toBe("h1");
  });
});
