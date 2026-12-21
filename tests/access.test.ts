import { describe, expect, it } from "vitest";
import { compileSite } from "@/lib/export/compile";
import { checkSite } from "@/lib/checker";
import { pageAccess, unlockRoute } from "@/lib/access";
import { inSitemap } from "@/lib/seo";
import { DEFAULT_PROJECT } from "@/lib/project";
import { blk, page, project } from "./helpers";

const locked = (route: string, name = "") => {
  const p = page(route, [blk("t", "text", { props: { text: "Secret" } })], name);
  return { ...p, root: { ...p.root, props: { access: "password" } } };
};
const open = (route: string) => page(route, [blk("t", "text", { props: { text: "Hi" } })]);
const site = (pages: ReturnType<typeof open>[], over = {}) =>
  compileSite({ pages, project: project({ settings: { ...DEFAULT_PROJECT.settings, siteUrl: "https://example.com", ...over } }), assetPath: () => null });

describe("page access", () => {
  it("reads only known values", () => {
    expect(pageAccess(locked("/a").root)).toBe("password");
    expect(pageAccess(open("/a").root)).toBe("public");
    expect(pageAccess({ ...open("/a").root, props: { access: "anything" } })).toBe("public");
  });

  it("picks a free address for the password page", () => {
    expect(unlockRoute(["/", "/about"])).toBe("/unlock");
    expect(unlockRoute(["/unlock"])).toBe("/site-unlock");
    expect(unlockRoute(["/unlock", "/site-unlock", "/password", "/unlock-2"])).toBe("/unlock-3");
  });

  it("exports nothing extra when every page is public", () => {
    const { files } = site([open("/"), open("/about")]);
    expect(files["middleware.ts"]).toBeUndefined();
    expect(files["app/unlock/page.tsx"]).toBeUndefined();
    expect(files["app/globals.css"]).not.toContain(".unlock");
  });

  it("guards only the password pages, with the password read from the environment", () => {
    const { files, warnings } = site([open("/"), locked("/clients", "Clients"), locked("/clients/:id")]);
    expect(files["middleware.ts"]).toContain('matcher: ["/clients","/clients/:id"]');
    expect(files["lib/site-pass.ts"]).toContain("process.env.SITE_PASSWORD");
    expect(files["lib/site-pass.ts"]).toContain('UNLOCK = "/unlock"');
    expect(files["app/api/site-pass/route.ts"]).toContain("httpOnly: true");
    expect(files["app/unlock/page.tsx"]).toContain('action="/api/site-pass"');
    expect(files[".env.example"]).toContain("SITE_PASSWORD=");
    expect(files["app/globals.css"]).toContain(".unlock-card");
    expect(warnings.some((w) => w.includes("SITE_PASSWORD"))).toBe(true);
    // Hidden from search engines and the sitemap.
    expect(files["app/clients/page.tsx"]).toContain('"index": false');
    expect(files["app/sitemap.ts"]).not.toContain("/clients");
    expect(files["app/sitemap.ts"]).toContain("https://example.com/");
    expect(inSitemap(locked("/clients"), DEFAULT_PROJECT.settings)).toBe(false);
  });

  it("never writes the password into the export", () => {
    const { files } = site([locked("/")]);
    for (const [name, text] of Object.entries(files)) expect(text, name).not.toMatch(/SITE_PASSWORD\s*=\s*["'`]?\w/);
  });

  it("moves the password page when the site has a page at /unlock", () => {
    const { files } = site([locked("/"), open("/unlock")]);
    expect(files["lib/site-pass.ts"]).toContain('UNLOCK = "/site-unlock"');
    expect(files["app/site-unlock/page.tsx"]).toContain("../../lib/site-pass");
  });

  it("reminds about the password in Site check", () => {
    const issues = checkSite([open("/"), locked("/clients", "Clients")], project());
    expect(issues.some((i) => i.message.includes("asks for the site password"))).toBe(true);
  });
});
