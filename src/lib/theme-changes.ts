import { THEME_COLOR_LABELS, type SiteTheme, type ThemeColorKey } from "./theme";

/** What differs between two Brand kits, and how the undo history describes and combines those differences. */

type Flat = Map<string, unknown>;

/** Every value on its own path: "headingFont", "colors.accent", "otherColors.text", "swatches.<id>". */
function flat(theme: SiteTheme): Flat {
  const out: Flat = new Map();
  const { colors, otherColors, swatches, ...rest } = theme;
  for (const [k, v] of Object.entries(rest)) if (v !== undefined) out.set(k, v);
  for (const [k, v] of Object.entries(colors)) out.set(`colors.${k}`, v);
  for (const [k, v] of Object.entries(otherColors ?? {})) out.set(`otherColors.${k}`, v);
  for (const s of swatches) out.set(`swatches.${s.id}`, s);
  return out;
}

const same = (a: unknown, b: unknown) => a === b || JSON.stringify(a) === JSON.stringify(b);

/** The paths that differ. `autoText` only follows a colour, so it isn't a change of its own. */
export function themeChanges(before: SiteTheme, after: SiteTheme): string[] {
  if (before === after) return [];
  const [a, b] = [flat(before), flat(after)];
  return [...new Set([...a.keys(), ...b.keys()])].filter((k) => k !== "autoText" && !same(a.get(k), b.get(k)));
}

/** Put the difference between `from` and `to` on another version of the theme, leaving the rest of it alone. */
export function rebaseTheme(theme: SiteTheme, from: SiteTheme, to: SiteTheme): SiteTheme {
  const [a, b] = [flat(from), flat(to)];
  const changed = [...new Set([...a.keys(), ...b.keys()])].filter((k) => !same(a.get(k), b.get(k)));
  if (!changed.length) return theme;
  const next = { ...theme, colors: { ...theme.colors }, otherColors: { ...theme.otherColors }, swatches: [...theme.swatches] };
  for (const path of changed) {
    const dot = path.indexOf(".");
    const [group, key] = dot < 0 ? ["", path] : [path.slice(0, dot), path.slice(dot + 1)];
    const value = b.get(path);
    if (group === "swatches") {
      const at = next.swatches.findIndex((s) => s.id === key);
      const swatch = value as SiteTheme["swatches"][number] | undefined;
      if (!swatch) next.swatches = next.swatches.filter((s) => s.id !== key);
      else if (at < 0) next.swatches.push(swatch);
      else next.swatches[at] = swatch;
      continue;
    }
    const target = (group ? next[group as "colors" | "otherColors"] : next) as Record<string, unknown>;
    if (value === undefined) delete target[key];
    else target[key] = value;
  }
  return { ...next, otherColors: Object.keys(next.otherColors).length ? next.otherColors : undefined };
}

/** A line for the undo history, like "Changed the accent colour". */
export function describeTheme(before: SiteTheme, after: SiteTheme): string {
  const paths = themeChanges(before, after);
  const all = (test: RegExp) => paths.length > 0 && paths.every((p) => test.test(p));
  if (all(/^(colors|otherColors)\./)) {
    if (paths.length > 1) return "Changed the site's colours";
    return `Changed the ${THEME_COLOR_LABELS[paths[0].split(".")[1] as ThemeColorKey].toLowerCase()} colour`;
  }
  if (all(/^(heading|body)Font$/)) return "Changed the site's fonts";
  if (all(/^logo(Dark)?$/)) return "Changed the logo";
  if (all(/^brandName$/)) return "Changed the brand name";
  if (all(/^baseSize$/)) return "Changed the base text size";
  if (all(/^radius$/)) return "Changed the corner radius";
  if (all(/^swatches\./)) {
    const [was, now] = [before.swatches.length, after.swatches.length];
    return now > was ? "Added a saved colour" : now < was ? "Removed a saved colour" : "Changed a saved colour";
  }
  return "Changed the Brand kit";
}
