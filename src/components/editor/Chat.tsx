"use client";

import { APP_NAMES, CHAT_CSS, chatProblems, chatSettings, hasChat, type Chat } from "@/lib/chat";
import { siteWords } from "@/lib/words";
import ChatBubble from "@/site/ChatBubble";
import { useEditor } from "@/store/editor";
import { useProject } from "@/store/project";
import { useUi } from "@/store/ui";
import { DraftText } from "./Inspector";
import { Segmented, Toggle } from "./controls";

/**
 * The chat bubble, staying in the corner of the canvas as it does in the site's window. While editing it shows as soon
 * as it is on, and a click opens its settings; Preview has it only when it works, as the site does.
 */
export function CanvasChat({ preview }: { preview: boolean }) {
  const chat = useProject((s) => s.project.chat);
  const language = useProject((s) => s.project.settings.language);
  const readOnly = useEditor((s) => s.readOnly);
  if (!chat.enabled || (preview && !hasChat(chat))) return null;
  const bubble = <ChatBubble key={chat.apps} {...chatSettings(chat, language, !preview)} />;
  return (
    <div className="sb-chat" onClick={preview ? undefined : (e) => e.stopPropagation()}>
      <style href="sb-chat" precedence="default">
        {CHAT_CSS}
      </style>
      {preview ? (
        bubble
      ) : (
        <div className="sb-chat-spot" data-side={chat.side}>
          <div inert>{bubble}</div>
          {!readOnly && <button className="sb-bar-edit" aria-label="Edit the chat bubble" title="Edit the chat bubble" onClick={() => useUi.getState().setPanel("chat")} />}
        </div>
      )}
    </div>
  );
}

const PROBLEMS = {
  empty: "Type a number: until then visitors don't see the bubble.",
  number: "This doesn't look like a phone number.",
  country: "Start with the country code, like +381 64 123 4567.",
};

/** The panel with the bubble's settings. */
export function ChatPanel() {
  const c = useProject((s) => s.project.chat);
  const language = useProject((s) => s.project.settings.language);
  const set = useProject((s) => s.setChat);
  const problems = chatProblems(c);
  const text = (key: "phone" | "viberPhone" | "message" | "label", label: string, placeholder: string, hint?: string) => {
    const problem = problems.find((p) => p.field === key)?.problem;
    return (
      <label className="sb-field">
        <span>{label}</span>
        <DraftText kind={key === "message" ? "textarea" : "text"} value={c[key]} placeholder={placeholder} onChange={(v) => set({ [key]: v })} />
        {(problem || hint) && <small className="sb-hint" style={problem ? { color: "var(--danger)" } : undefined}>{problem ? PROBLEMS[problem] : hint}</small>}
      </label>
    );
  };
  return (
    <div className="sb-panel">
      <div className="sb-panel-head">
        <h2 className="sb-panel-title">Chat bubble</h2>
      </div>
      <div className="sb-panel-body">
        <div className="sb-stack">
          <Toggle label="Show a chat bubble" hint="A WhatsApp or Viber button that stays in the corner on every page of the site." checked={c.enabled} onChange={(enabled) => set({ enabled })} />
          {c.enabled && (
            <>
              <Segmented label="Opens" value={c.apps} options={[{ value: "whatsapp", label: APP_NAMES.whatsapp }, { value: "viber", label: APP_NAMES.viber }, { value: "both", label: "Both" }]} onChange={(v) => set({ apps: v as Chat["apps"] })} />
              {text("phone", "Phone number", "+381 64 123 4567", "With the country code, so it works from every phone.")}
              {c.apps === "both" && text("viberPhone", "Viber number (optional)", "The same number", "Only if Viber is on another number.")}
              {c.apps !== "viber" && text("message", "First message (optional)", "Hi! I have a question about…", `Filled in for the visitor${c.apps === "both" ? " in WhatsApp" : ""}; they can change it before sending.`)}
              {text("label", "Words beside the icon (optional)", siteWords(language).chat, "Leave empty for a round button with only the icon.")}
              <Segmented label="Corner" value={c.side} options={[{ value: "left", label: "Left" }, { value: "right", label: "Right" }]} onChange={(v) => set({ side: v as Chat["side"] })} />
              {c.apps !== "both" && <Segmented label="Colours" value={c.colors} options={[{ value: "app", label: APP_NAMES[c.apps] }, { value: "accent", label: "Accent" }]} onChange={(v) => set({ colors: v as Chat["colors"] })} />}
              {c.apps === "both" && <p className="sb-hint">Pressing the bubble lets visitors choose WhatsApp or Viber.</p>}
              {c.apps !== "whatsapp" && <p className="sb-hint">Viber opens only for visitors who have the app on that phone or computer. Try it on the published site; Preview doesn't open apps.</p>}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
