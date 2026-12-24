"use client";

import { categoryOf, isFiltered } from "@/lib/filter";
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useDraggable, useDroppable } from "@dnd-kit/core";
import type { Block, Breakpoint, Cell } from "@/lib/schema";
import { CELL_COLS, FULL_FRAME, MIN_ROWS, clampCell, fitCols, fitRows, frameFor, isCellParent, layoutCells, sectionFrame, sectionRows, shownCells, stackZ, type Frame } from "@/lib/cells";
import { blockDef, isContainer, labelsFor, usesCells } from "@/lib/blocks";
import { isAssetRef, uploadAsset, useMediaSrc } from "@/lib/assets";
import {
  buttonStyle,
  cellPlacement,
  collectionStyles,
  containerStyle,
  dividerStyle,
  embedQuery,
  embedUrl,
  fills,
  headingLevel,
  headingStyle,
  listCard,
  listLook,
  iframeStyle,
  imageFrameStyle,
  imagePlaceholderStyle,
  imageZoomStyle,
  imgStyle,
  logoBoxStyle,
  logoImgStyle,
  logoSrc,
  logoTextStyle,
  num,
  paragraphStyle,
  pinStyle,
  sectionGrid,
  spacerStyle,
  spanPlacement,
  str,
  textStyle,
  boxStyle,
  GRID_GAP,
  styleOf,
  bgImageStyle,
  bgZoomStyle,
  videoShellStyle,
  videoStyle,
} from "@/lib/styles";
import { findParent, hiddenAt, spanAt } from "@/lib/tree";
import { useUi } from "@/store/ui";
import { useEditor } from "@/store/editor";
import { useSite } from "@/store/project";
import type { SiteTheme } from "@/lib/theme";
import { DeleteButton, SaveButton, FormBlock, TableBlock } from "./DataBlocks";
import { EditableRich, RichText } from "./RichText";
import { boundValue, clickAction, conditionOf, fillRoute, hrefTo, passes, routeParam } from "@/lib/data/app";
import { ADDRESS, cmsAddresses, sortItems } from "@/lib/cms-pages";
import { longDate } from "@/lib/article";
import { ArticleView, PostInfo } from "./Article";
import { showValue } from "@/lib/data/client";
import { usePages } from "@/store/pages";
import { useRow } from "./RowContext";
import { FilterRow, VisitorFilter, blockAt } from "./VisitorFilter";
import { Icon } from "./icons";
import { squareEdges } from "./dnd";
import { AccordionBlock, CarouselBlock, ChartBlock, PopupBlock, TabsBlock } from "./Widgets";
import { VarText, useRunEffects, useSiteMotionCss, useVarValues } from "./SiteRuntime";
import { FxText, useReplay } from "./TextFx";
import { CompareBlock, StoryBlock, StripBlock } from "./MovingBlocks";
import { DropdownBlock } from "./DropdownBlock";
import { MobileMenuBlock } from "./MobileMenu";
import { EmbedBlock } from "./EmbedBlock";
import { isDropdown } from "@/lib/dropdown";
import { GalleryBlock } from "./Gallery";
import { ContactBlock, ContactFormBlock, HoursBlock, MapBlock, SocialBlock } from "./Business";
import { BookingBlock } from "./Booking";
import { CountdownBlock } from "./Countdown";
import { SiteSearchBlock } from "./SiteSearch";
import { LookSwitchBlock } from "./Looks";
import { hoverCss, hoverOf } from "@/lib/hover";
import { cropAt, withCrop, zoomsIn } from "@/lib/crop";
import { canCrop, useCrop } from "@/store/crop";
import { CropLayer } from "./PictureCrop";
import { bgLayers, zoomedBg, fxAttr, sectionFx, sectionFxStyle, type Hold } from "@/lib/effects/model";
import { stickyAttr, stickyFxOf, watchSticky } from "@/lib/sticky";
import { pageTransitionOf, restingLook, textFxOf } from "@/lib/motion/textfx";
import { buttonElementStyle } from "@/lib/widgets";

export { GRID_GAP, fontsInTree, gridStyle, styleOf } from "@/lib/styles";

/**
 * One renderer for the page tree. `edit` adds selection, drag, drop and resize;
 * `preview` draws the page as visitors see it. Styles come from lib/styles,
 * which the Next.js export also compiles to CSS, so all three look the same.
 */

/**
 * The squares drawn behind a section's blocks in the editor. Squares under a block are not drawn at all,
 * so no block ever has squares behind it, even when it is transparent. Drops measure the grid's tracks.
 */
export function CellGuides({ rows, cells, frame = FULL_FRAME }: { rows: number; cells?: readonly Cell[]; frame?: Frame }) {
  const covered = new Set<string>();
  for (const c of cells ?? [])
    for (let r = c.row; r < c.row + c.h; r++) for (let k = c.col; k < c.col + c.w; k++) covered.add(`${r}:${k}`);
  const out: ReactNode[] = [];
  for (let r = 1; r <= rows; r++)
    for (let c = frame.col; c < frame.col + frame.w; c++)
      if (!covered.has(`${r}:${c}`)) out.push(<div key={`${r}:${c}`} className="sb-cell" data-r={r} data-c={c} style={{ gridColumn: c, gridRow: r }} />);
  return <>{out}</>;
}

/** Image from an uploaded file or a URL, with a placeholder while there is none. */
function MediaImage({ src, alt, style, placeholder, editable }: { src: unknown; alt: string; style: CSSProperties; placeholder: CSSProperties; editable: boolean }) {
  const { url, missing } = useMediaSrc(src);
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [url]);
  if (!url || failed) {
    return (
      <div role="img" aria-label={alt || "Image placeholder"} style={placeholder}>
        <span style={{ fontSize: 12, fontWeight: 500, color: "var(--site-muted)", fontFamily: "var(--site-font-body)" }}>
          {missing ? "Uploaded file not found in this browser" : failed ? "Couldn't load this image URL" : editable ? "Drop an image here, or add one in All settings" : ""}
        </span>
      </div>
    );
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={url} alt={alt} draggable={false} onError={() => setFailed(true)} style={style} />;
}

/** The brand kit's logo; the brand name in the heading font while there is no logo image. */
function LogoBlock({ b, theme, editable }: { b: Block; theme: SiteTheme; editable: boolean }) {
  const { url } = useMediaSrc(logoSrc(b, theme));
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [url]);
  const name = theme.brandName || "Your brand";
  return (
    <a href={str(b.props.href, "/") || "/"} style={logoBoxStyle(b)} onClick={editable ? (e) => e.preventDefault() : undefined} tabIndex={editable ? -1 : undefined} aria-label={name}>
      {url && !failed ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt={name} draggable={false} onError={() => setFailed(true)} style={logoImgStyle(b)} />
      ) : (
        <span style={logoTextStyle(b)}>{name}</span>
      )}
    </a>
  );
}

function usePrefersReducedMotion() {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    setReduce(mq.matches);
    const on = () => setReduce(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return reduce;
}

function VideoBlock({ b, editable, fill }: { b: Block; editable: boolean; fill: boolean }) {
  const raw = str(b.props.src);
  const { url } = useMediaSrc(raw);
  const poster = useMediaSrc(b.props.poster).url ?? undefined;
  const reduce = usePrefersReducedMotion();
  const shell = videoShellStyle(b, fill);
  if (!raw || !url) {
    return (
      <div style={{ ...shell, display: "flex", alignItems: "center", justifyContent: "center", padding: 12, textAlign: "center" }}>
        <span style={{ fontSize: 12, color: "var(--site-onDark)", opacity: 0.8, fontFamily: "var(--site-font-body)" }}>
          {editable ? "Drop a video file here, or add a file or link in All settings" : ""}
        </span>
      </div>
    );
  }
  // Autoplay only for visitors (never while editing) and never with reduced motion.
  const autoplay = !!b.props.autoplay && !editable && !reduce;
  const embed = !isAssetRef(raw) ? embedUrl(raw) : null;
  if (embed) {
    return (
      <div style={shell}>
        <iframe
          src={`${embed}?${embedQuery(b, autoplay)}`}
          title="Embedded video"
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          style={{ ...iframeStyle, pointerEvents: editable ? "none" : undefined }}
        />
      </div>
    );
  }
  return (
    <div style={shell}>
      <video
        key={`${url}${autoplay}`}
        src={url}
        poster={poster}
        controls={!!b.props.controls && !editable}
        autoPlay={autoplay}
        muted={!!b.props.muted || autoplay}
        loop={!!b.props.loop}
        playsInline
        style={videoStyle}
      />
    </div>
  );
}

function CollectionBlock({ b, bp, editable }: { b: Block; bp: Breakpoint; editable: boolean }) {
  const col = useSite((p) => p.collections.find((c) => c.id === b.props.collectionId));
  const itemPage = usePages((s) => s.list.find((p) => p.id === b.props.itemPage && routeParam(p.route)));
  const { collection: shown, row } = useRow();
  const language = useSite((p) => p.settings.language);
  // The open item's address tells it apart on its own page.
  const open = b.props.skipCurrent && col && shown?.id === col.id ? row?.[ADDRESS] : undefined;
  const addresses = useMemo(() => (col && (itemPage || open) ? cmsAddresses(col) : null), [col, itemPage, open]);
  const note = (text: string) =>
    editable ? (
      <div style={{ padding: 24, border: "1.5px dashed var(--site-muted)", borderRadius: "var(--site-radius)", textAlign: "center", fontSize: 13, color: "var(--fg2)", fontFamily: "var(--site-font-body)" }}>{text}</div>
    ) : null;
  if (!col) return note("Collection list: choose a collection in All settings.");
  const listed = col.items.filter((it) => (it.status === "published" || (editable && b.props.showDrafts)) && (open === undefined || addresses?.get(it.id) !== open));
  const sortField = col.fields.find((f) => f.id === b.props.sortField)?.id;
  const sorted = sortField ? sortItems(listed, (it) => it.data[sortField], b.props.sortDesc !== false) : listed;
  const filterField = col.fields.find((f) => f.id === b.props.filterField)?.id;
  const limit = num(b.props.limit, 6);
  // With a filter every item is there, so picking a category can show ones past the limit.
  const items = filterField ? sorted : sorted.slice(0, limit);
  if (!items.length && open !== undefined) return note("More items appear here once there are others.");
  if (!items.length) return note(`“${col.name}” has no ${editable && !b.props.showDrafts ? "published " : ""}items yet. Add them in CMS.`);
  const val = (it: (typeof items)[number], key: string) => {
    const v = it.data[str(b.props[key])];
    return v === undefined || v === null ? "" : String(v);
  };
  const look = listLook(b);
  const meta = (it: (typeof items)[number]) => [val(it, "tagField"), longDate(it.data[str(b.props.dateField)], language)].filter(Boolean).join(" · ");
  const draft = <span style={{ position: "absolute", top: 8, right: 8, padding: "2px 8px", borderRadius: 999, fontSize: 11, fontWeight: 600, background: "var(--site-dark)", color: "var(--site-onDark)" }}>Draft</span>;
  const grid = look ? listCard(b, bp, false).grid : collectionStyles.grid(b, bp);
  const cards = (all: boolean) =>
      items.map((it, i) => {
        const l = look ? listCard(b, bp, !!b.props.firstBig && i === 0 && all) : null;
        const style = l ? l.card : itemPage && addresses ? { ...collectionStyles.card, ...collectionStyles.linked } : collectionStyles.card;
        const card = l ? (
          <>
            {b.props.imageField ? <MediaImage src={it.data[str(b.props.imageField)]} alt="" style={l.image} placeholder={{ ...l.image, background: "color-mix(in srgb, var(--fg) 8%, transparent)" }} editable={false} /> : null}
            <div style={l.body}>
              {meta(it) && <p style={l.meta}>{meta(it)}</p>}
              {b.props.titleField ? <h3 style={l.title}>{val(it, "titleField") || "Untitled"}</h3> : null}
              {b.props.textField && val(it, "textField") ? <p style={l.text}>{val(it, "textField")}</p> : null}
            </div>
            {it.status === "draft" && draft}
          </>
        ) : (
          <>
          {b.props.imageField ? <MediaImage src={it.data[str(b.props.imageField)]} alt="" style={collectionStyles.image} placeholder={{ ...collectionStyles.image, background: "var(--site-background)" }} editable={false} /> : null}
          {meta(it) && <p style={collectionStyles.meta}>{meta(it)}</p>}
          {b.props.titleField ? <h3 style={collectionStyles.title}>{val(it, "titleField") || "Untitled"}</h3> : null}
          {b.props.textField ? <p style={collectionStyles.text}>{val(it, "textField")}</p> : null}
          {it.status === "draft" && draft}
          </>
        );
        return itemPage && addresses ? (
          // In the canvas the click is kept here; Preview opens the page (see Canvas).
          <a key={it.id} href={fillRoute(itemPage.route, addresses.get(it.id))} style={style} tabIndex={editable ? -1 : undefined} onClick={editable ? (e) => e.preventDefault() : undefined}>
            {card}
          </a>
        ) : (
          <article key={it.id} style={style}>
            {card}
          </article>
        );
      });
  if (!filterField) return <div data-group style={grid}>{cards(true)}</div>;
  return (
    <VisitorFilter b={b} of={items.map((it) => val(it, "filterField"))} limit={limit} editable={editable} data-group style={grid}>
      {cards}
    </VisitorFilter>
  );
}

type ContentProps = {
  block: Block;
  bp: Breakpoint;
  editable: boolean;
  /** On a section's squares: media fills the block's area. */
  fill?: boolean;
  onText?: (key: string, value: string) => void;
};

/** Leaf content, identical in edit and preview. */
function LeafContent({ block: b, bp, editable, onText, fill }: ContentProps) {
  const theme = useSite((p) => p.theme);
  const { row } = useRow();
  const action = b.type === "button" && !isDropdown(b) ? clickAction(b) : null;
  const runEffects = useRunEffects();
  const targetRoute = usePages((s) => (action?.kind === "navigate" ? s.list.find((p) => p.id === action.page)?.route : undefined));
  /** A prop bound to the page's row: its value as text, or null when the prop isn't bound. */
  const bound = (prop: string) => {
    const v = boundValue(b, prop, row);
    return v ? (row ? showValue(v.value) : String(v.value)) : null;
  };
  const [editing, setEditing] = useState(false);
  const editEl = useRef<HTMLElement | null>(null);
  // Focus and select the text once it has become editable (after React commits).
  useEffect(() => {
    const el = editEl.current;
    if (!editing || !el) return;
    el.focus();
    const range = document.createRange();
    range.selectNodeContents(el);
    const sel = window.getSelection();
    sel?.removeAllRanges();
    sel?.addRange(range);
  }, [editing]);
  const textKey = "label";
  const s = styleOf(b);
  const fx = textFxOf(b);
  // The Play button of the Text effect settings replays the effect here, then the editable text returns.
  const replay = useReplay(b.id, str(b.props.text), fx);

  // Double-click to edit text in place; Enter or blur saves, Escape cancels.
  const inline = (value: string) =>
    editable
      ? {
          contentEditable: editing ? ("plaintext-only" as const) : undefined,
          suppressContentEditableWarning: true,
          onDoubleClick: (e: React.MouseEvent<HTMLElement>) => {
            if (b.locked) return;
            e.stopPropagation();
            editEl.current = e.currentTarget;
            setEditing(true);
          },
          onBlur: (e: React.FocusEvent<HTMLElement>) => {
            if (!editing) return;
            setEditing(false);
            const next = e.currentTarget.textContent ?? "";
            if (next !== value) onText?.(textKey, next);
          },
          onKeyDown: (e: React.KeyboardEvent<HTMLElement>) => {
            if (!editing) return;
            e.stopPropagation();
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              e.currentTarget.blur();
            } else if (e.key === "Escape") {
              e.currentTarget.textContent = value;
              e.currentTarget.blur();
            }
          },
          "data-editing": editing || undefined,
          "data-inline-edit": b.locked ? undefined : "",
          title: b.locked || editing ? undefined : "Double-click (or press Enter) to edit the text",
        }
      : {};

  switch (b.type) {
    case "heading": {
      const Tag = headingLevel(b);
      const value = str(b.props.text);
      const style = headingStyle(b, bp, theme);
      const fromRow = bound("text");
      if (fromRow !== null) return <Tag style={style} title={editable ? "Shows a value from the page's row or item" : undefined}>{fromRow}</Tag>;
      if (editable && replay !== null && fx) return <FxText key={replay} as={Tag} text={value} style={style} fx={fx} force />;
      if (editable) return <EditableRich as={Tag} fxLook={fx && restingLook(fx.kind) ? fx.kind : undefined} text={value} style={style} locked={!!b.locked} bold={false} onSave={(v) => onText?.("text", v)} />;
      if (fx) return <FxText as={Tag} text={value} style={style} fx={fx} />;
      return (
        <Tag style={style}>
          <RichText text={value} />
        </Tag>
      );
    }
    case "text": {
      const value = str(b.props.text);
      const style = paragraphStyle(b, theme);
      const fromRow = bound("text");
      if (fromRow !== null) return <p style={style} title={editable ? "Shows a value from the page's row or item" : undefined}>{fromRow}</p>;
      if (editable && replay !== null && fx) return <FxText key={replay} as="p" text={value} style={style} fx={fx} force />;
      if (editable) return <EditableRich as="p" fxLook={fx && restingLook(fx.kind) ? fx.kind : undefined} text={value} style={style} locked={!!b.locked} bold onSave={(v) => onText?.("text", v)} />;
      if (fx) return <FxText as="p" text={value} style={style} fx={fx} />;
      return (
        <p style={style}>
          <RichText text={value} />
        </p>
      );
    }
    case "dropdown":
    case "button": {
      const fromRow = bound("label");
      const value = fromRow ?? str(b.props.label, blockDef(b.type)?.label);
      if (action?.kind === "delete") return <DeleteButton b={b} label={value} style={buttonStyle(b, theme)} editable={editable} />;
      if (action?.kind === "save") return <SaveButton b={b} label={value} style={buttonStyle(b, theme)} editable={editable} onSaved={() => runEffects(action.effects)} />;
      // While editing: the typed label, editable in place. For visitors: {{variables}} filled in.
      const label = fromRow !== null ? <span>{value}</span> : editable ? <span {...inline(value)}>{value}</span> : <span><VarText text={value} /></span>;
      if (isDropdown(b)) return <DropdownBlock b={b} label={label} editable={editable} />;
      const run = !editable && action?.effects?.length ? () => runEffects(action.effects) : undefined;
      if (action?.kind === "none")
        return (
          <button type="button" className="sb-site-button" onClick={run} tabIndex={editable ? -1 : undefined} style={buttonElementStyle(b, theme)}>
            {label}
          </button>
        );
      const href = action?.kind === "navigate" ? (hrefTo(targetRoute, row) ?? "#") : str(b.props.href, "#");
      return (
        <a
          href={href}
          target={b.props.newTab ? "_blank" : undefined}
          rel={b.props.newTab ? "noopener noreferrer" : undefined}
          className="sb-site-button"
          onClick={editable ? (e) => e.preventDefault() : run}
          tabIndex={editable ? -1 : undefined}
          style={buttonStyle(b, theme)}
        >
          {label}
        </a>
      );
    }
    case "logo":
      return <LogoBlock b={b} theme={theme} editable={editable} />;
    case "image": {
      const img = (
        <MediaImage
          src={boundValue(b, "src", row) ? (row ? boundValue(b, "src", row)!.value : "") : b.props.src}
          alt={bound("alt") ?? str(b.props.alt)}
          style={imgStyle(b, !!fill, bp)}
          placeholder={imagePlaceholderStyle(b, !!fill)}
          editable={editable}
        />
      );
      return <div style={imageFrameStyle(b, theme, !!fill)}>{zoomsIn(b) ? <div style={imageZoomStyle(b, !!fill, bp)}>{img}</div> : img}</div>;
    }
    case "video":
      return <VideoBlock b={b} editable={editable} fill={!!fill} />;
    case "collection":
      return (
        <div style={{ ...boxStyle(s, theme), ...textStyle(s, true) }}>
          <CollectionBlock b={b} bp={bp} editable={editable} />
        </div>
      );
    case "article":
      return <ArticleView b={b} bp={bp} editable={editable} />;
    case "postInfo":
      return <PostInfo b={b} editable={editable} />;
    case "table":
      return (
        <div style={{ ...boxStyle(s, theme), ...textStyle(s, true) }}>
          <TableBlock b={b} editable={editable} />
        </div>
      );
    case "form":
      return (
        <div style={{ ...boxStyle(s, theme), ...textStyle(s, true) }}>
          <FormBlock b={b} editable={editable} />
        </div>
      );
    case "tabs":
      return (
        <div style={{ ...boxStyle(s, theme), ...textStyle(s, true) }}>
          <TabsBlock b={b} />
        </div>
      );
    case "accordion":
      return (
        <div style={{ ...boxStyle(s, theme), ...textStyle(s, true) }}>
          <AccordionBlock b={b} />
        </div>
      );
    case "carousel":
      return <CarouselBlock b={b} editable={editable} fill={!!fill} />;
    case "marquee":
      return (
        <div style={{ ...boxStyle(s, theme), ...textStyle(s, true) }}>
          <StripBlock b={b} editable={editable} />
        </div>
      );
    case "story":
      return (
        <div style={{ ...boxStyle(s, theme), ...textStyle(s, true), height: "100%" }}>
          <StoryBlock b={b} editable={editable} />
        </div>
      );
    case "compare":
      return (
        <div style={{ ...boxStyle(s, theme), ...textStyle(s, true), ...(fill ? { height: "100%" } : {}) }}>
          <CompareBlock b={b} editable={editable} fill={!!fill} />
        </div>
      );
    case "embed":
      return <EmbedBlock b={b} editable={editable} fill={!!fill} />;
    case "mobileMenu":
      return <MobileMenuBlock b={b} editable={editable} />;
    case "popup":
      return <PopupBlock b={b} editable={editable} />;
    case "chart":
      return (
        <div style={{ ...boxStyle(s, theme), ...textStyle(s, true), ...(fill ? { height: "100%" } : {}) }}>
          <ChartBlock b={b} fill={!!fill} />
        </div>
      );
    case "photoGallery":
      return <GalleryBlock b={b} bp={bp} editable={editable} />;
    case "openingHours":
      return <HoursBlock b={b} />;
    case "mapEmbed":
      return <MapBlock b={b} editable={editable} fill={!!fill} />;
    case "booking":
      return <BookingBlock b={b} bp={bp} editable={editable} fill={!!fill} />;
    case "contactForm":
      return <ContactFormBlock b={b} editable={editable} />;
    case "contactButton":
      return <ContactBlock b={b} editable={editable} />;
    case "countdown":
      return <CountdownBlock b={b} editable={editable} />;
    case "siteSearch":
      return <SiteSearchBlock b={b} editable={editable} />;
    case "lookSwitch":
      return <LookSwitchBlock b={b} editable={editable} />;
    case "socialLinks":
      return <SocialBlock b={b} editable={editable} />;
    case "spacer":
      return <div aria-hidden="true" style={spacerStyle(b)} />;
    case "divider":
      return <hr style={dividerStyle(b)} />;
    default:
      return (
        <div style={{ padding: 12, border: "1px dashed var(--danger)", borderRadius: 8, fontSize: 12, color: "var(--danger)" }}>
          Unknown block type “{b.type}”. It is kept in the page and can be deleted.
        </div>
      );
  }
}

/** What an effect draws behind a section's blocks. `still`: on the canvas it only moves when asked to. */
function BgLayer({ b, bp, hold, bgImage, still }: { b: Block; bp: Breakpoint; hold: Hold | null; bgImage: string | null; still?: boolean }) {
  const layers = b.type === "section" ? bgLayers(b, !!hold) : null;
  if (!layers) return null;
  const crop = cropAt(b, bp);
  const pic = bgImageStyle(bgImage, {}, num(styleOf(b).bgDim, 0), crop);
  const zoomed = zoomedBg(b);
  return (
    // Placed here too when zoomed in, for thumbnails, which are drawn without the effects' CSS.
    <div className="fx-bg" aria-hidden="true" data-fx-off={still ? "" : undefined} style={zoomed ? { position: "absolute", inset: 0, overflow: "clip", borderRadius: "inherit", pointerEvents: "none" } : undefined}>
      {layers.map((l) => (
        <div key={l.className} className={l.className} style={(l.className === "fx-pic" && !zoomed ? pic : l.style) as CSSProperties}>
          {l.className === "fx-pic" && zoomed && <div style={{ ...pic, ...bgZoomStyle(crop) }} />}
        </div>
      ))}
    </div>
  );
}

/** A container's own box; a section also draws its background picture, unless an effect does (see BgLayer). */
function sectionBox(b: Block, bp: Breakpoint, theme: SiteTheme, bgImage: string | null, hold: Hold | null = null): CSSProperties {
  const box = containerStyle(b, bp, theme);
  if (b.type === "section" && bgLayers(b, !!hold)) return box;
  return b.type === "section" && bgImage ? { ...box, ...bgImageStyle(bgImage, box, num(styleOf(b).bgDim, 0), cropAt(b, bp)) } : box;
}

/** Preview: plain markup, no editor wiring. */
export function PreviewBlock({ block: b, bp, parent, cell }: { block: Block; bp: Breakpoint; parent: Block | null; cell?: Cell }) {
  const theme = useSite((p) => p.theme);
  const values = useVarValues();
  const bgImage = useMediaSrc(b.type === "section" ? styleOf(b).bgImage : "").url;
  // In Preview, the page's entrance plays on its top-level blocks (the export animates the whole page).
  const enterKind = useEditor((st) => (st.preview && parent?.type === "page" ? (pageTransitionOf(st.page.root)?.kind ?? null) : null));
  const enterMs = useEditor((st) => pageTransitionOf(st.page.root)?.ms ?? 0);
  const enter = enterKind ? { kind: enterKind, ms: enterMs } : null;
  useSiteMotionCss();
  // A sticky section's shadow / hide-on-scroll follows the canvas's scrolling, as the export follows the window's.
  const sticky = stickyFxOf(b);
  const stickyRef = useRef<HTMLElement | null>(null);
  const stickyKey = sticky ? stickyAttr(sticky) : "";
  useEffect(() => {
    const el = stickyRef.current;
    if (!stickyKey || !el) return;
    let p: HTMLElement | null = el.parentElement;
    while (p && !(/(auto|scroll)/.test(getComputedStyle(p).overflowY) && p.scrollHeight > p.clientHeight)) p = p.parentElement;
    return watchSticky(el, p ?? window);
  }, [stickyKey]);
  if (b.hidden || hiddenAt(b, bp)) return null;
  // "Show only when" a variable has a value.
  const when = conditionOf(b);
  if (when && !passes(when, values)) return null;
  const placed = isCellParent(parent) ? cellPlacement(cell, bp, b, stackZ(parent!).get(b.id)) : spanPlacement(b, bp, parent, null);
  const style: CSSProperties = enter ? { ...placed, animationDuration: `${enter.ms}ms` } : placed;
  const enterAttr = enter ? { "data-enter": enter.kind } : {};
  // Hover and press effects: the same CSS as the export, after the content so it stays the first child.
  const hv = hoverOf(b);
  const page = parent?.type === "page" ? parent : null;
  const sec = b.type === "section" && page ? sectionFx(page, b) : null;
  const moves = fxAttr(b, sec?.hold) || undefined;
  const id = b.id.replace(/["\\]/g, "");
  const hover = hv ? <style>{hoverCss(isContainer(b) || b.type === "section" ? `[data-block-id="${id}"]` : `[data-block-id="${id}"] > :first-child`, hv, true)}</style> : null;
  if (b.type === "section") {
    const cells = layoutCells(b, bp);
    const box = sectionBox(b, bp, theme, bgImage, sec?.hold);
    return (
      <section ref={stickyRef} data-fx={moves} data-fx-hold={sec?.hold?.kind} data-fx-under={sec?.under ? "" : undefined} data-block-id={b.id} data-pin={b.props.pin === "top" ? "top" : undefined} data-sticky={stickyKey || undefined} {...enterAttr} style={{ ...style, ...box, ...(sec ? sectionFxStyle(b, sec, !!box.background) : {}), ...pinStyle(b) }}>
        <BgLayer b={b} bp={bp} hold={sec?.hold ?? null} bgImage={bgImage} />
        <div data-group data-fx-grid style={sectionGrid(sectionRows(b, cells, bp), bp, sectionFrame(b))}>
          {b.children.map((c) => (
            <PreviewBlock key={c.id} block={c} bp={bp} parent={b} cell={cells.get(c.id)} />
          ))}
        </div>
        {hover}
      </section>
    );
  }
  if (b.type === "grid" && isFiltered(b)) {
    const kids = b.children.filter((c) => !c.hidden);
    return (
      <VisitorFilter b={b} of={kids.map(categoryOf)} at={kids.map(blockAt)} inside editable={false} data-block-id={b.id} data-fx={moves} data-group style={{ ...style, ...containerStyle(b, bp, theme) }}>
        {kids.map((c) => (
          <PreviewBlock key={c.id} block={c} bp={bp} parent={b} />
        ))}
        {hover}
      </VisitorFilter>
    );
  }
  if (isContainer(b)) {
    return (
      <div data-block-id={b.id} data-fx={moves} {...enterAttr} data-group style={{ ...style, ...containerStyle(b, bp, theme) }}>
        {b.children.map((c) => (
          <PreviewBlock key={c.id} block={c} bp={bp} parent={b} />
        ))}
        {hover}
      </div>
    );
  }
  return (
    <div data-block-id={b.id} data-fx={moves} {...enterAttr} style={style}>
      <LeafContent block={b} bp={bp} editable={false} fill={!!cell && fills(b, bp)} />
      {hover}
    </div>
  );
}

/** Edit: the same output, wrapped with selection, drag, drop and a resize handle. */
/** `bandRows`: for a section sharing a row of the page with others, the row's height in squares. */
export function EditBlock({ block: b, parent, bp, cell, bandRows = 0 }: { block: Block; parent: Block; bp: Breakpoint; cell?: Cell; bandRows?: number }) {
  const selected = useEditor((s) => s.selection.includes(b.id));
  const solo = useEditor((s) => s.selection.length === 1);
  // One square with one icon: the round buttons would cover it. The quick bar has both.
  const bare = b.type === "lookSwitch";
  const live = useEditor((s) => (s.resizing?.id === b.id ? (s.resizing.span ?? null) : null));
  const liveCell = useEditor((s) => (s.resizing?.id === b.id ? (s.resizing.cell ?? null) : null));
  const liveSection = useEditor((s) => (s.resizing?.id === b.id && s.resizing.cells ? s.resizing : null));
  const resizeBlocked = useEditor((s) => s.resizing?.id === b.id && !!s.resizing.blocked);
  const squaresHidden = useUi((s) => !!s.hiddenSquares[b.id]);
  const label = useEditor((s) => labelsFor(s.page.root).get(b.id) ?? b.type);
  const layer = isCellParent(parent) ? stackZ(parent).get(b.id) : undefined;
  const select = useEditor((s) => s.select);
  const updateProps = useEditor((s) => s.updateProps);
  const theme = useSite((p) => p.theme);
  const bgImage = useMediaSrc(b.type === "section" ? styleOf(b).bgImage : "").url;
  const [fileOver, setFileOver] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Moving the picture inside this block: drawn where it is being dragged to.
  const cropping = useCrop((s) => s.id === b.id);
  const moving = useCrop((s) => (s.id === b.id ? s.live : null));
  const drawn = moving ? withCrop(b, bp, moving) : b;
  const cropable = canCrop(b);

  const drag = useDraggable({ id: `blk:${b.id}`, data: { kind: "move", id: b.id, label }, disabled: !!b.locked || cropping });
  const drop = useDroppable({ id: `drop:${b.id}`, data: { blockId: b.id, zone: "canvas" } });

  if (b.hidden || hiddenAt(b, bp)) return null;
  const container = isContainer(b);
  const cells = usesCells(parent);
  const onSquares = isCellParent(parent);
  const here = liveCell ?? cell;
  const span = live ?? spanAt(b, bp);
  const isSection = b.type === "section";
  const sectionCells = isSection ? (liveSection?.cells ?? layoutCells(b, bp)) : null;
  // While an edge is dragged, the section shows the height and width being tried (shorter too).
  const shownBlock =
    isSection && liveSection
      ? { ...drawn, props: { ...drawn.props, ...(liveSection.rows ? { rows: liveSection.rows } : {}), ...(liveSection.frame ? { frame: liveSection.frame } : {}) } }
      : drawn;
  const sectionRowCount = isSection ? sectionRows(shownBlock, sectionCells!, bp) : 0;
  const takesFiles = (b.type === "image" || b.type === "video") && !b.locked;

  const setRef = (el: HTMLElement | null) => {
    drag.setNodeRef(el);
    drop.setNodeRef(el);
  };

  const inner: ReactNode = isSection ? (
    <div data-children-of={b.id} data-group data-fx-grid className="sb-section-grid" style={sectionGrid(sectionRowCount, bp, sectionFrame(shownBlock))}>
      {!squaresHidden && <SectionGuides section={shownBlock} cells={sectionCells!} rows={Math.max(sectionRowCount, bp === "mobile" ? 0 : bandRows)} bp={bp} />}
      {b.children.map((c) => (
        <EditBlock key={c.id} block={c} parent={b} bp={bp} cell={sectionCells!.get(c.id)} />
      ))}
    </div>
  ) : container ? (
    b.children.length ? (
      <>
        {isFiltered(b) && <FilterRow b={b} of={b.children.filter((c) => !c.hidden).map(categoryOf)} />}
        {b.children.map((c) => (
          <EditBlock key={c.id} block={c} parent={b} bp={bp} />
        ))}
      </>
    ) : (
      <div className="sb-empty-slot" style={{ gridColumn: "1 / -1" }}>
        Drop blocks here
      </div>
    )
  ) : (
    <LeafContent block={drawn} bp={bp} editable fill={onSquares && fills(b, bp)} onText={(k, v) => updateProps(b.id, { [k]: v })} />
  );

  // Drop a file from the desktop straight onto an image or video block.
  const fileHandlers = takesFiles
    ? {
        onDragOver: (e: React.DragEvent) => {
          if (!e.dataTransfer.types.includes("Files")) return;
          e.preventDefault();
          setFileOver(true);
        },
        onDragLeave: () => setFileOver(false),
        onDrop: async (e: React.DragEvent) => {
          const file = e.dataTransfer.files[0];
          setFileOver(false);
          if (!file) return;
          e.preventDefault();
          e.stopPropagation();
          try {
            setUploadError(null);
            updateProps(b.id, { src: await uploadAsset(file) });
          } catch (err) {
            setUploadError((err as Error).message);
          }
        },
      }
    : {};

  return (
    <div
      ref={setRef}
      data-block-id={b.id}
      data-parent-id={parent.id}
      data-children-of={container && !isSection ? b.id : undefined}
      data-section={isSection || undefined}
      data-on-squares={onSquares || undefined}
      data-group={(container && !isSection) || undefined}
      data-selected={selected || undefined}
      data-resize-blocked={resizeBlocked || undefined}
      data-locked={b.locked || undefined}
      data-dragging={drag.isDragging || undefined}
      data-file-over={fileOver || undefined}
      data-cropping={cropping || undefined}
      title={cropable && !isSection && !cropping ? "Double-click to move or zoom the picture" : undefined}
      className="sb-block"
      {...drag.attributes}
      {...drag.listeners}
      {...fileHandlers}
      role="group"
      aria-roledescription="block"
      aria-label={onSquares && here ? `${label}, ${here.w} by ${here.h} squares` : cells ? label : `${label}, span ${span}`}
      tabIndex={-1}
      onClick={(e) => {
        e.stopPropagation();
        select(b.id, e.shiftKey || e.metaKey || e.ctrlKey);
      }}
      onKeyDown={(e) => {
        // Enter on a picture moves it inside its block (EditorShell), so it doesn't also pick up the block, or the section around it; Space does.
        const own = (e.target as HTMLElement).closest("[data-block-id]") === e.currentTarget;
        if (own && !(cropable && e.key === "Enter")) drag.listeners?.onKeyDown?.(e);
      }}
      onDoubleClick={(e) => {
        // A double-click on a section's free squares, not on a block or button inside it.
        const t = e.target as HTMLElement;
        if (!cropable || t.closest("[data-block-id]") !== e.currentTarget || t.closest("button")) return;
        e.stopPropagation();
        useCrop.getState().start(b.id);
      }}
      style={{
        ...(onSquares ? cellPlacement(here ?? undefined, bp, b, layer) : spanPlacement(b, bp, parent, live)),
        position: "relative",
        ...(container ? sectionBox(shownBlock, bp, theme, bgImage) : {}),
      }}
    >
      <BgLayer b={drawn} bp={bp} hold={null} bgImage={bgImage} still />
      {inner}
      {cropping && <CropLayer block={b} bp={bp} bgUrl={bgImage} />}
      {!b.locked && !cropping && (container || (selected && solo && !bare)) && (
        // Duplicate, left of the Move handle on parent elements (centred on its own on other elements).
        <button
          type="button"
          className={`sb-dup-handle${container ? "" : " sb-dup-handle--solo"}`}
          aria-label={`Duplicate ${label}`}
          title="Duplicate (Ctrl+D)"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation();
            const st = useEditor.getState();
            if (!st.selection.includes(b.id) || st.selection.length !== 1) st.select(b.id);
            st.duplicateSelected();
          }}
        >
          <Icon name="copy" size={15} />
        </button>
      )}
      {container && !b.locked && !cropping && (
        // Move handle on parent elements: drags it with everything inside it. A child dragged on its own moves alone.
        <button
          type="button"
          className="sb-move-handle"
          aria-label={`Move ${label} with everything inside it`}
          title="Drag to move this element with everything inside it"
          {...drag.listeners}
          onClick={(e) => {
            e.stopPropagation();
            select(b.id);
          }}
        >
          <Icon name="grip" size={16} />
        </button>
      )}
      {isSection && !cropping && (
        // Squares button beside the Move handle: shows or hides this section's free squares.
        <button
          type="button"
          className="sb-squares-toggle"
          aria-pressed={!squaresHidden}
          aria-label={squaresHidden ? `Show the squares in ${label}` : `Hide the squares in ${label}`}
          title={squaresHidden ? "Show the free squares in this section" : "Hide the squares in this section"}
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation();
            useUi.getState().toggleSquares(b.id);
          }}
        >
          <Icon name="grid" size={15} />
        </button>
      )}
      {selected && (
        <span className="sb-block-label" aria-hidden="true">
          {label}
          {onSquares ? (here ? ` · ${here.w}×${here.h}` : "") : cells || isSection ? "" : ` · ${span}/12`}
          {b.locked ? " · locked" : ""}
          {conditionOf(b) ? ` · when ${conditionOf(b)!.name} ${conditionOf(b)!.op === "==" ? "is" : "is not"} “${conditionOf(b)!.value}”` : ""}
        </span>
      )}
      {uploadError && (
        <span className="sb-block-error" role="alert">
          {uploadError}
        </span>
      )}
      {selected && solo && cropable && !cropping && (
        <button
          type="button"
          className="sb-trash-handle sb-crop-handle"
          aria-label={isSection ? `Move the background picture of ${label}` : `Move the picture inside ${label}`}
          title={isSection ? "Move or zoom the background picture" : "Move or zoom the picture inside its block (or double-click it)"}
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation();
            useCrop.getState().start(b.id);
          }}
        >
          <Icon name="cropMove" size={16} />
        </button>
      )}
      {selected && solo && !b.locked && !cropping && !bare && (
        <button
          type="button"
          className="sb-trash-handle"
          aria-label={`Delete ${label}`}
          title="Delete this element"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation();
            useEditor.getState().removeSelected();
          }}
        >
          <Icon name="trash" size={15} />
        </button>
      )}
      {selected && solo && !b.locked && !cropping && onSquares && here && EDGES.map((d) => <CellResizeHandle key={d} dir={d} block={b} cell={cell ?? here} bp={bp} />)}
      {selected && solo && !b.locked && !cropping && isSection && bp !== "mobile" && (["n", "s", "e", "w"] as const).map((d) => <SectionResizeHandle key={d} edge={d} section={b} cells={layoutCells(b, bp)} />)}
      {selected && solo && !b.locked && !cropping && !cells && !onSquares && !isSection && <ResizeHandle block={b} span={span} bp={bp} />}
    </div>
  );
}

/** A section's squares, hiding the ones under its blocks (following a block while it is resized). */
function SectionGuides({ section, cells, rows, bp }: { section: Block; cells: Map<string, Cell>; rows: number; bp: Breakpoint }) {
  const live = useEditor((s) => (s.resizing?.cell && cells.has(s.resizing.id) ? s.resizing : null));
  const shown = live ? new Map(cells).set(live.id, live.cell!) : cells;
  // An array, not shown.values(): an iterator is used up after one render, and React renders twice in dev.
  // Only the section's own columns: its grid reaches across the page, but the rest is cut off.
  return <CellGuides rows={Math.max(rows, sectionRows(section, shown, bp))} cells={[...shownCells(section, shown, bp).values()]} frame={frameFor(section, bp)} />;
}

/** Drag the right edge to change the span at the current breakpoint, snapping to columns. */
function ResizeHandle({ block, span, bp }: { block: Block; span: number; bp: Breakpoint }) {
  const setResizing = useEditor((s) => s.setResizing);
  const setSpan = useEditor((s) => s.setSpan);
  const start = useRef<{ x: number; span: number; col: number } | null>(null);

  const onPointerDown = (e: React.PointerEvent<HTMLSpanElement>) => {
    e.stopPropagation();
    e.preventDefault();
    const parent = (e.currentTarget.closest("[data-block-id]")?.parentElement ?? null) as HTMLElement | null;
    if (!parent) return;
    // Column pitch in screen px: works at any canvas zoom because it is measured, not assumed.
    const rect = parent.getBoundingClientRect();
    const cs = getComputedStyle(parent);
    const zoom = rect.width / (parent.offsetWidth || rect.width);
    const inner = rect.width - (parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight)) * zoom;
    const col = (inner + GRID_GAP * zoom) / 12;
    start.current = { x: e.clientX, span, col };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // No capturable pointer (e.g. synthetic events); move events still reach the handle.
    }
    setResizing({ id: block.id, span });
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const s = start.current;
    if (!s) return;
    const next = Math.max(1, Math.min(12, Math.round(s.span + (e.clientX - s.x) / s.col)));
    setResizing({ id: block.id, span: next });
  };
  const finish = (e: React.PointerEvent) => {
    const s = start.current;
    if (!s) return;
    start.current = null;
    const next = Math.max(1, Math.min(12, Math.round(s.span + (e.clientX - s.x) / s.col)));
    setResizing(null);
    if (next !== spanAt(block, bp)) setSpan(block.id, bp, next);
  };

  return (
    <span
      className="sb-resize"
      aria-hidden="true"
      title="Drag to change the column span"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={finish}
      onPointerCancel={finish}
      onClick={(e) => e.stopPropagation()}
    />
  );
}

/**
 * True when the element's content needs more room than `h` rows give it. Rows grow to fit their
 * content, so an element that is taller than its squares means the content didn't fit.
 */
function contentOverflows(el: Element | null, h: number, pitchY: number, gapY: number): boolean {
  if (!el) return false;
  return el.getBoundingClientRect().height > h * pitchY - gapY + 2;
}

/** After the next paint, so a measurement sees the size just previewed. */
const afterPaint = (fn: () => void) => requestAnimationFrame(() => requestAnimationFrame(fn));

/**
 * Drag the bottom-right corner to change width and height in whole squares. A size that runs into
 * a neighbour, or that is too small for what is inside, turns the element red and is not applied.
 */
type Edge = "n" | "s" | "e" | "w" | "ne" | "nw" | "se" | "sw";
const EDGES: Edge[] = ["n", "s", "e", "w", "ne", "nw", "se", "sw"];

/** The cell after dragging edge `dir` by (dx, dy) squares; the opposite edge stays put. */
function resizedCell(c: Cell, dir: Edge, dx: number, dy: number, frame: Frame = FULL_FRAME): Cell {
  let { col, row, w, h } = c;
  // Sides stop at the section's own columns (all 18 unless it was narrowed).
  if (dir.includes("e")) w = Math.max(1, Math.min(frame.col + frame.w - col, w + dx));
  if (dir.includes("w")) {
    const left = Math.max(frame.col, Math.min(col + w - 1, col + dx));
    w += col - left;
    col = left;
  }
  if (dir.includes("s")) h = Math.max(1, Math.min(150, h + dy));
  if (dir.includes("n")) {
    const top = Math.max(1, Math.min(row + h - 1, row + dy));
    h += row - top;
    row = top;
  }
  return { col, row, w, h };
}

function CellResizeHandle({ block, cell, bp, dir }: { block: Block; cell: Cell; bp: Breakpoint; dir: Edge }) {
  const setResizing = useEditor((s) => s.setResizing);
  const setCell = useEditor((s) => s.setCell);
  const start = useRef<{ x: number; y: number; cell: Cell; pitch: { x: number; y: number }; gapY: number; frame: Frame; el: Element | null; blocked: boolean; want: Cell } | null>(null);

  const wanted = (e: React.PointerEvent) => {
    const s = start.current!;
    return clampCell(resizedCell(s.cell, dir, Math.round((e.clientX - s.x) / s.pitch.x), Math.round((e.clientY - s.y) / s.pitch.y), s.frame), s.frame);
  };
  const preview = (want: Cell) => {
    const s = start.current!;
    s.want = want;
    // Blocks may grow over each other (layer order decides which shows on top); only content
    // that wouldn't fit refuses the size.
    s.blocked = false;
    setResizing({ id: block.id, cell: want, blocked: false });
    afterPaint(() => {
      const now = start.current;
      if (!now || now.want !== want) return;
      const tooSmall = contentOverflows(now.el, want.h, now.pitch.y, now.gapY);
      if (tooSmall !== now.blocked) {
        now.blocked = tooSmall;
        setResizing({ id: block.id, cell: want, blocked: tooSmall });
      }
    });
  };
  const onPointerDown = (e: React.PointerEvent<HTMLSpanElement>) => {
    e.stopPropagation();
    e.preventDefault();
    const el = e.currentTarget.closest("[data-block-id]");
    const grid = el?.parentElement as HTMLElement | null;
    const edges = grid ? squareEdges(grid) : null;
    if (!edges) return;
    const root = useEditor.getState().page.root;
    const section = findParent(root, block.id)?.parent;
    const gapY = edges.pitch.y - (edges.right(1) - edges.left(1));
    start.current = { x: e.clientX, y: e.clientY, cell, pitch: edges.pitch, gapY, frame: frameFor(section, bp), el, blocked: false, want: cell };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // No capturable pointer (e.g. synthetic events); move events still reach the handle.
    }
    setResizing({ id: block.id, cell });
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const s = start.current;
    if (!s) return;
    const want = wanted(e);
    if (want.w !== s.want.w || want.h !== s.want.h || want.col !== s.want.col || want.row !== s.want.row) preview(want);
  };
  const finish = () => {
    const s = start.current;
    if (!s) return;
    start.current = null;
    setResizing(null);
    const c = s.want;
    if (!s.blocked && (c.w !== s.cell.w || c.h !== s.cell.h || c.col !== s.cell.col || c.row !== s.cell.row)) setCell(block.id, bp, c);
  };

  return (
    <span
      className={`sb-edge sb-edge--${dir}`}
      aria-hidden="true"
      title="Drag to resize in squares"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={finish}
      onPointerCancel={finish}
      onClick={(e) => e.stopPropagation()}
    />
  );
}

/**
 * Drag a section's top or bottom edge to make it taller or shorter in whole rows, or a side to make it
 * narrower or wider in whole squares. Empty rows or columns on the dragged side go first; past them the
 * blocks inside grow or shrink with it. If they can't (two that sit apart would
 * overlap, lose all their rows or columns, or their content wouldn't fit), the section turns red and the
 * size is not applied.
 */
function SectionResizeHandle({ section, cells, edge }: { section: Block; cells: Map<string, Cell>; edge: "n" | "s" | "e" | "w" }) {
  const setResizing = useEditor((s) => s.setResizing);
  const resizeSection = useEditor((s) => s.resizeSection);
  const across = edge === "e" || edge === "w";
  type Start = { x: number; y: number; rows: number; frame: Frame; pitch: { x: number; y: number }; gapY: number; grid: HTMLElement; want: number; wantFrame: Frame; cells: Map<string, Cell> | null; blocked: boolean };
  const start = useRef<Start | null>(null);

  const preview = (want: number, wantFrame: Frame) => {
    const s = start.current!;
    s.want = want;
    s.wantFrame = wantFrame;
    const scaled = across ? fitCols(cells, s.frame, wantFrame, edge === "w" ? "w" : "e") : fitRows(cells, s.rows, want, edge === "n" ? "n" : "s");
    s.cells = scaled;
    s.blocked = !scaled;
    // When the blocks can't be rescaled, keep showing them as they are, in red.
    const shown = { id: section.id, rows: scaled ? want : s.rows, cells: scaled ?? cells, frame: scaled ? wantFrame : s.frame };
    setResizing({ ...shown, blocked: !scaled });
    if (!scaled) return;
    afterPaint(() => {
      const now = start.current;
      if (!now || now.want !== want || now.wantFrame !== wantFrame) return;
      const tooSmall = [...scaled].some(([id, c]) => contentOverflows(now.grid.querySelector(`:scope > [data-block-id="${CSS.escape(id)}"]`), c.h, now.pitch.y, now.gapY));
      if (tooSmall !== now.blocked) {
        now.blocked = tooSmall;
        setResizing({ ...shown, blocked: tooSmall });
      }
    });
  };
  const onPointerDown = (e: React.PointerEvent<HTMLSpanElement>) => {
    e.stopPropagation();
    e.preventDefault();
    const grid = e.currentTarget.closest("[data-block-id]")?.querySelector<HTMLElement>(":scope > .sb-section-grid") ?? null;
    const edges = grid ? squareEdges(grid) : null;
    if (!grid || !edges) return;
    const rows = sectionRows(section, cells);
    const frame = sectionFrame(section);
    const gapY = edges.pitch.y - (edges.right(1) - edges.left(1));
    start.current = { x: e.clientX, y: e.clientY, rows, frame, pitch: edges.pitch, gapY, grid, want: rows, wantFrame: frame, cells, blocked: false };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // No capturable pointer (e.g. synthetic events); move events still reach the handle.
    }
    setResizing({ id: section.id, rows, cells, frame });
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const s = start.current;
    if (!s) return;
    if (across) {
      const dx = Math.round((e.clientX - s.x) / s.pitch.x);
      const { col, w } = s.frame;
      let next: Frame;
      if (edge === "e") next = { col, w: Math.max(1, Math.min(CELL_COLS - col + 1, w + dx)) };
      else {
        const left = Math.max(1, Math.min(col + w - 1, col + dx));
        next = { col: left, w: w + col - left };
      }
      if (next.col !== s.wantFrame.col || next.w !== s.wantFrame.w) preview(s.rows, next);
      return;
    }
    const dy = Math.round((e.clientY - s.y) / s.pitch.y);
    const want = Math.max(MIN_ROWS, Math.min(300, s.rows + (edge === "s" ? dy : -dy)));
    if (want !== s.want) preview(want, s.frame);
  };
  const finish = () => {
    const s = start.current;
    if (!s) return;
    start.current = null;
    setResizing(null);
    if (s.blocked || !s.cells) return;
    if (across) {
      if (s.wantFrame.col !== s.frame.col || s.wantFrame.w !== s.frame.w) resizeSection(section.id, s.rows, s.cells, s.wantFrame);
    } else if (s.want !== s.rows) resizeSection(section.id, s.want, s.cells);
  };

  return (
    <span
      className={`sb-edge sb-edge--${edge}`}
      aria-hidden="true"
      title={across ? "Drag to make the section narrower or wider; the blocks inside resize with it" : "Drag to make the section taller or shorter; the blocks inside resize with it"}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={finish}
      onPointerCancel={finish}
      onClick={(e) => e.stopPropagation()}
    />
  );
}

/** Display name: the user's name, else the numbered default (Section 2). */
export function useBlockLabel(id: string): string {
  return useEditor((s) => labelsFor(s.page.root).get(id) ?? id);
}

export function blockTypeLabel(b: Block): string {
  return blockDef(b.type)?.label ?? b.type;
}
