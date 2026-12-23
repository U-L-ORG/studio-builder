"use client";

import type { CSSProperties, ReactNode } from "react";
import type { Block } from "@/lib/schema";
import { CONTACT_CSS, HOURS_CSS, MAP_CSS, SOCIAL_CSS, contactHref, contactSettings, contactStyle, floats, hoursSettings, mapSettings, mapSrc, socialSettings, socialVars } from "@/lib/business";
import { CONTACT_FORM_CSS, contactFormSettings } from "@/lib/contact-form";
import { boxStyle, num, str, styleOf, textStyle } from "@/lib/styles";
import { useSite } from "@/store/project";
import ContactButton from "@/site/ContactButton";
import ContactForm from "@/site/ContactForm";
import MapEmbed from "@/site/MapEmbed";
import OpeningHours from "@/site/OpeningHours";
import SocialLinks from "@/site/SocialLinks";
import { EmbedBlock } from "./EmbedBlock";

/** Business blocks on the canvas and in Preview: the site's own components (src/site) with this block's settings. */

export const Css = ({ name, css }: { name: string; css: string }) => (
  <style href={`sb-${name}`} precedence="default">
    {css}
  </style>
);

export const hint: CSSProperties = { display: "grid", placeItems: "center", minHeight: 44, padding: 10, textAlign: "center", background: "color-mix(in srgb, var(--fg) 6%, transparent)", color: "color-mix(in srgb, var(--fg) 65%, transparent)", fontFamily: "var(--site-font-body)", fontSize: 13 };

export function HoursBlock({ b }: { b: Block }) {
  const theme = useSite((p) => p.theme);
  const language = useSite((p) => p.settings.language);
  const s = styleOf(b);
  return (
    <>
      <OpeningHours {...hoursSettings(b, language)} style={{ ...boxStyle(s, theme), ...textStyle(s, true), ...textStyle(s, false) }} />
      <Css name="opening-hours" css={HOURS_CSS} />
    </>
  );
}

export function MapBlock({ b, editable, fill }: { b: Block; editable: boolean; fill: boolean }) {
  const theme = useSite((p) => p.theme);
  const language = useSite((p) => p.settings.language);
  const consent = useSite((p) => p.consent);
  const src = mapSrc(b, language);
  const box: CSSProperties = { ...boxStyle(styleOf(b), theme, "var(--site-radius)"), height: fill ? "100%" : num(b.props.height, 360), minHeight: 120, position: "relative", overflow: "hidden" };
  if (!src) return <div style={{ ...box, ...hint }}>{editable ? (str(b.props.code).trim() ? "This code isn't from Google Maps. Use Share › Embed a map there." : "Type the address in All settings") : ""}</div>;
  const settings = mapSettings(b, language, consent);
  // While editing, the Embed block's frame: it can be selected and moved, and double-clicked to use the map.
  if (editable)
    return (
      <div style={box}>
        <EmbedBlock b={{ ...b, props: { mode: "url", url: src, title: settings.title } }} editable fill />
      </div>
    );
  return (
    <>
      <MapEmbed src={src} {...settings} style={box} />
      <Css name="map" css={MAP_CSS} />
    </>
  );
}

const FLOATS = "sb-floating-buttons";

export function ContactBlock({ b, editable }: { b: Block; editable: boolean }) {
  const theme = useSite((p) => p.theme);
  const language = useSite((p) => p.settings.language);
  const { float, ...settings } = contactSettings(b, language);
  const usable = "href" in contactHref(b);
  // The export leaves out a button that can't work; so does Preview.
  if (!editable && !usable) return null;
  const button = <ContactButton {...settings} className="sb-site-button" style={contactStyle(b, theme)} float={editable ? undefined : float} inside={`#${FLOATS}`} />;
  if (!editable)
    return (
      <>
        {button}
        <Css name="contact" css={CONTACT_CSS} />
      </>
    );
  return (
    <div
      style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "inherit", gap: 8 }}
      onClickCapture={(e) => e.preventDefault()}
      title={!usable ? "Add the number or address in All settings" : floats(b) ? `Sits in the ${str(b.props.position)} corner of the window. See it in Preview.` : undefined}
    >
      <Css name="contact" css={CONTACT_CSS} />
      {button}
    </div>
  );
}

/** Preview's corner buttons: they stay at the bottom of the canvas like they do in the site's window. */
export function FloatingButtons() {
  return <div id={FLOATS} style={{ position: "sticky", bottom: 0, gridColumn: "1 / -1", alignSelf: "end", height: 0, zIndex: 29 }} />;
}

/** The form as visitors see it. The builder never sends anything: Preview only checks the fields. */
export function ContactFormBlock({ b, editable }: { b: Block; editable: boolean }) {
  const theme = useSite((p) => p.theme);
  const language = useSite((p) => p.settings.language);
  const s = styleOf(b);
  const settings = contactFormSettings(b, language);
  if (!settings.fields.length) return editable ? <div style={hint}>Add fields in All settings</div> : null;
  return (
    <div onClickCapture={editable ? (e) => e.preventDefault() : undefined}>
      <ContactForm {...settings} thanks={`${settings.thanks} (Preview: nothing was really sent.)`} id={b.id} demo={editable ? "edit" : "preview"} style={{ ...boxStyle(s, theme), ...textStyle(s, true), ...textStyle(s, false) }} />
      <Css name="contact-form" css={CONTACT_FORM_CSS} />
    </div>
  );
}

export function SocialBlock({ b, editable }: { b: Block; editable: boolean }) {
  const theme = useSite((p) => p.theme);
  const s = styleOf(b);
  const settings = socialSettings(b);
  if (!settings.links.length) return editable ? <div style={hint}>Paste profile links in All settings</div> : null;
  return (
    <div onClickCapture={editable ? (e) => e.preventDefault() : undefined}>
      <SocialLinks {...settings} style={{ ...boxStyle(s, theme), ...textStyle(s, true), ...textStyle(s, false), ...socialVars(b) }} />
      <Css name="social" css={SOCIAL_CSS} />
    </div>
  );
}
