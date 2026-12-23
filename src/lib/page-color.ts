import type { Block } from "./schema";
import { colorValue, contrastRatio, luminance, themeVars, type SiteTheme } from "./theme";

/**
 * The page's own background colour, kept on the page's root block (root.props.bg) as a colour value
 * ("theme:accent", "swatch:<id>", "#112233"). Without one the page uses the site's (theme.colors.background).
 *
 * `pageTheme` is the theme a page is drawn with, in the editor and the export. When the text can't be read
 * on the page's colour, it swaps the text, muted text and surface colours for ones that can.
 */
export const pageBg = (root: Block): string => (typeof root.props.bg === "string" ? root.props.bg : "");

/** Contrast that body text needs (WCAG AA). */
const READABLE = 4.5;
const reads = (a: string, b: string) => (contrastRatio(a, b) ?? 0) >= READABLE;

const WHITE = "#ffffff";
const BLACK = "#000000";

/** `share` (0 to 1) of colour a mixed into b. Both #rgb or #rrggbb. */
export function mix(a: string, b: string, share: number): string {
  const parts = (hex: string) => {
    const h = hex.slice(1);
    const full = h.length === 3 ? [...h].map((c) => c + c).join("") : h;
    return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16));
  };
  const from = parts(b);
  return `#${parts(a).map((v, i) => Math.round(v * share + from[i] * (1 - share)).toString(16).padStart(2, "0")).join("")}`;
}

export function pageTheme(theme: SiteTheme, root?: Block): SiteTheme {
  const own = root ? colorValue(pageBg(root), theme)?.trim() : undefined;
  // A site whose colours were all picked by hand is drawn with exactly those.
  if (!own && !theme.autoText) return theme;
  const c = theme.colors;
  const background = own ?? c.background;
  const base: SiteTheme = own ? { ...theme, colors: { ...c, background } } : theme;
  if (luminance(background) === null || luminance(c.text) === null) return base;

  const flip = !reads(c.text, background);
  const text = flip ? [c.onDark, c.dark, WHITE, BLACK].find((v) => reads(v, background))! : c.text;
  const soft = [mix(text, background, 0.72), mix(text, background, 0.85), text].find((v) => reads(v, background)) ?? text;
  // Muted text is allowed to be fainter when it was chosen for this background.
  const muted = !flip && (contrastRatio(c.muted, background) ?? 0) >= 3 ? c.muted : soft;
  if (!flip && muted === c.muted) return base;
  return {
    ...base,
    colors: { ...base.colors, text, muted, ...(flip ? { surface: mix(text, background, 0.08) } : {}) },
    ...(flip ? { flippedFrom: c.text } : {}),
  };
}

/** CSS variables for a page drawn with `pageTheme`. */
export function pageVars(theme: SiteTheme): Record<string, string> {
  const vars = themeVars(theme);
  const { accent, background } = theme.colors;
  const r = contrastRatio(accent, background);
  // A page in the accent colour: its buttons would disappear, so they swap colours.
  if (r !== null && r < 1.3) {
    vars["--btn-bg"] = "var(--site-text)";
    vars["--btn-fg"] = "var(--site-background)";
  }
  // Form errors: a lighter red once the page is dark.
  if ((theme.flippedFrom || theme.look === "dark") && (luminance(background) ?? 1) < 0.3) vars["--site-danger"] = "#ff9d94";
  return vars;
}
