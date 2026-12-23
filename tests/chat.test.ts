import { describe, expect, it } from "vitest";
import { DEFAULT_CHAT, chatProblems, chatSettings, hasChat, type Chat } from "@/lib/chat";
import { checkSite } from "@/lib/checker";
import { compileSite } from "@/lib/export/compile";
import { parseProject } from "@/lib/project";
import { blk, page, project } from "./helpers";

const chat = (over: Partial<Chat> = {}): Chat => ({ ...DEFAULT_CHAT, enabled: true, phone: "+381 (0)64 123-4567", ...over });
const compile = (c: Chat) => compileSite({ pages: [page("/", []), page("/shop", [])], project: project({ chat: c }), assetPath: () => null }).files;
const hrefs = (c: Chat) => chatSettings(c, "en").apps.map((a) => a.href);

describe("chat bubble", () => {
  it("is on every page, from the layout", () => {
    const files = compile(chat({ message: `Hi "there"` }));
    expect(files["app/layout.tsx"]).toContain("<ChatBubble");
    expect(files["app/layout.tsx"]).toContain("https://wa.me/381641234567?text=Hi%20%22there%22");
    expect(files["components/ChatBubble.tsx"]).toBeTruthy();
    expect(files["app/globals.css"]).toContain(".site-chat");
  });

  it("adds nothing when it is off or has no number that works", () => {
    for (const c of [DEFAULT_CHAT, chat({ phone: "" }), chat({ phone: "064 123 4567" })]) {
      const files = compile(c);
      expect(files["app/layout.tsx"]).not.toContain("ChatBubble");
      expect(files["components/ChatBubble.tsx"]).toBeUndefined();
      expect(files["app/globals.css"]).not.toContain(".site-chat");
    }
  });

  it("opens WhatsApp, Viber or both", () => {
    const wa = "https://wa.me/381641234567";
    const viber = "viber://chat?number=%2B381641234567";
    expect(hrefs(chat())).toEqual([wa]);
    expect(hrefs(chat({ apps: "viber" }))).toEqual([viber]);
    expect(hrefs(chat({ apps: "both" }))).toEqual([wa, viber]);
    expect(hrefs(chat({ apps: "both", viberPhone: "+381 11 222 333" }))[1]).toBe("viber://chat?number=%2B38111222333");
  });

  it("says once what is wrong with a number, and keeps the app that works", () => {
    expect(chatProblems(chat({ apps: "both", phone: "064 123 4567" }))).toEqual([{ field: "phone", problem: "country" }]);
    const c = chat({ apps: "both", viberPhone: "064 1" });
    expect(chatProblems(c)).toEqual([{ field: "viberPhone", problem: "country" }]);
    expect(hasChat(c)).toBe(true);
    expect(hrefs(c)).toHaveLength(1);
  });

  it("opens projects saved before it existed", () => {
    const { chat: _, ...old } = project();
    expect(parseProject(old).chat).toEqual(DEFAULT_CHAT);
  });

  it("the site check finds a missing number and a button in the same corner", () => {
    const said = (c: Chat, ...blocks: ReturnType<typeof blk>[]) => checkSite([page("/", blocks)], project({ chat: c })).map((i) => i.message).join();
    expect(said(chat({ phone: "" }))).toContain("chat bubble has no phone number");
    const corner = blk("c", "contactButton", { props: { channel: "call", phone: "+38164123456", position: "right" } });
    expect(said(chat(), corner)).toContain("same corner");
    expect(said(chat({ side: "left" }), corner)).not.toContain("same corner");
  });
});
