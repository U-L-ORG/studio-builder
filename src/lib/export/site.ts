import type { Variable } from "../data/app";

/**
 * components/Site.tsx in the exported site: site variables, "show only when", messages and the buttons
 * that run them. Variables start at the project's values and last for the visitor's browser tab
 * (sessionStorage), so they carry across pages. The editor's Preview does the same (SiteRuntime.tsx).
 */
export function siteComponent(vars: Variable[]): string {
  const start = Object.fromEntries(vars.map((v) => [v.name, v.value]));
  return `"use client";

import { useEffect, useSyncExternalStore, type ReactNode } from "react";

/** Each variable's starting value. */
const START: Record<string, string> = ${JSON.stringify(start, null, 2)};
const KEY = "site-vars";
const PENDING = "site-toast";

let values: Record<string, string> | null = null;
const listeners = new Set<() => void>();

function read(): Record<string, string> {
  if (values) return values;
  try {
    values = { ...START, ...JSON.parse(sessionStorage.getItem(KEY) ?? "{}") };
  } catch {
    values = { ...START };
  }
  return values!;
}

function write(next: Record<string, string>) {
  values = next;
  try {
    sessionStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Private mode: values still last until the page is left.
  }
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};

/** Every variable's current value. The server renders the starting values. */
export function useVars(): Record<string, string> {
  return useSyncExternalStore(subscribe, read, () => START);
}

/** A variable's value inside text. */
export function Var({ name }: { name: string }) {
  return <>{useVars()[name] ?? ""}</>;
}

/** Shows its content only while a variable has (op "==") or hasn't (op "!=") a value. */
export function When({ name, op, value, children }: { name: string; op: "==" | "!="; value: string; children: ReactNode }) {
  const v = useVars();
  return ((v[name] ?? "") === value) === (op === "==") ? <>{children}</> : null;
}

export type Effect = { type: "toast"; text: string } | { type: "set"; name: string; op: "set" | "add" | "toggle"; value: string };

function nextValue(current: string, op: "set" | "add" | "toggle", value: string): string {
  if (op === "toggle") return current === "true" ? "false" : "true";
  if (op === "add") return String(Math.round(((Number(current) || 0) + (Number(value) || 0)) * 1e9) / 1e9);
  return value;
}

const fill = (text: string) => text.replace(/\\{\\{\\s*([a-zA-Z_][a-zA-Z0-9_]*)\\s*\\}\\}/g, (m, n: string) => read()[n] ?? m);

/** Shows a message at the bottom of the window for a few seconds, announced to screen readers. */
export function toast(text: string) {
  let region = document.querySelector<HTMLElement>(".site-toasts");
  if (!region) {
    region = document.createElement("div");
    region.className = "site-toasts";
    region.setAttribute("role", "status");
    region.setAttribute("aria-live", "polite");
    document.body.appendChild(region);
  }
  const t = document.createElement("div");
  t.className = "site-toast";
  t.textContent = text;
  region.appendChild(t);
  setTimeout(() => t.remove(), 4000);
}

/** Runs a button's steps in order. When the click leaves the page, messages wait for the next one. */
export function run(effects: Effect[], leaving = false) {
  for (const e of effects) {
    if (e.type === "toast") {
      const text = fill(e.text);
      if (!text.trim()) continue;
      if (leaving) sessionStorage.setItem(PENDING, text);
      else toast(text);
    } else {
      const cur = read();
      write({ ...cur, [e.name]: nextValue(cur[e.name] ?? "", e.op, e.value) });
    }
  }
}

/** In the layout: shows a message a button on the previous page left for this one. */
export function Toaster() {
  useEffect(() => {
    const text = sessionStorage.getItem(PENDING);
    if (!text) return;
    sessionStorage.removeItem(PENDING);
    toast(text);
  }, []);
  return null;
}

type LinkProps = { className?: string; href: string; newTab?: boolean; effects: Effect[]; children: ReactNode };

/** A button that runs its steps, then follows its link. */
export function ActionLink({ className, href, newTab, effects, children }: LinkProps) {
  return (
    <a className={className} href={href} target={newTab ? "_blank" : undefined} rel={newTab ? "noopener noreferrer" : undefined} onClick={() => run(effects, !newTab && !href.startsWith("#"))}>
      {children}
    </a>
  );
}

/** A button that only runs its steps. */
export function ActionButton({ className, effects, children }: { className?: string; effects: Effect[]; children: ReactNode }) {
  return (
    <button type="button" className={className} onClick={() => run(effects)}>
      {children}
    </button>
  );
}
`;
}
