import { describe, expect, it } from "vitest";
import { cleanRoute, routeProblem } from "@/lib/pages";
import {
  boundColumn,
  clickAction,
  fillRoute,
  hrefTo,
  matchRoute,
  pageRecord,
  routeFolder,
  submitAction,
  withBinding,
  withClickAction,
  withSubmitAction,
} from "@/lib/data/app";
import { detailRoute, generate, generateDetail } from "@/lib/data/blocks";
import { compileSite } from "@/lib/export/compile";
import type { TableDef } from "@/lib/data/types";
import { blk, page, project } from "./helpers";

const clients: TableDef = {
  name: "clients",
  columns: [
    { name: "id", type: "number" },
    { name: "name", type: "text" },
    { name: "email", type: "text" },
  ],
};

describe("detail page addresses", () => {
  it("keeps a row part when cleaning an address", () => {
    expect(cleanRoute("/clients/[id]")).toBe("/clients/:id");
    expect(cleanRoute("Clients / :client id")).toBe("/clients/:client_id");
    expect(cleanRoute("About us")).toBe("/about-us");
  });
  it("allows one row part, after a fixed part", () => {
    expect(routeProblem("/clients/:id", [])).toBeNull();
    expect(routeProblem("/a/:x/:y", [])).toMatch(/one value/);
    expect(routeProblem("/:id", [])).toMatch(/fixed part/);
  });
  it("matches, fills and folders", () => {
    expect(matchRoute("/clients/:id", "/clients/42")).toBe("42");
    expect(matchRoute("/clients/:id", "/clients/a%20b?x=1")).toBe("a b");
    expect(matchRoute("/clients/:id", "/clients")).toBeNull();
    expect(fillRoute("/c/:id", "a/b")).toBe("/c/a%2Fb");
    expect(routeFolder("/clients/:id/edit")).toBe("clients/[id]/edit");
    expect(hrefTo("/c/:id", { id: 3 })).toBe("/c/3");
    expect(hrefTo("/c/:id", null)).toBeNull();
    expect(hrefTo("/about", null)).toBe("/about");
  });
  it("uses the param's name as the key column", () => {
    expect(pageRecord("/posts/:slug", "posts")).toEqual({ table: "posts", key: "slug" });
    expect(pageRecord("/posts", "posts")).toBeNull();
    expect(pageRecord("/posts/:slug", "")).toBeNull();
  });
});

describe("bindings and actions on the block", () => {
  it("round-trips button clicks", () => {
    const b = blk("b", "button");
    expect(clickAction({ ...b, actions: withClickAction(b, { kind: "delete", then: "p1" }) })).toEqual({ kind: "delete", then: "p1" });
    expect(clickAction({ ...b, actions: withClickAction(b, { kind: "navigate", page: "p2" }) })).toEqual({ kind: "navigate", page: "p2" });
    expect(withClickAction(b, { kind: "link" })).toEqual([]);
  });
  it("round-trips form saves; a plain insert stores nothing", () => {
    const f = blk("f", "form");
    expect(withSubmitAction(f, { mode: "insert", then: "" })).toEqual([]);
    expect(submitAction(f)).toEqual({ mode: "insert", then: "" });
    expect(submitAction({ ...f, actions: withSubmitAction(f, { mode: "update", then: "p" }) })).toEqual({ mode: "update", then: "p" });
  });
  it("binds and unbinds a prop", () => {
    const h = blk("h", "heading");
    const bound = { ...h, bindings: withBinding(h, "text", "name") };
    expect(boundColumn(bound, "text")).toBe("name");
    expect(withBinding(bound, "text", null)).toEqual([]);
  });
});

describe("export of a list and a detail page", () => {
  const detail = generateDetail(clients, "plist");
  const list = { ...page("/clients", generate("list", clients, "pdetail")), id: "plist" };
  const one = { ...page(detailRoute(clients), detail.children), id: "pdetail" };
  one.root = { ...one.root, props: { rowTable: detail.rowTable } };
  const proj = project({ data: { env: "dev", dev: { url: "https://x.supabase.co", key: "k" }, prod: null, tables: [clients] } });
  const out = compileSite({ pages: [page("/", []), list, one], project: proj, assetPath: () => null });

  it("writes the detail page in a [param] folder, reading its row", () => {
    const src = out.files["app/clients/[id]/page.tsx"];
    expect(src).toContain(`<RowPage table={"clients"} column={"id"} value={value}>`);
    expect(src).toContain(`<Field name={"name"} />`);
    expect(src).toContain(`<DeleteButton`);
    expect(src).toContain(`"mode":"update"`);
    expect(out.files["components/Row.tsx"]).toContain("export function fillRoute");
  });
  it("links list rows to the detail page", () => {
    expect(out.files["app/clients/page.tsx"]).toContain(`"link":"/clients/:id"`);
  });
  it("warns about bindings on a page without a row", () => {
    const h = blk("h", "heading", { props: { text: "Typed" } });
    const r = compileSite({ pages: [page("/", [{ ...h, bindings: withBinding(h, "text", "name") }])], project: proj, assetPath: () => null });
    expect(r.files["app/page.tsx"]).toContain(`{"Typed"}`);
    expect(r.warnings.join(" ")).toMatch(/isn't a detail page/);
  });
});
