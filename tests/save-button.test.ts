import { describe, expect, it } from "vitest";
import { clickAction, planSave, saveRow, typedValue, withClickAction, type SaveAction } from "@/lib/data/app";
import type { TableDef } from "@/lib/data/types";
import { compileSite } from "@/lib/export/compile";
import { blk, page, project } from "./helpers";

const orders: TableDef = {
  name: "orders",
  columns: [
    { name: "id", type: "number" },
    { name: "status", type: "text" },
    { name: "amount", type: "number" },
    { name: "paid", type: "boolean" },
    { name: "at", type: "datetime" },
  ],
};
const save = (extra: Partial<SaveAction> = {}): SaveAction => ({ kind: "save", mode: "insert", table: "orders", values: [{ column: "status", how: "value", value: "new" }], then: "", ...extra });
const btn = (a: SaveAction) => ({ ...blk("b", "button", { props: { label: "Order" } }), actions: withClickAction(blk("b", "button"), a) });
const db = { env: "dev" as const, dev: { url: "https://x.supabase.co", key: "k" }, prod: null, tables: [orders] };
const compile = (a: SaveAction, detail = false) => {
  const p = page(detail ? "/orders/:id" : "/", [btn(a)]);
  if (detail) p.root = { ...p.root, props: { rowTable: "orders" } };
  return { ...compileSite({ pages: detail ? [page("/", []), p] : [p], project: project({ data: db }), assetPath: () => null }), src: detail ? "app/orders/[id]/page.tsx" : "app/page.tsx" };
};

describe("buttons that save a row", () => {
  it("round-trips, with messages and a page to go to", () => {
    const a = { ...save({ then: "p2" }), effects: [{ type: "toast" as const, text: "Thanks" }] };
    expect(clickAction(btn(a))).toEqual(a);
    expect(clickAction(btn(save({ mode: "update" })))).toEqual(save({ mode: "update" }));
  });
  it("reads typed values as their column's type", () => {
    const col = (n: string) => orders.columns.find((c) => c.name === n)!;
    expect(typedValue("12.5", col("amount"))).toBe(12.5);
    expect(typedValue("lots", col("amount"))).toBeUndefined();
    expect(typedValue("no", col("paid"))).toBe(false);
    expect(typedValue(" ", col("status"))).toBeNull();
  });
  it("says what is wrong instead of saving half a row", () => {
    expect(planSave(save({ values: [] }), orders, []).problems).toHaveLength(1);
    expect(planSave(save(), undefined, []).problems[0]).toMatch(/no table/);
    expect(planSave(save({ values: [{ column: "gone", how: "value", value: "" }] }), orders, []).problems[0]).toMatch(/no “gone”/);
    expect(planSave(save({ values: [{ column: "status", how: "field", value: "name" }] }), orders, []).problems[0]).toMatch(/no field/);
  });
  it("fills values from the page's row and the clock", () => {
    const { cells } = planSave(save({ values: [{ column: "status", how: "field", value: "id" }, { column: "at", how: "now", value: "" }] }), orders, ["id"]);
    const row = saveRow(cells, { id: 7 });
    expect(row.status).toBe(7);
    expect(Date.parse(String(row.at))).not.toBeNaN();
  });
  it("exports an insert anywhere, and an update on a detail page only", () => {
    const a = compile(save());
    expect(a.files[a.src]).toContain(`table={"orders"} values={[{"column":"status","is":"new"}]}`);
    expect(a.files["components/SaveButton.tsx"]).not.toContain("./Site");
    expect(a.files["lib/data.ts"]).toBeDefined();
    const u = compile(save({ mode: "update" }), true);
    expect(u.files[u.src]).toContain("<SaveButton");
    expect(u.files[u.src]).not.toContain("<SaveButton className=\"b-b__e\" table=");
    const bad = compile(save({ mode: "update" }));
    expect(bad.files[bad.src]).not.toContain("<SaveButton");
    expect(bad.warnings.join(" ")).toMatch(/isn't a detail page/);
  });
});
