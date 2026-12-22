"use client";

import { useEffect, useState } from "react";

export type Appearance = "light" | "dark";

/** The builder's own look on this device. Dark until the person picks light. Only their own choice is remembered. */
export function useAppearance() {
  const [theme, set] = useState<Appearance>("dark");
  useEffect(() => {
    // app/layout.tsx applied the saved choice before the first paint.
    if (document.documentElement.dataset.theme === "light") set("light");
  }, []);
  const choose = (t: Appearance) => {
    set(t);
    document.documentElement.dataset.theme = t;
    localStorage.setItem("sb:appearance", t);
  };
  return [theme, choose] as const;
}
