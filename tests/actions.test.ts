import { describe, expect, it } from "vitest";
import { BLOCKS } from "@/lib/blocks";
import { applyOp, clickAction, conditionOf, fillVars, passes, splitVars, varName, withClickAction, withCondition, type ClickAction } from "@/lib/data/app";
import { fieldError, ruleAttrs, type FormField } from "@/lib/data/types";
import { compileSite } from "@/lib/export/compile";
import { parseProject, DEFAULT_PROJECT } from "@/lib/project";
import { blk, page, project } from "./helpers";

const btn = (extra: Parameters<typeof blk>[2] = {}) => blk("b", "button", { props: { ...structuredClone(BLOCKS.button.defaultProps) }, ...extra });
const roundTrip = (a: ClickAction) => clickAction({ ...btn(), actions: withClickAction(btn(), a) });

describe("button actions with messages and variables", () => {
  it("stores effects ahead of the main step and reads them back", () => {
    const effects = [
      { type: "setState" as const, name: "count", op: "add" as const, value: "1" },
      { type: "toast" as const, text: "Hi" },
    ];
    expect(roundTrip({ kind: "navigate", page: "p2", effects })).toEqual({ kind: "navigate", page: "p2", effects });
    expect(roundTrip({ kind: "none", effects })).toEqual({ kind: "none", effects });
    expect(roundTrip({ kind: "link", effects })).toEqual({ kind: "link", effects });
    const stored = withClickAction(btn(), { kind: "link", effects });
    expect(stored[0].steps.map((s) => s.type)).toEqual(["setState", "toast", "navigate"]);
  });

  it("keeps old actions as they were", () => {
    expect(roundTrip({ kind: "delete", then: "p1" })).toEqual({ kind: "delete", then: "p1" });
    expect(withClickAction(btn(), { kind: "link" })).toEqual([]);
    expect(withClickAction(btn(), { kind: "none", effects: [] })).toEqual([]);
  });

  it("changes variables: set, add and toggle", () => {
    expect(applyOp("2", "add", "3")).toBe("5");
    expect(applyOp("", "add", "-1")).toBe("-1");
    expect(applyOp("0.1", "add", "0.2")).toBe("0.3");
    expect(applyOp("true", "toggle", "")).toBe("false");
    expect(applyOp("whatever", "toggle", "")).toBe("true");
    expect(applyOp("a", "set", "b")).toBe("b");
  });

  it("fills {{name}} in text and makes safe names", () => {
    expect(splitVars("You have {{ count }} items")).toEqual(["You have ", "count", " items"]);
    expect(fillVars("{{a}} and {{b}}", { a: "1" })).toBe("1 and {{b}}");
    expect(varName(" Cart items! ")).toBe("cart_items");
    expect(varName("2nd")).toBe("v2nd");
  });

  it("shows blocks only when a variable matches", () => {
    const b = blk("h", "heading", { visibility: withCondition(blk("h", "heading"), { name: "open", op: "==", value: "true" }) });
    expect(b.visibility).toEqual({ when: "open==true" });
    const c = conditionOf(b)!;
    expect(passes(c, { open: "true" })).toBe(true);
    expect(passes(c, { open: "false" })).toBe(false);
    expect(passes({ ...c, op: "!=" }, {})).toBe(true);
    expect(withCondition(b, null)).toBeUndefined();
  });

  it("reads projects saved before variables existed", () => {
    const { variables: _v, ...old } = DEFAULT_PROJECT;
    expect(parseProject(old).variables).toEqual([]);
  });
});

describe("form validation", () => {
  const ok = { valid: true, valueMissing: false, typeMismatch: false, tooShort: false, tooLong: false, rangeUnderflow: false, rangeOverflow: false, patternMismatch: false, badInput: false };
  const f: FormField = { column: "name", label: "Name", input: "text", required: true, minLength: 3, maxLength: 10, pattern: "[0-9]+" };

  it("explains what is wrong, or uses the field's own message", () => {
    expect(fieldError(ok, f, "123")).toBeNull();
    expect(fieldError({ ...ok, valid: false, valueMissing: true }, f)).toBe("Please fill this in.");
    expect(fieldError(ok, f, "12")).toBe("Use at least 3 characters.");
    expect(fieldError({ ...ok, valid: false, typeMismatch: true }, { ...f, input: "email" }, "x")).toContain("email address");
    expect(fieldError({ ...ok, valid: false, rangeUnderflow: true }, { ...f, input: "number", min: 18 }, "5")).toBe("Enter 18 or more.");
    expect(fieldError({ ...ok, valid: false, patternMismatch: true }, { ...f, message: "Digits only" }, "abc")).toBe("Digits only");
  });

  it("only sends the rules that fit the input", () => {
    expect(ruleAttrs(f)).toEqual({ minLength: 3, maxLength: 10, pattern: "[0-9]+" });
    expect(ruleAttrs({ ...f, input: "textarea" })).toEqual({ minLength: 3, maxLength: 10 });
    expect(ruleAttrs({ ...f, input: "number", min: 1, max: 5 })).toEqual({ min: 1, max: 5 });
  });
});

describe("compileSite: actions and variables", () => {
  const proj = project({ variables: [{ name: "count", value: "0" }] });
  const compile = (blocks: ReturnType<typeof blk>[]) => compileSite({ pages: [page("/", blocks), page("/about", [], "About")], project: proj, assetPath: () => null });

  it("exports variables in text and buttons that change them", () => {
    const out = compile([
      blk("t", "text", { props: { text: "Count: **{{count}}**" } }),
      btn({ actions: withClickAction(btn(), { kind: "none", effects: [{ type: "setState", name: "count", op: "add", value: "1" }] }) }),
    ]);
    const home = out.files["app/page.tsx"];
    expect(home).toContain(`import { ActionButton, Var } from "../components/Site";`);
    expect(home).toContain(`<strong><Var name="count" /></strong>`);
    expect(home).toContain(`<ActionButton className="b-b__e" effects={[{"type":"set","name":"count","op":"add","value":"1"}]}>`);
    expect(out.files["components/Site.tsx"]).toContain(`"count": "0"`);
    expect(out.files["app/layout.tsx"]).not.toContain("Toaster");
    expect(out.warnings).toEqual([]);
  });

  it("adds the Toaster to the layout when a button shows a message, and wraps conditional blocks", () => {
    const out = compile([
      btn({ props: { ...BLOCKS.button.defaultProps, href: "/about" }, actions: withClickAction(btn(), { kind: "link", effects: [{ type: "toast", text: "Bye" }] }) }),
      blk("h", "heading", { props: { text: "Hi" }, visibility: { when: "count!=0" } }),
    ]);
    const home = out.files["app/page.tsx"];
    expect(home).toContain(`<ActionLink className="b-b__e" href={"/about"} effects={[{"type":"toast","text":"Bye"}]}>`);
    expect(home).toContain(`<When name="count" op="!=" value="0">`);
    expect(out.files["app/layout.tsx"]).toContain("<Toaster />");
    expect(out.files["app/globals.css"]).toContain(".site-toast {");
  });

  it("warns about variables that don't exist", () => {
    const out = compile([blk("t", "text", { props: { text: "{{nope}}" } })]);
    expect(out.warnings.join(" ")).toContain("{{nope}}");
  });
});
