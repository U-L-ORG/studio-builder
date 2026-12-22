/**
 * Pictures on the exported site. Every uploaded photo is served as WebP in several widths, and the
 * visitor's browser picks the one that fits its screen. The copies are made when the site is built
 * (scripts/pictures.mjs, with sharp, which Next.js already brings), not by Vercel's image service: that
 * one is metered per picture. The originals stay in public/assets, so an exported zip imports unchanged.
 *
 * The compiler asks for copies by name, "/assets/img/<id>-<width>.webp", and lists them in pictures.json.
 */

export type PictureSize = { width: number; height: number };
export type Copy = { from: string; to: string; width: number };

const FOLDER = "/assets/img/";
const WIDTHS = [240, 480, 800, 1200, 1600, 2200, 2880];
/** Only for pictures that are zoomed in. */
const LARGER = [4000, 5600];
/** The widest copy in the page (1440px at double density), and behind a section, which runs to the window's edges. */
const MAX = 2880;
const MAX_BACKGROUND = 3840;
/** The widest copy of a zoomed-in picture. */
const MAX_ZOOMED = 5760;
const zoomed = (max: number, zoom: number) => (zoom > 1 ? Math.max(max, Math.min(MAX_ZOOMED, Math.ceil(max * zoom))) : max);

/** Formats that are resized. GIFs (often animated) and SVGs are served as they are. */
export const isRaster = (type: string) => /^image\/(jpeg|png|webp|avif)$/.test(type);

/** The widths a picture is offered in, up to `top`. */
const widthsTo = (top: number) => [...[...WIDTHS, ...LARGER].filter((w) => w < top * 0.9), top];

/** Collects the copies one export needs. `from` is the original's public path. */
export class Pictures {
  private copies = new Map<string, Copy>();

  private add(from: string, width: number, end = `-${width}.webp`): string {
    const to = FOLDER + from.replace(/^.*\/|\.[^.]*$/g, "") + end;
    this.copies.set(to, { from, to, width });
    return to;
  }

  /** The largest copy up to `max` wide, for a place that takes one address. */
  one(from: string, size: PictureSize, max = MAX): string {
    return this.add(from, Math.min(size.width, max));
  }

  /** All widths, as the address of the largest and a srcset. `zoom`: how far it is zoomed in. */
  set(from: string, size: PictureSize, zoom = 1): { src: string; srcSet: string } {
    const all = widthsTo(Math.min(size.width, zoomed(MAX, zoom))).map((w) => ({ w, to: this.add(from, w) }));
    return { src: all[all.length - 1].to, srcSet: all.map((x) => `${x.to} ${x.w}w`).join(", ") };
  }

  /** A CSS value for a background, sharp at `width` real pixels, and at `dense` on high-density screens. */
  background(from: string, size: PictureSize, width: number, dense = width, zoom = 1): string {
    const all = widthsTo(Math.min(size.width, zoomed(MAX_BACKGROUND, zoom)));
    const pick = (need: number) => this.add(from, all.find((w) => w >= need * zoom) ?? all[all.length - 1]);
    const [a, b] = [pick(width), pick(dense)];
    return a === b ? `url("${a}")` : `image-set(url("${a}") 1x, url("${b}") 2x)`;
  }

  /** For link previews: a JPEG small enough for every chat app. */
  share(from: string): string {
    return this.add(from, 1200, "-share.jpg");
  }

  /** For the browser tab. */
  icon(from: string): string {
    return this.add(from, 192, "-icon.png");
  }

  list(): Copy[] {
    return [...this.copies.values()];
  }
}

/** lib/pictures.ts: the widths of a picture whose address comes from CMS content. The name says how far they go. */
export const PICTURES_LIB = `const WIDTHS = ${JSON.stringify(WIDTHS)};

/** "/assets/img/photo-1600.webp" also exists in the smaller widths; anything else has no other sizes. */
export function srcSet(src: unknown): string | undefined {
  const m = /^(${FOLDER.replace(/\//g, "\\/")}.+-)(\\d+)\\.webp$/.exec(String(src));
  if (!m) return undefined;
  const top = Number(m[2]);
  return [...WIDTHS.filter((w) => w < top * 0.9), top].map((w) => \`\${m[1]}\${w}.webp \${w}w\`).join(", ");
}

/** The picture's JPEG for link previews. */
export const shareImage = (src: string) => src.replace(/^(${FOLDER.replace(/\//g, "\\/")}.+)-\\d+\\.webp$/, "$1-share.jpg");
`;

/** scripts/pictures.mjs, run before `next dev` and `next build`. It never fails a build: a picture it can't read is served as it was uploaded. */
export const PICTURES_SCRIPT = `// Makes the smaller copies of the pictures in public/assets that the site shows (listed in pictures.json).
import { copyFile, mkdir, readFile, readdir, rm, stat, writeFile } from "node:fs/promises";
import { basename, dirname } from "node:path";

const OUT = "public${FOLDER.slice(0, -1)}";
// Vercel keeps .next/cache between builds, so each picture is converted once.
const CACHE = ".next/cache/pictures-1";

const copies = JSON.parse(await readFile("pictures.json", "utf8"));
const sharp = await import("sharp").then((m) => m.default, (e) => console.warn("Pictures: sharp didn't load, using the originals.", e.message));
const exists = (path) => stat(path).then(() => true, () => false);
await mkdir(OUT, { recursive: true });
await mkdir(CACHE, { recursive: true });

async function convert(from, to, width) {
  const image = () => sharp(from, { failOn: "none" }).rotate();
  if (to.endsWith(".png")) return image().resize({ width, height: width, fit: "contain", background: "#0000", withoutEnlargement: true }).png().toBuffer();
  const small = () => image().resize({ width, withoutEnlargement: true });
  if (to.endsWith(".jpg")) return small().flatten({ background: "#fff" }).jpeg({ quality: 80, mozjpeg: true }).toBuffer();
  const info = await sharp(from).metadata();
  const original = await readFile(from);
  if (info.pages > 1) return original; // animated
  let best = await small().webp({ quality: 82, alphaQuality: 100, smartSubsample: true }).toBuffer();
  if (info.format === "png" || info.hasAlpha) {
    // Logos and drawings: exact colours and edges, unless it is really a photo.
    const exact = await small().webp({ lossless: true }).toBuffer();
    if (exact.length < best.length * 1.5) best = exact;
  }
  return best.length < original.length ? best : original;
}

let made = 0;
async function work() {
  for (let c = copies.shift(); c; c = copies.shift()) {
    const from = "public" + c.from;
    const to = "public" + c.to;
    const kept = CACHE + "/" + basename(to);
    if (await exists(to)) continue;
    await mkdir(dirname(to), { recursive: true });
    try {
      if (!(await exists(kept))) {
        if (!sharp) throw new Error("no sharp");
        await writeFile(kept, await convert(from, to, c.width));
        made++;
      }
      await copyFile(kept, to);
    } catch (e) {
      if (sharp) console.warn("Pictures: " + c.from + " is served as it was uploaded (" + e.message + ").");
      await copyFile(from, to).catch(() => console.warn("Pictures: " + c.from + " is missing."));
    }
  }
}
const names = new Set(copies.map((c) => basename(c.to)));
await Promise.all([work(), work()]);
// Copies of pictures the site no longer uses.
for (const dir of [OUT, CACHE]) for (const f of await readdir(dir)) if (!names.has(f)) await rm(dir + "/" + f, { force: true });
console.log("Pictures: " + names.size + " ready, " + made + " converted now.");
`;
