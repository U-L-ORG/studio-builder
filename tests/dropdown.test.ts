import { describe, expect, it } from "vitest";
import { linksIn, renameAnchor } from "@/lib/anchors";
import { makeBlock } from "@/lib/blocks";
import { checkSite } from "@/lib/checker";
import { dropdownOptions, dropdownStyle, isDropdown } from "@/lib/dropdown";
import { compileSite } from "@/lib/export/compile";
import { DEFAULT_THEME } from "@/lib/theme";
import { blk, page, project, root } from "./helpers";

const options = [
  { label: "Team", href: "/about#team", newTab: false },
  { label: "Shop", href: "https://example.com", newTab: true },
];
const compile = (blocks: ReturnType<typeof blk>[], extra: ReturnType<typeof page>[] = []) => compileSite({ pages: [page("/", blocks), ...extra], project: project(), assetPath: () => null });
const button = (props: Record<string, unknown>) => blk("b", "button", { props: { label: "Company", href: "/own", ...props } });

describe("dropdowns", () => {
  it("is a block of its own, or a button with the switch on", () => {
    expect(isDropdown(makeBlock("dropdown"))).toBe(true);
    expect(dropdownOptions(makeBlock("dropdown"))).toHaveLength(3);
    expect(isDropdown(button({}))).toBe(false);
    expect(isDropdown(button({ dropdown: true }))).toBe(true);
  });

  it("keeps a button's look, also on a real <button>", () => {
    const b = button({ variant: "secondary", style: { bg: "#112233", borderWidth: 3, borderColor: "#445566" } });
    expect(dropdownStyle(b, DEFAULT_THEME)).toMatchObject({ background: "#112233", border: "3px solid #445566" });
    expect(dropdownStyle(button({ variant: "primary" }), DEFAULT_THEME).border).toBe(0);
  });

  it("follows the button's own link only while it isn't a dropdown", () => {
    expect(linksIn(button({ options }))).toEqual(["/own"]);
    expect(linksIn(button({ options, dropdown: true }))).toEqual(["/about#team", "https://example.com"]);
  });

  it("follows a section that gets another name", () => {
    const tree = root([blk("s", "section", { props: { anchor: "team" } }), blk("d", "dropdown", { props: { options: [{ label: "Team", href: "#team" }] } })]);
    expect(renameAnchor(tree, "/", "s", "people").children[1].props.options).toEqual([{ label: "Team", href: "#people" }]);
  });

  it("exports the options as links, and ids for the sections they lead to", () => {
    const about = page("/about", [blk("s", "section", { props: { anchor: "team" } })], "About");
    const out = compile([button({ dropdown: true, options: [...options, { label: "Bad", href: "javascript:alert(1)" }, { label: " ", href: "/x" }] })], [about]);
    const home = out.files["app/page.tsx"];
    expect(home).toContain(`{ label: "Team", href: "/about#team" }`);
    expect(home).toContain(`{ label: "Shop", href: "https://example.com", newTab: true }`);
    expect(home).toContain(`{ label: "Bad", href: "#" }`);
    expect(home).not.toContain("/own");
    expect(home).not.toContain("/x");
    expect(out.files["components/Dropdown.tsx"]).toBeTruthy();
    expect(out.files["app/globals.css"]).toContain("[data-dropdown-list]");
  });

  it("a button that isn't a dropdown exports as before", () => {
    const out = compile([button({ options, dropdown: false })]);
    expect(out.files["app/page.tsx"]).toContain("/own");
    expect(out.files["components/Dropdown.tsx"]).toBeUndefined();
    expect(out.files["app/globals.css"]).not.toContain("data-dropdown");
  });

  it("leaves out one with no options, and the site check says so", () => {
    const b = button({ dropdown: true, options: [{ label: "", href: "#" }] });
    const out = compile([b]);
    expect(out.files["app/page.tsx"]).not.toContain("Dropdown");
    expect(out.warnings.join()).toContain("no options");
    expect(checkSite([page("/", [b])], project()).map((i) => i.message).join("\n")).toContain("no options to open");
  });

  it("checks where each option goes", () => {
    const said = checkSite([page("/", [button({ dropdown: true, options: [{ label: "A", href: "#" }, { label: "B", href: "/gone" }] })])], project()).map((i) => i.message).join("\n");
    expect(said).toContain("“A” in Button “Company”");
    expect(said).toContain("goes to /gone, which isn't a page");
    expect(said).not.toContain("/own");
  });
});
