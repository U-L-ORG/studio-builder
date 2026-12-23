"use client";

import { create } from "zustand";
import { supabase } from "@/lib/cloud/browser";
import { cloudEnabled } from "@/lib/cloud/config";

/**
 * The builder's own two colours, chosen by each person. Every colour in tokens.css follows from them.
 * They are kept with the person's login (their Supabase user metadata, which only they can read or
 * change), so they come along to any device. This browser keeps a copy for the first paint.
 */
export type UiColors = { base: string; accent: string };

export const UI_COLOR_SETS: (UiColors & { name: string })[] = [
  { name: "Toolbelt", base: "#143d33", accent: "#ffc93d" },
  { name: "Harbour", base: "#17304f", accent: "#ff9d5c" },
  { name: "Plum", base: "#3a1f3f", accent: "#a5e075" },
  { name: "Brick", base: "#4a2320", accent: "#8fd0f0" },
  { name: "Slate", base: "#2b3038", accent: "#6fe0c0" },
  { name: "Ink", base: "#1c1c1f", accent: "#ff7eb0" },
];
/** The same two as in tokens.css. */
export const DEFAULT_COLORS: UiColors = { base: UI_COLOR_SETS[0].base, accent: UI_COLOR_SETS[0].accent };

const STORED = "sb:colors";
const SAVE_AFTER = 500;

/** Saved colours, or null when they are missing or not two plain hex colours. */
export function readColors(v: unknown): UiColors | null {
  const c = v as Partial<UiColors> | null | undefined;
  const ok = (x: unknown): x is string => typeof x === "string" && /^#[0-9a-f]{6}$/i.test(x);
  return c && ok(c.base) && ok(c.accent) ? { base: c.base.toLowerCase(), accent: c.accent.toLowerCase() } : null;
}
export const sameColors = (a: UiColors, b: UiColors) => a.base === b.base && a.accent === b.accent;

/** Runs in the page's head: the chosen look and colours, before anything is drawn. */
export const FIRST_PAINT = `try{var d=document.documentElement;if(localStorage.getItem("sb:appearance")==="light")d.dataset.theme="light";var c=JSON.parse(localStorage.getItem("${STORED}")),h=/^#[0-9a-f]{6}$/i;if(c&&h.test(c.base)&&h.test(c.accent)){d.style.setProperty("--ui-base",c.base);d.style.setProperty("--ui-accent",c.accent)}}catch(e){}`;

type State = { colors: UiColors; save: "idle" | "saving" | "saved" | "error" };
export const useUiColors = create<State>(() => ({ colors: DEFAULT_COLORS, save: "idle" }));

/** Draw the builder in these colours, on this device. */
function show(colors: UiColors) {
  const root = document.documentElement.style;
  const standard = sameColors(colors, DEFAULT_COLORS);
  for (const [name, value] of [["--ui-base", colors.base], ["--ui-accent", colors.accent]]) {
    if (standard) root.removeProperty(name);
    else root.setProperty(name, value);
  }
  if (standard) localStorage.removeItem(STORED);
  else localStorage.setItem(STORED, JSON.stringify(colors));
  useUiColors.setState({ colors });
}

let timer: ReturnType<typeof setTimeout> | undefined;
/** Counts choices, so an answer from the server that is older than the latest one is ignored. */
let choices = 0;

/** Change the colours: shown at once, saved with the login once the person stops dragging in the picker. */
export function chooseColors(colors: UiColors) {
  const mine = ++choices;
  show(colors);
  if (!cloudEnabled) return;
  useUiColors.setState({ save: "saving" });
  clearTimeout(timer);
  timer = setTimeout(async () => {
    const error = await supabase()
      .auth.updateUser({ data: { builder_colors: colors } })
      .then((r) => r.error, (e: Error) => e);
    if (mine === choices) useUiColors.setState({ save: error ? "error" : "saved" });
  }, SAVE_AFTER);
}

/** Follow the login: its colours when somebody signs in, the standard ones when they sign out. Returns a stop function. */
export function followLogin(): () => void {
  let stored: UiColors | null = null;
  try {
    stored = readColors(JSON.parse(localStorage.getItem(STORED) ?? "null"));
  } catch {
    // Not ours, or damaged: start from the standard colours.
  }
  if (stored) useUiColors.setState({ colors: stored });
  if (!cloudEnabled) return () => {};

  let person: string | null = null;
  const load = async (id: string) => {
    const before = choices;
    const { data } = await supabase().auth.getUser();
    if (data.user?.id !== id || person !== id || before !== choices) return;
    show(readColors(data.user.user_metadata?.builder_colors) ?? DEFAULT_COLORS);
  };
  const { data } = supabase().auth.onAuthStateChange((_event, session) => {
    const id = session?.user.id ?? null;
    if (id === person && id) return;
    person = id;
    // A choice still waiting to be saved belongs to whoever was here before.
    clearTimeout(timer);
    useUiColors.setState({ save: "idle" });
    if (!id) return show(DEFAULT_COLORS);
    // Outside this callback: Supabase waits for it before it answers other calls.
    setTimeout(() => void load(id).catch(() => {}), 0);
  });
  return () => data.subscription.unsubscribe();
}
