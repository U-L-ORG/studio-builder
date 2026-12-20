import { describe, expect, it } from "vitest";
import { compileSite } from "@/lib/export/compile";
import { checkSite } from "@/lib/checker";
import { DEFAULT_CONSENT, consentWords, usedCategories, type ConsentSettings } from "@/lib/consent";
import { DEFAULT_PROJECT, parseProject } from "@/lib/project";
import { blk, page, project } from "./helpers";

const on = (more: Partial<ConsentSettings> = {}): ConsentSettings => ({ ...DEFAULT_CONSENT, enabled: true, ...more });
const script = (category: "analytics" | "marketing", code = "<script>1</script>") => ({ id: category, name: category, category, code });

describe("consent model", () => {
  it("is off for older projects", () => {
    const { consent: _drop, ...old } = project();
    void _drop;
    expect(parseProject(JSON.parse(JSON.stringify(old))).consent).toEqual(DEFAULT_CONSENT);
  });
  it("speaks the site's language and keeps a custom title", () => {
    expect(consentWords(on(), "en").reject).toBe("Reject all");
    expect(consentWords(on(), "sr").accept).toBe("Prihvati sve");
    expect(consentWords(on({ title: "Kolačići na sajtu" }), "sr-Cyrl")).toMatchObject({ title: "Kolačići na sajtu", reject: "Одбиј све" });
  });
  it("only offers kinds that have scripts", () => {
    expect(usedCategories(on({ scripts: [script("marketing"), { ...script("analytics"), code: "  " }] }))).toEqual(["marketing"]);
  });
});

describe("export", () => {
  it("adds nothing while the banner is off", () => {
    const out = compileSite({ pages: [page("/", [])], project: project(), assetPath: () => null });
    expect(out.files).not.toHaveProperty(["components/Consent.tsx"]);
    expect(out.files["app/layout.tsx"]).not.toContain("Consent");
  });
  it("puts the banner on every page with its scripts, words and CSS", () => {
    const proj = project({ consent: on({ version: 3, policyHref: "/privacy", scripts: [script("analytics")] }), settings: { ...DEFAULT_PROJECT.settings, language: "sr" } });
    const out = compileSite({ pages: [page("/", []), page("/privacy", [], "Privacy")], project: proj, assetPath: () => null });
    const layout = out.files["app/layout.tsx"];
    expect(layout).toContain(`import Consent from "../components/Consent";`);
    expect(layout).toContain("<Consent version={3}");
    expect(layout).toContain(`"reject":"Odbij sve"`);
    expect(layout).toContain(`kinds={["analytics"]}`);
    expect(layout).toContain(`policy={"/privacy"}`);
    expect(out.files["components/Consent.tsx"]).toContain('a[href="#cookie-settings"]');
    expect(out.files["app/globals.css"]).toContain(".site-consent {");
  });
  it("refuses a script-scheme policy link", () => {
    const out = compileSite({ pages: [page("/", [])], project: project({ consent: on({ policyHref: "javascript:alert(1)" }) }), assetPath: () => null });
    expect(out.files["app/layout.tsx"]).not.toContain("javascript:");
  });
});

describe("site check", () => {
  it("asks for a way back to the choice, and flags tracking in embeds", () => {
    const msgs = (pages: ReturnType<typeof page>[], c: ConsentSettings) => checkSite(pages, project({ consent: c })).map((i) => i.message).join("\n");
    expect(msgs([page("/", [])], on())).toContain("can't change their cookie choice");
    expect(msgs([page("/", [blk("b", "button", { props: { label: "Cookies", href: "#cookie-settings" } })])], on())).not.toContain("can't change");
    expect(msgs([page("/", [blk("e", "embed", { props: { mode: "html", code: "<script>gtag('config','G-1')</script>" } })])], DEFAULT_CONSENT)).toContain("tracking code");
  });
});
