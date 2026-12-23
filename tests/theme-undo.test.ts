import { beforeEach, describe, expect, it, vi } from "vitest";
import { DEFAULT_PROJECT } from "@/lib/project";
import { describeTheme, rebaseTheme } from "@/lib/theme-changes";
import { BRAND_PALETTES, DEFAULT_THEME, type SiteTheme } from "@/lib/theme";
import { setPageSaver, useEditor } from "@/store/editor";
import { setProjectSaver, useProject } from "@/store/project";
import { blk, root } from "./helpers";

const ed = () => useEditor.getState();
const pr = () => useProject.getState();
const theme = () => pr().project.theme;
const forest = BRAND_PALETTES.find((p) => p.name === "Forest")!.colors;
const page = (id: string) => ({ id, name: id, route: `/${id}`, access: "public" as const, roles: [], root: root([blk(`s-${id}`, "section")]) });

describe("undo for the Brand kit", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    setPageSaver({ save: async () => {}, delay: 1000 });
    setProjectSaver({ save: async () => {}, delay: 1000 });
    pr().hydrate(structuredClone(DEFAULT_PROJECT), { readOnly: false });
    ed().hydrate(page("a"), { readOnly: false });
  });

  it("brings back colours and fonts, in order with changes to the page", () => {
    pr().setThemeColors(forest);
    ed().clearCanvas();
    pr().updateTheme({ headingFont: "Sora" });
    expect(ed().past).toHaveLength(3);

    ed().undo();
    expect(theme().headingFont).toBe("Inter");
    expect(theme().colors).toEqual(forest);
    expect(ed().page.root.children).toHaveLength(0);
    ed().undo();
    expect(ed().page.root.children).toHaveLength(1);
    expect(theme().colors).toEqual(forest);
    ed().undo();
    expect(theme()).toEqual(DEFAULT_THEME);

    ed().jump(3);
    expect(theme().headingFont).toBe("Sora");
    expect(theme().colors).toEqual(forest);
    expect(ed().page.root.children).toHaveLength(0);
  });

  it("saves the theme it brings back", async () => {
    const save = vi.fn(async () => {});
    setProjectSaver({ save, delay: 1000 });
    pr().setThemeColor("accent", "#112233");
    await vi.advanceTimersByTimeAsync(2000);
    ed().undo();
    await vi.advanceTimersByTimeAsync(2000);
    expect(save).toHaveBeenCalledTimes(2);
    expect((save.mock.lastCall as unknown as [typeof DEFAULT_PROJECT])[0].theme.colors.accent).toBe(DEFAULT_THEME.colors.accent);
  });

  it("makes dragging in a colour picker one step, and separate picks separate ones", () => {
    for (const v of ["#000001", "#000002", "#000003"]) {
      pr().setThemeColor("background", v);
      vi.advanceTimersByTime(200);
    }
    expect(ed().past).toHaveLength(1);
    pr().setThemeColor("accent", "#000004");
    expect(ed().past).toHaveLength(2);
    vi.advanceTimersByTime(1500);
    pr().setThemeColor("accent", "#000005");
    expect(ed().past).toHaveLength(3);
    // Picking the colour that's already there is no step.
    pr().setThemeColor("accent", "#000005");
    expect(ed().past).toHaveLength(3);
    ed().jump(-2);
    expect(theme().colors).toMatchObject({ accent: DEFAULT_THEME.colors.accent, background: "#000003" });
    ed().undo();
    expect(theme()).toEqual(DEFAULT_THEME);
  });

  it("goes along to another page of the site, but not to another project", () => {
    ed().clearCanvas();
    pr().setThemeColors(forest);
    pr().updateTheme({ radius: 3 });
    ed().undo();
    ed().hydrate(page("b"), { readOnly: false, sameSite: true });
    expect([ed().past.length, ed().future.length]).toEqual([1, 1]);
    ed().redo();
    expect(theme().radius).toBe(3);
    ed().jump(-2);
    expect(theme()).toEqual(DEFAULT_THEME);
    expect(ed().page.root.children[0].id).toBe("s-b");

    ed().hydrate(page("c"), { readOnly: false });
    expect([ed().past.length, ed().future.length]).toEqual([0, 0]);
  });

  it("leaves a collaborator's changes alone", () => {
    pr().setThemeColor("accent", "#112233");
    const p = pr().project;
    pr().applyRemote({ ...p, theme: { ...p.theme, headingFont: "Lora", swatches: [{ id: "x", name: "Gold", value: "#ccaa00" }] } });
    expect(ed().past).toHaveLength(1);
    ed().undo();
    expect(theme().colors.accent).toBe(DEFAULT_THEME.colors.accent);
    expect(theme().headingFont).toBe("Lora");
    expect(theme().swatches).toHaveLength(1);
  });

  it("undoes a template and its look in one step, keeping the colours its pages use", () => {
    pr().replaceTheme({ ...DEFAULT_THEME, colors: forest, swatches: [{ id: "gold", name: "Gold", value: "#ccaa00" }] });
    ed().restoreRoot(root([blk("t", "section")]), { withTheme: true });
    expect(ed().past).toHaveLength(1);
    ed().undo();
    expect(ed().page.root.children[0].id).toBe("s-a");
    expect(theme().colors).toEqual(DEFAULT_THEME.colors);
    expect(theme().swatches.map((s) => s.id)).toEqual(["gold"]);
    ed().redo();
    expect(ed().page.root.children[0].id).toBe("t");
    expect(theme().colors).toEqual(forest);
  });

  it("does nothing for people who can only look", () => {
    pr().setThemeColors(forest);
    useEditor.setState({ readOnly: true });
    ed().undo();
    expect(theme().colors).toEqual(forest);
  });
});

describe("theme changes", () => {
  const t = (p: Partial<SiteTheme>): SiteTheme => ({ ...DEFAULT_THEME, ...p });

  it("describes them", () => {
    const say = (p: Partial<SiteTheme>) => describeTheme(DEFAULT_THEME, t(p));
    expect(say({ colors: { ...DEFAULT_THEME.colors, accent: "#111111" } })).toBe("Changed the accent colour");
    expect(say({ colors: forest })).toBe("Changed the site's colours");
    expect(say({ bodyFont: "Lora" })).toBe("Changed the site's fonts");
    expect(say({ swatches: [{ id: "a", name: "A", value: "#111111" }] })).toBe("Added a saved colour");
    expect(say({ bodyFont: "Lora", radius: 2 })).toBe("Changed the Brand kit");
  });

  it("rebases removals too", () => {
    const a = t({ otherColors: { text: "#111111" }, swatches: [{ id: "a", name: "A", value: "#111111" }] });
    const next = rebaseTheme({ ...a, radius: 1 }, a, t({}));
    expect(next.otherColors).toBeUndefined();
    expect(next.swatches).toEqual([]);
    expect(next.radius).toBe(1);
  });
});
