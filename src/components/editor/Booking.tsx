"use client";

import type { CSSProperties } from "react";
import { BOOKING_CSS, bookingSettings, bookingStyle } from "@/lib/booking";
import type { Block, Breakpoint } from "@/lib/schema";
import { str } from "@/lib/styles";
import Booking from "@/site/Booking";
import { useSite } from "@/store/project";
import { Css, hint } from "./Business";
import { EmbedBlock } from "./EmbedBlock";

/** The booking calendar or its button, on the canvas and in Preview: the site's own component with this block's settings. */
export function BookingBlock({ b, bp, editable, fill }: { b: Block; bp: Breakpoint; editable: boolean; fill: boolean }) {
  const theme = useSite((p) => p.theme);
  const language = useSite((p) => p.settings.language);
  const consent = useSite((p) => p.consent);
  const settings = bookingSettings(b, language, consent, theme);
  const style = bookingStyle(b, theme, fill, bp);
  if (!settings) {
    // A button without a link is left out of the site, so Preview leaves it out too; a calendar's place stays.
    if (!editable && b.props.show !== "page") return null;
    const text = str(b.props.link).trim() ? "This isn't a booking link. Copy the one you would send to a client." : "Paste your booking link in All settings";
    return <div style={{ ...style, ...hint, ...(b.props.show === "page" ? { minHeight: style.minHeight } : {}) }}>{editable ? text : ""}</div>;
  }
  if (editable && settings.show === "page") {
    // While editing, the Embed block's frame: it can be selected and moved, and double-clicked to use the calendar.
    const box: CSSProperties = { ...style, position: "relative", overflow: "hidden" };
    return (
      <div style={box}>
        <EmbedBlock b={{ ...b, props: { mode: "url", url: settings.src, title: settings.label } }} editable fill />
      </div>
    );
  }
  // The button does nothing while it is being edited, so a click selects it.
  if (editable)
    return (
      <span className="sb-site-button" style={style} title="Opens the calendar in Preview">
        {settings.label}
      </span>
    );
  return (
    <>
      <Booking {...settings} className={settings.show === "page" ? undefined : "sb-site-button"} style={style} />
      <Css name="booking" css={BOOKING_CSS} />
    </>
  );
}
