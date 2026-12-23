/**
 * The site's own theme (what visitors see), separate from the builder's UI tokens.
 * Values here are project data, edited in the Theme panel and stored with the project.
 */

export type ThemeColorKey = "background" | "surface" | "text" | "muted" | "accent" | "onAccent" | "dark" | "onDark";

/** A light or a dark look. */
export type Look = "light" | "dark";

export type Swatch = { id: string; name: string; value: string };

export type SiteTheme = {
  colors: Record<ThemeColorKey, string>;
  /** Extra named colours the user adds. Referenced as "swatch:<id>". */
  swatches: Swatch[];
  headingFont: string;
  bodyFont: string;
  baseSize: number;
  radius: number;
  /** Brand kit: the name shown by Logo blocks when there is no logo image. */
  brandName: string;
  /** Logo image ("asset:<id>" or a URL), and an optional version for dark backgrounds. */
  logo: string;
  logoDark: string;
  /** The site's background was changed on its own: text that can't be read on it is swapped (see page-color.ts). */
  autoText?: boolean;
  /** Colours picked by hand for the look visitors can switch to; the rest are worked out (see looks.ts). */
  otherColors?: Partial<Record<ThemeColorKey, string>>;
  /** Only on a theme from otherTheme(): the look it is. Never saved. */
  look?: Look;
  /** Only on a theme from pageTheme(): the text colour it replaced. Never saved. */
  flippedFrom?: string;
};

export const THEME_COLOR_LABELS: Record<ThemeColorKey, string> = {
  background: "Page background",
  surface: "Surface",
  text: "Text",
  muted: "Muted text",
  accent: "Accent",
  onAccent: "Text on accent",
  dark: "Dark",
  onDark: "Text on dark",
};

export const DEFAULT_THEME: SiteTheme = {
  colors: {
    background: "#ffffff",
    surface: "#f4f3ef",
    text: "#16181d",
    muted: "#555a63",
    accent: "#2a52d6",
    onAccent: "#ffffff",
    dark: "#16181d",
    onDark: "#ffffff",
  },
  swatches: [],
  headingFont: "Inter",
  bodyFont: "Inter",
  baseSize: 16,
  radius: 10,
  brandName: "",
  logo: "",
  logoDark: "",
};

/** Ready-made colour sets for the brand kit. Picking one sets every theme colour at once. */
export const BRAND_PALETTES: { name: string; colors: Record<ThemeColorKey, string> }[] = [
  { name: "Classic blue", colors: { ...DEFAULT_THEME.colors } },
  { name: "Terracotta", colors: { background: "#fbf7f1", surface: "#f1e8dc", text: "#2a1d14", muted: "#6e5a4a", accent: "#b4532a", onAccent: "#ffffff", dark: "#1f1611", onDark: "#f6efe6" } },
  { name: "Monochrome", colors: { background: "#ffffff", surface: "#f3f3f1", text: "#111111", muted: "#6b6b6b", accent: "#111111", onAccent: "#ffffff", dark: "#111111", onDark: "#ffffff" } },
  { name: "Midnight violet", colors: { background: "#0f1115", surface: "#1a1d25", text: "#f3f4f6", muted: "#a1a7b3", accent: "#7c5cff", onAccent: "#ffffff", dark: "#06070a", onDark: "#ffffff" } },
  { name: "Forest", colors: { background: "#f6f7f2", surface: "#e7ebdf", text: "#1b261d", muted: "#55635a", accent: "#2f6b47", onAccent: "#ffffff", dark: "#15201a", onDark: "#f1f4ee" } },
  { name: "Sunset", colors: { background: "#fff8f3", surface: "#ffe9dc", text: "#2b1a1f", muted: "#6f5a5f", accent: "#e04f3a", onAccent: "#ffffff", dark: "#2b1a1f", onDark: "#fff3ec" } },
];

/** Heading and body fonts that go well together. */
export const FONT_PAIRS: { heading: string; body: string }[] = [
  { heading: "Inter", body: "Inter" },
  { heading: "Playfair Display", body: "DM Sans" },
  { heading: "Space Grotesk", body: "Inter" },
  { heading: "Sora", body: "Inter" },
  { heading: "Fraunces", body: "Work Sans" },
  { heading: "DM Serif Display", body: "Manrope" },
];

/** Google Fonts offered in the pickers. "System" uses the visitor's own UI font. */
export const FONTS: { name: string; kind: "Sans" | "Serif" | "Display" | "Mono" }[] = [
  { name: "Inter", kind: "Sans" },
  { name: "DM Sans", kind: "Sans" },
  { name: "Manrope", kind: "Sans" },
  { name: "Plus Jakarta Sans", kind: "Sans" },
  { name: "Space Grotesk", kind: "Sans" },
  { name: "Poppins", kind: "Sans" },
  { name: "Work Sans", kind: "Sans" },
  { name: "IBM Plex Sans", kind: "Sans" },
  { name: "Outfit", kind: "Sans" },
  { name: "Sora", kind: "Sans" },
  { name: "Archivo", kind: "Sans" },
  { name: "Bricolage Grotesque", kind: "Sans" },
  { name: "Epilogue", kind: "Sans" },
  { name: "Figtree", kind: "Sans" },
  { name: "Red Hat Display", kind: "Sans" },
  { name: "Urbanist", kind: "Sans" },
  { name: "Playfair Display", kind: "Serif" },
  { name: "Cormorant Garamond", kind: "Serif" },
  { name: "EB Garamond", kind: "Serif" },
  { name: "IBM Plex Serif", kind: "Serif" },
  { name: "Marcellus", kind: "Serif" },
  { name: "Newsreader", kind: "Serif" },
  { name: "Spectral", kind: "Serif" },
  { name: "Fraunces", kind: "Serif" },
  { name: "Lora", kind: "Serif" },
  { name: "DM Serif Display", kind: "Serif" },
  { name: "Instrument Serif", kind: "Serif" },
  { name: "Bebas Neue", kind: "Display" },
  { name: "Syne", kind: "Display" },
  { name: "Anton", kind: "Display" },
  { name: "Barlow Condensed", kind: "Display" },
  { name: "Cinzel", kind: "Display" },
  { name: "Italiana", kind: "Display" },
  { name: "Oswald", kind: "Display" },
  { name: "Unbounded", kind: "Display" },
  { name: "IBM Plex Mono", kind: "Mono" },
  { name: "JetBrains Mono", kind: "Mono" },
  { name: "System", kind: "Sans" },
];

export function fontStack(name: string | undefined, fallback: string): string {
  const n = name || fallback;
  if (n === "System") return "system-ui, -apple-system, 'Segoe UI', sans-serif";
  const kind = FONTS.find((f) => f.name === n)?.kind;
  const generic = kind === "Serif" ? "serif" : kind === "Mono" ? "monospace" : "sans-serif";
  return `'${n}', ${generic}`;
}

/** Fonts drawn in one weight only: asking Google for others can make it refuse the whole stylesheet. */
const ONE_WEIGHT = new Set(["DM Serif Display", "Instrument Serif", "Bebas Neue", "Marcellus", "Anton", "Italiana"]);

/** One stylesheet link for every Google font the page uses. */
export function googleFontsHref(names: string[]): string | null {
  const uniq = [...new Set(names.filter((n) => n && n !== "System" && FONTS.some((f) => f.name === n)))];
  if (!uniq.length) return null;
  const fam = uniq.map((n) => `family=${n.replace(/ /g, "+")}${ONE_WEIGHT.has(n) ? "" : ":wght@400;500;600;700"}`).join("&");
  return `https://fonts.googleapis.com/css2?${fam}&display=swap`;
}

/**
 * Colour values in block styles: "" (none), "theme:<key>", "swatch:<id>" or a literal CSS colour.
 * Theme and swatch references become CSS variables, so editing the theme restyles every block.
 */
export function colorVar(v: unknown): string | undefined {
  if (typeof v !== "string" || !v) return undefined;
  if (v.startsWith("theme:")) return `var(--site-${v.slice(6)})`;
  if (v.startsWith("swatch:")) return `var(--site-sw-${v.slice(7)})`;
  return v;
}

/** The literal colour a value resolves to, for contrast checks and swatch previews. */
export function colorValue(v: unknown, theme: SiteTheme): string | undefined {
  if (typeof v !== "string" || !v) return undefined;
  if (v.startsWith("theme:")) return theme.colors[v.slice(6) as ThemeColorKey];
  if (v.startsWith("swatch:")) return theme.swatches.find((s) => s.id === v.slice(7))?.value;
  return v;
}

/** Relative luminance of a #rgb / #rrggbb colour; null when it can't be read. */
export function luminance(hex: string | undefined): number | null {
  if (!hex) return null;
  const m = hex.trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (!m) return null;
  const h = m[1].length === 3 ? m[1].split("").map((c) => c + c).join("") : m[1];
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = parseInt(h.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(a: string | undefined, b: string | undefined): number | null {
  const la = luminance(a);
  const lb = luminance(b);
  if (la === null || lb === null) return null;
  const [hi, lo] = la > lb ? [la, lb] : [lb, la];
  return (hi + 0.05) / (lo + 0.05);
}

/** Chart series 2 to 8 (series 1 is the accent). Order matters: neighbours stay distinct for colour-blind readers. */
export const CHART_COLORS = ["#f47230", "#00b894", "#f2a600", "#ee7fac", "#008a17", "#6a4ce2", "#ec4647"];

/** CSS variables that put the theme on the page frame. */
export function themeVars(t: SiteTheme): Record<string, string> {
  const vars: Record<string, string> = {};
  for (const [k, v] of Object.entries(t.colors)) vars[`--site-${k}`] = v;
  for (const s of t.swatches) vars[`--site-sw-${s.id}`] = s.value;
  vars["--site-font-heading"] = fontStack(t.headingFont, "Inter");
  vars["--site-font-body"] = fontStack(t.bodyFont, "Inter");
  vars["--site-radius"] = `${t.radius}px`;
  vars["--site-base"] = `${t.baseSize}px`;
  // Foreground vars blocks read; dark backgrounds swap them (see Renderer).
  vars["--fg"] = "var(--site-text)";
  vars["--fg2"] = "var(--site-muted)";
  vars["--btn-bg"] = "var(--site-accent)";
  vars["--btn-fg"] = "var(--site-onAccent)";
  // Chart colours: the accent first, then a set checked for colour-blind readers, in a fixed order.
  vars["--site-chart-1"] = "var(--site-accent)";
  CHART_COLORS.forEach((c, i) => (vars[`--site-chart-${i + 2}`] = c));
  // Form errors: a red that reads on light backgrounds (4.5:1 on white).
  vars["--site-danger"] = "#c0362c";
  return vars;
}
