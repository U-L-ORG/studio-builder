import { useEffect, useState } from "react";

/** "consent": loads once the visitor allows it in the cookie banner, or asks for it here. "click": only when asked here. */
export type Wait = "no" | "consent" | "click";

function allowed(version: number): boolean {
  try {
    const c = JSON.parse(localStorage.getItem("site-consent") || "null");
    return !!c && c.v === version && c.external === true;
  } catch {
    return false;
  }
}

/** Whether something from another service may load by itself. `version` is the cookie banner's: older choices don't count. */
export function useConsent(wait: Wait, version: number): boolean {
  const [agreed, setAgreed] = useState(false);
  useEffect(() => {
    if (wait !== "consent") return;
    setAgreed(allowed(version));
    const onChoice = (e: Event) => setAgreed(!!(e as CustomEvent<{ external?: boolean }>).detail?.external);
    window.addEventListener("site-consent", onChoice);
    return () => window.removeEventListener("site-consent", onChoice);
  }, [wait, version]);
  return wait === "no" || (wait === "consent" && agreed);
}
