"use client";

import { COUNTDOWN_CSS, countdownSettings, countdownStyle } from "@/lib/countdown";
import type { Block } from "@/lib/schema";
import Countdown from "@/site/Countdown";
import { useSite } from "@/store/project";
import { Css, hint } from "./Business";

/** The countdown on the canvas and in Preview: the site's own component with this block's settings. */
export function CountdownBlock({ b, editable }: { b: Block; editable: boolean }) {
  const theme = useSite((p) => p.theme);
  const language = useSite((p) => p.settings.language);
  const settings = countdownSettings(b, language);
  if (!settings) return editable ? <div style={hint}>Pick the date and time in All settings</div> : null;
  // Visitors stop seeing a hidden one, but here it has to stay to be selected.
  const stays = editable && settings.after === "hide";
  return (
    <div title={stays && settings.until <= Date.now() ? "Time is up, so visitors no longer see this" : undefined}>
      <Countdown {...settings} after={stays ? "zeros" : settings.after} style={countdownStyle(b, theme)} />
      <Css name="countdown" css={COUNTDOWN_CSS} />
    </div>
  );
}
