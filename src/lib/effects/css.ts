/**
 * CSS for the ready-made effects and the blocks that move (Moving strip, Scroll story, Before/after).
 * One text for the canvas, Preview and the exported site. Anything that hides content or holds a section in
 * place is inside MOVING, so without scripts, or with reduced motion, the page is simply the page.
 * Heights use --fx-vh (1% of the window): Preview sets it, because its window is the canvas.
 */

const MOVING = "@media (scripting: enabled) and (prefers-reduced-motion: no-preference)";
const VH = "var(--fx-vh, 1svh)";

/** Fine film noise, as a small tiled picture. */
const NOISE = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`;

/** One soft wave, 800px long, to repeat along the bottom of a section. */
const WAVE = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='140' preserveAspectRatio='none' viewBox='0 0 800 140'%3E%3Cpath d='M0 70C133 10 267 10 400 70S667 130 800 70V140H0Z'/%3E%3C/svg%3E")`;

const glow = (color: string, at: string, size: string) => `radial-gradient(${size} at ${at}, ${color}, transparent 70%)`;

export const EFFECTS_CSS = `@property --fx-turn {
  syntax: "<angle>";
  inherits: false;
  initial-value: 0deg;
}

/* Behind a section's blocks */
.fx-bg {
  position: absolute;
  inset: 0;
  overflow: clip;
  border-radius: inherit;
  pointer-events: none;
  --fx-c1: var(--site-accent);
  --fx-c2: var(--site-accent);
}
@supports (color: oklch(from red l c h)) {
  .fx-bg {
    --fx-c1: oklch(from var(--site-accent) l c calc(h + 45));
    --fx-c2: oklch(from var(--site-accent) l c calc(h - 45));
  }
}
.fx-pic, .fx-deco {
  position: absolute;
  inset: 0;
}
.fx-deco::before, .fx-deco::after {
  content: "";
  position: absolute;
}
.fx-aurora {
  opacity: calc(0.25 + var(--fx-a) * 0.75);
}
.fx-aurora::before, .fx-aurora::after {
  inset: -30%;
}
.fx-aurora::before {
  background: ${glow("color-mix(in srgb, var(--site-accent) 60%, transparent)", "30% 35%", "38% 42%")}, ${glow("color-mix(in srgb, var(--fx-c1) 45%, transparent)", "68% 62%", "34% 40%")};
}
.fx-aurora::after {
  background: ${glow("color-mix(in srgb, var(--fx-c2) 50%, transparent)", "66% 30%", "32% 38%")}, ${glow("color-mix(in srgb, var(--site-accent) 35%, transparent)", "35% 70%", "30% 34%")};
}
.fx-gradient::before {
  inset: 0 -200% 0 0;
  opacity: 0.75;
  background: linear-gradient(100deg, var(--site-accent), var(--fx-c1) 16.7%, var(--fx-c2) 33.4%, var(--site-accent) 50%, var(--site-accent) 50.1%, var(--fx-c1) 66.7%, var(--fx-c2) 83.4%, var(--site-accent));
}
.fx-spotlight::before {
  left: 50%;
  top: 50%;
  width: 720px;
  height: 720px;
  margin: -360px 0 0 -360px;
  opacity: calc(0.2 + var(--fx-a) * 0.7);
  background: radial-gradient(closest-side, color-mix(in srgb, var(--site-accent) 65%, transparent), transparent);
  translate: var(--fx-x, 0) var(--fx-y, 0);
}
.fx-shapes::before, .fx-shapes::after {
  inset: -12% 0;
  --s: color-mix(in srgb, var(--site-accent) 34%, transparent);
  --t: color-mix(in srgb, var(--fx-c1) 30%, transparent);
}
.fx-shapes::before {
  background: radial-gradient(circle at 12% 30%, transparent 58px, var(--s) 59px 62px, transparent 63px), radial-gradient(circle at 82% 64%, var(--t) 45px, transparent 46px), radial-gradient(circle at 46% 84%, transparent 22px, var(--t) 23px 26px, transparent 27px);
}
.fx-shapes::after {
  background: radial-gradient(circle at 88% 22%, transparent 34px, var(--t) 35px 38px, transparent 39px), radial-gradient(circle at 26% 74%, var(--s) 13px, transparent 14px), radial-gradient(circle at 62% 18%, var(--s) 7px, transparent 8px);
}
.fx-lines {
  -webkit-mask-image: radial-gradient(80% 90% at 50% 50%, #000, transparent);
  mask-image: radial-gradient(80% 90% at 50% 50%, #000, transparent);
}
.fx-lines::before {
  inset: -64px;
  --l: color-mix(in srgb, var(--fg) 16%, transparent);
  background: linear-gradient(var(--l) 1px, transparent 1px) 0 0 / 64px 64px, linear-gradient(90deg, var(--l) 1px, transparent 1px) 0 0 / 64px 64px;
}
.fx-dust::before, .fx-dust::after {
  inset: 0 0 -240px;
  --d: color-mix(in srgb, var(--fg) 55%, transparent);
}
.fx-dust::before {
  background: radial-gradient(circle at 24px 40px, var(--d) 1px, transparent 2px) 0 0 / 240px 240px, radial-gradient(circle at 170px 130px, var(--d) 1.5px, transparent 2.5px) 0 0 / 240px 240px, radial-gradient(circle at 90px 210px, var(--d) 1px, transparent 2px) 0 0 / 240px 240px;
}
.fx-dust::after {
  opacity: 0.6;
  background: radial-gradient(circle at 130px 60px, var(--d) 2px, transparent 3px) 0 0 / 240px 240px, radial-gradient(circle at 40px 170px, var(--d) 1.5px, transparent 3px) 0 0 / 240px 240px;
}
.fx-grain::before {
  inset: -90px;
  opacity: calc(0.06 + var(--fx-a) * 0.3);
  background: ${NOISE};
}

.fx-waves::before, .fx-waves::after {
  inset: auto -800px 0 0;
  height: min(140px, 40%);
  background: color-mix(in srgb, var(--site-accent) 26%, transparent);
  -webkit-mask: ${WAVE} 0 100% / 800px 100% repeat-x;
  mask: ${WAVE} 0 100% / 800px 100% repeat-x;
}
.fx-waves::after {
  height: min(100px, 30%);
  background: color-mix(in srgb, var(--fx-c1) 34%, transparent);
  -webkit-mask-position: 330px 100%;
  mask-position: 330px 100%;
}
.fx-blobs::before, .fx-blobs::after {
  width: max(340px, 42%);
  aspect-ratio: 1;
}
.fx-blobs::before {
  left: -6%;
  top: -18%;
  border-radius: 42% 58% 63% 37% / 45% 40% 60% 55%;
  background: color-mix(in srgb, var(--site-accent) 24%, transparent);
}
.fx-blobs::after {
  right: -8%;
  bottom: -26%;
  border-radius: 60% 40% 38% 62% / 52% 62% 38% 48%;
  background: color-mix(in srgb, var(--fx-c1) 24%, transparent);
}
.fx-bokeh::before, .fx-bokeh::after {
  inset: -14% -4%;
  --s: color-mix(in srgb, var(--site-accent) 30%, transparent);
  --t: color-mix(in srgb, var(--fx-c1) 28%, transparent);
  --v: color-mix(in srgb, var(--fx-c2) 28%, transparent);
}
.fx-bokeh::before {
  background: radial-gradient(circle at 14% 68%, var(--s) 74px, transparent 86px), radial-gradient(circle at 70% 24%, var(--t) 96px, transparent 110px), radial-gradient(circle at 44% 82%, var(--v) 40px, transparent 48px);
}
.fx-bokeh::after {
  background: radial-gradient(circle at 88% 70%, var(--v) 62px, transparent 74px), radial-gradient(circle at 30% 22%, var(--t) 48px, transparent 58px), radial-gradient(circle at 57% 52%, var(--s) 30px, transparent 38px);
}
.fx-stars::before, .fx-stars::after {
  inset: 0;
  --d: color-mix(in srgb, var(--fg) 75%, transparent);
}
.fx-stars::before {
  background: radial-gradient(circle at 34px 52px, var(--d) 1px, transparent 2px) 0 0 / 260px 220px, radial-gradient(circle at 170px 130px, var(--d) 1.5px, transparent 2.5px) 0 0 / 260px 220px, radial-gradient(circle at 96px 196px, var(--d) 1px, transparent 2px) 0 0 / 260px 220px;
}
.fx-stars::after {
  background: radial-gradient(circle at 120px 40px, var(--d) 1.5px, transparent 2.5px) 0 0 / 310px 270px, radial-gradient(circle at 270px 180px, var(--d) 1px, transparent 2px) 0 0 / 310px 270px, radial-gradient(circle at 50px 230px, var(--d) 2px, transparent 3px) 0 0 / 310px 270px;
}
.fx-snow::before, .fx-snow::after {
  inset: -280px 0 0;
  --d: color-mix(in srgb, var(--fg) 45%, transparent);
}
.fx-snow::before {
  background: radial-gradient(circle at 60px 50px, var(--d) 2px, transparent 4px) 0 0 / 280px 280px, radial-gradient(circle at 210px 190px, var(--d) 3px, transparent 5px) 0 0 / 280px 280px;
}
.fx-snow::after {
  background: radial-gradient(circle at 140px 90px, var(--d) 4px, transparent 7px) 0 0 / 280px 280px, radial-gradient(circle at 30px 230px, var(--d) 2.5px, transparent 5px) 0 0 / 280px 280px;
}
.fx-beams {
  -webkit-mask-image: linear-gradient(#000, transparent 92%);
  mask-image: linear-gradient(#000, transparent 92%);
}
.fx-beams::before {
  inset: -10% -420px -10% -420px;
  background: repeating-linear-gradient(90deg, transparent 0 60px, color-mix(in srgb, var(--site-accent) 34%, transparent) 130px, transparent 200px 260px, color-mix(in srgb, var(--fx-c1) 26%, transparent) 300px, transparent 350px 420px);
  transform: skewX(-18deg);
}
.fx-sweep::before {
  inset: 0 auto 0 0;
  width: 60%;
  background: linear-gradient(100deg, transparent, color-mix(in srgb, var(--site-accent) 38%, transparent) 50%, transparent);
  transform: translateX(-100%);
}
.fx-rays {
  -webkit-mask-image: radial-gradient(70% 90% at 50% 50%, #000, transparent);
  mask-image: radial-gradient(70% 90% at 50% 50%, #000, transparent);
}
.fx-rays::before {
  left: 50%;
  top: 50%;
  width: max(160%, 900px);
  aspect-ratio: 1;
  translate: -50% -50%;
  background: repeating-conic-gradient(color-mix(in srgb, var(--site-accent) 24%, transparent) 0 9deg, transparent 9deg 18deg);
}
.fx-ripples::before, .fx-ripples::after {
  left: 50%;
  top: 50%;
  width: max(90%, 640px);
  aspect-ratio: 1;
  translate: -50% -50%;
  border: 2px solid var(--site-accent);
  border-radius: 50%;
  box-shadow: inset 0 0 60px color-mix(in srgb, var(--site-accent) 35%, transparent);
  opacity: 0.25;
}
.fx-ripples::after {
  scale: 0.5;
}
.fx-dots::before, .fx-dots::after {
  inset: 0;
  background: radial-gradient(circle, color-mix(in srgb, var(--fg) 45%, transparent) 1.5px, transparent 2.5px) 0 0 / 28px 28px;
}
.fx-dots::before {
  -webkit-mask-image: radial-gradient(45% 60% at 25% 35%, #000, transparent);
  mask-image: radial-gradient(45% 60% at 25% 35%, #000, transparent);
}
.fx-dots::after {
  -webkit-mask-image: radial-gradient(45% 60% at 74% 66%, #000, transparent);
  mask-image: radial-gradient(45% 60% at 74% 66%, #000, transparent);
}

/* Light around, across and inside a block. The runtime puts these attributes on the element itself. */
[data-fx-ring], [data-fx-passing], [data-fx-lit] {
  position: relative;
}
[data-fx-ring]::after, [data-fx-passing]::after, [data-fx-lit]::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: 1;
  border-radius: var(--fx-r, 0px);
  pointer-events: none;
}
[data-fx-ring]::after {
  padding: 2px;
  background: conic-gradient(from var(--fx-turn), transparent 0 60%, var(--site-accent) 82%, color-mix(in srgb, var(--site-accent) 40%, #fff) 90%, transparent 92%);
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
  mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0);
}
[data-fx-lit="glow"]::before {
  opacity: 0;
  background: radial-gradient(260px at var(--fx-x, 50%) var(--fx-y, 50%), rgb(255 255 255 / calc(0.12 + var(--fx-a) * 0.4)), transparent);
  transition: opacity 0.3s ease;
}
[data-fx-lit="glow"][data-fx-over]::before {
  opacity: 1;
}
[data-fx-lit="shine"]::before {
  background: linear-gradient(105deg, transparent 42%, rgb(255 255 255 / 0.5) 50%, transparent 58%) 130% 0 / 250% 100% no-repeat;
}
[data-fx-lit="shine"][data-fx-over]::before {
  background-position: -30% 0;
  transition: background-position 0.8s cubic-bezier(0.2, 0.7, 0.2, 1);
}
[data-fx-lit="edge"]::before {
  padding: 2px;
  opacity: 0;
  background: radial-gradient(calc(90px + var(--fx-a) * 140px) at var(--fx-x, 50%) var(--fx-y, 50%), color-mix(in srgb, var(--site-accent) 55%, #fff), var(--site-accent) 45%, transparent);
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
  mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0);
  transition: opacity 0.3s ease;
}
[data-fx-lit="edge"][data-fx-over]::before {
  opacity: 1;
}
[data-fx-lit="ripple"]::before {
  opacity: 0;
  background: rgb(255 255 255 / calc(0.15 + var(--fx-a) * 0.4));
  clip-path: circle(0 at var(--fx-x, 50%) var(--fx-y, 50%));
  transition: opacity 0.4s ease;
}
[data-fx-lit="ripple"][data-fx-over]::before {
  opacity: 1;
  clip-path: circle(150% at var(--fx-x, 50%) var(--fx-y, 50%));
  transition: clip-path 0.8s cubic-bezier(0.2, 0.7, 0.2, 1);
}
[data-fx-lit="fillup"]::before {
  background: rgb(255 255 255 / calc(0.12 + var(--fx-a) * 0.3));
  clip-path: inset(100% 0 0 0 round var(--fx-r, 0px));
  transition: clip-path 0.45s cubic-bezier(0.2, 0.7, 0.2, 1);
}
[data-fx-lit="fillup"][data-fx-over]::before {
  clip-path: inset(0 round var(--fx-r, 0px));
}
[data-fx-passing]::after {
  background: linear-gradient(105deg, transparent 42%, rgb(255 255 255 / 0.5) 50%, transparent 58%) 130% 0 / 250% 100% no-repeat;
}
[data-fx-lean] {
  transition: transform 0.18s ease-out !important;
}
[data-fx-lean="back"] {
  transition-duration: 0.6s !important;
}
[data-fx-frame] {
  overflow: hidden;
  border-radius: var(--fx-r);
}
[data-fx-frame="hover"] > img {
  transition: scale 0.7s cubic-bezier(0.2, 0.7, 0.2, 1);
}
[data-fx-frame="hover"][data-fx-over] > img {
  scale: var(--fx-z);
}
[data-fx-frame="out"] > img {
  scale: var(--fx-z);
  transition: scale 0.7s cubic-bezier(0.2, 0.7, 0.2, 1);
}
[data-fx-frame="out"][data-fx-over] > img {
  scale: 1;
}
[data-fx-frame="look"] > img {
  transition: transform 0.5s ease-out;
}
/* The picture turns grey under a layer of your colour that only shows its hue. */
[data-fx-tint] {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  border-radius: var(--fx-r);
}
[data-fx-tint]::after {
  content: "";
  position: absolute;
  inset: 0;
  z-index: 1;
  background: var(--site-accent);
  mix-blend-mode: color;
  pointer-events: none;
  transition: opacity 0.6s ease;
}
[data-fx-tint][data-fx-over]::after {
  opacity: 0;
}
[data-fx-tone] {
  filter: grayscale(1);
  transition: filter 0.6s ease;
}
[data-fx-tone][data-fx-over] {
  filter: none;
}

/* The whole page */
.fx-progress {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 60;
  height: 3px;
  background: var(--fx-c, currentColor);
  transform: scaleX(0);
  transform-origin: 0 50%;
  pointer-events: none;
}
.fx-progress[data-at="bottom"] {
  top: auto;
  bottom: 0;
}
.fx-cursor {
  position: fixed;
  left: 0;
  top: 0;
  z-index: 70;
  border-radius: 50%;
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.25s ease;
}
.fx-cursor[data-on] {
  opacity: 1;
}
.fx-cursor::before {
  content: "";
  position: absolute;
  border-radius: inherit;
}
.fx-cursor[data-kind="ringcursor"] {
  mix-blend-mode: difference;
}
.fx-cursor[data-kind="ringcursor"]::before {
  inset: -18px;
  border: 1.5px solid #fff;
  transition: transform 0.25s cubic-bezier(0.2, 0.7, 0.2, 1), background-color 0.25s ease;
}
.fx-cursor[data-kind="ringcursor"][data-over]::before {
  transform: scale(1.7);
  background: rgb(255 255 255 / 0.9);
}
.fx-cursor[data-kind="bigdot"] {
  mix-blend-mode: difference;
}
.fx-cursor[data-kind="bigdot"]::before {
  inset: -14px;
  background: #fff;
  transition: transform 0.25s cubic-bezier(0.2, 0.7, 0.2, 1);
}
.fx-cursor[data-kind="bigdot"][data-over]::before {
  transform: scale(2.6);
}
.fx-cursor[data-kind="trail"]::before {
  inset: -17px;
  border: 1.5px solid var(--fx-c);
  transition: transform 0.25s cubic-bezier(0.2, 0.7, 0.2, 1);
}
.fx-cursor[data-kind="trail"][data-over]::before {
  transform: scale(1.5);
}
/* The small dot is ahead of the ring: right at the mouse. */
.fx-cursor[data-kind="trail"]::after {
  content: "";
  position: absolute;
  inset: -3px;
  border-radius: 50%;
  background: var(--fx-c);
  translate: var(--fx-x, 0) var(--fx-y, 0);
}
.fx-cursor[data-kind="dotcursor"]::before {
  inset: -190px;
  background: radial-gradient(closest-side, color-mix(in srgb, var(--fx-c) 28%, transparent), transparent);
}
.fx-intro {
  display: none;
}

/* Moving strip */
.mq {
  overflow: hidden;
  container-type: inline-size;
  width: 100%;
}
.mq[data-fade] {
  -webkit-mask-image: linear-gradient(90deg, transparent, #000 8% 92%, transparent);
  mask-image: linear-gradient(90deg, transparent, #000 8% 92%, transparent);
}
.mq-row, .mq-set {
  display: flex;
  align-items: center;
}
.mq-set {
  flex-wrap: wrap;
  justify-content: center;
  gap: var(--mq-gap);
  margin: 0;
  padding: 0;
  list-style: none;
}
.mq-set[aria-hidden], .mq-more {
  display: none;
}
.mq-item {
  flex: none;
  max-width: 100%;
  font-family: var(--site-font-body);
  font-weight: 600;
  font-size: calc(var(--mq-h) * 0.5);
  line-height: 1.1;
  color: var(--fg);
}
.mq-item img {
  display: block;
  width: auto;
  max-width: 100%;
  height: var(--mq-h);
  object-fit: contain;
}
.mq[data-gray] img {
  filter: grayscale(1);
  opacity: 0.7;
  transition: filter 0.3s ease, opacity 0.3s ease;
}
.mq[data-gray] .mq-item:hover img {
  filter: none;
  opacity: 1;
}

/* Scroll story: a list of steps, until it can move */
.st {
  container-type: inline-size;
  height: 100%;
  color: var(--fg);
  font-family: var(--site-font-body);
}
.st-in {
  display: grid;
  gap: 32px;
}
.st-step {
  display: grid;
  gap: 20px;
}
.st-pic {
  min-height: 200px;
  border-radius: var(--site-radius);
  background: color-mix(in srgb, var(--site-accent) 12%, var(--site-surface));
  overflow: hidden;
}
.st-pic img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.st-text {
  display: grid;
  align-content: center;
  gap: 12px;
}
.st-title {
  margin: 0;
  font-family: var(--site-font-heading);
  font-size: clamp(26px, 5cqi, 52px);
  line-height: 1.12;
  letter-spacing: -0.02em;
  text-wrap: balance;
}
.st-body {
  margin: 0;
  max-width: 46ch;
  line-height: 1.6;
  color: var(--fg2);
}
.st-dots {
  display: none;
}

/* Before/after */
.ba {
  position: relative;
  width: 100%;
  overflow: hidden;
  border-radius: var(--ba-r);
  background: color-mix(in srgb, var(--site-accent) 12%, var(--site-surface));
  touch-action: pan-y;
  user-select: none;
  --ba-x: 50%;
}
.ba-img {
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.ba-none {
  background: color-mix(in srgb, var(--site-dark) 22%, var(--site-surface));
}
.ba-after {
  clip-path: inset(0 0 0 var(--ba-x));
}
.ba-tag {
  position: absolute;
  bottom: 14px;
  padding: 5px 12px;
  border-radius: 999px;
  background: rgb(0 0 0 / 0.6);
  color: #fff;
  font: 600 13px/1.4 var(--site-font-body);
}
.ba-tag--a {
  left: 14px;
}
.ba-tag--b {
  right: 14px;
}
.ba-line {
  position: absolute;
  top: 0;
  bottom: 0;
  left: var(--ba-x);
  width: 2px;
  margin-left: -1px;
  background: #fff;
  box-shadow: 0 0 12px rgb(0 0 0 / 0.35);
  pointer-events: none;
}
.ba-knob {
  position: absolute;
  top: 50%;
  left: 50%;
  display: grid;
  place-items: center;
  width: 46px;
  height: 46px;
  margin: -23px 0 0 -23px;
  border-radius: 50%;
  background: #fff;
  color: #111;
  box-shadow: 0 2px 12px rgb(0 0 0 / 0.3);
}
.ba-range {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  margin: 0;
  opacity: 0;
  cursor: ew-resize;
  touch-action: pan-y;
}
.ba:has(.ba-range:focus-visible) {
  outline: 3px solid var(--site-accent);
  outline-offset: 3px;
}

/* Headlines */
[data-textfx="gradient"] {
  background: linear-gradient(90deg, var(--site-accent), color-mix(in srgb, var(--site-accent) 30%, var(--fg)) 25%, var(--site-accent) 50%, color-mix(in srgb, var(--site-accent) 30%, var(--fg)) 75%, var(--site-accent)) 0 0 / 200% 100% !important;
  -webkit-background-clip: text !important;
  background-clip: text !important;
  color: transparent !important;
  caret-color: var(--site-accent);
}

@keyframes fx-aurora-a { to { transform: translate(14%, 10%) rotate(18deg) scale(1.15); } }
@keyframes fx-aurora-b { to { transform: translate(-14%, -8%) rotate(-16deg) scale(1.1); } }
@keyframes fx-flow { to { transform: translateX(-50%); } }
@keyframes fx-bob-a { to { transform: translate(18px, -46px) rotate(5deg); } }
@keyframes fx-bob-b { to { transform: translate(-22px, 40px) rotate(-6deg); } }
@keyframes fx-lines { to { transform: translate(64px, 64px); } }
@keyframes fx-rise { to { transform: translateY(-240px); } }
@keyframes fx-grain {
  0% { transform: translate(0, 0); }
  20% { transform: translate(-40px, 30px); }
  40% { transform: translate(35px, -50px); }
  60% { transform: translate(-60px, -20px); }
  80% { transform: translate(50px, 45px); }
}
@keyframes fx-wave-move { to { transform: translateX(-800px); } }
@keyframes fx-round { to { rotate: 1turn; } }
@keyframes fx-twinkle { from { opacity: 0.15; } to { opacity: 1; } }
@keyframes fx-fall { from { transform: translateY(0); } to { transform: translateY(280px); } }
@keyframes fx-beams { from { transform: skewX(-18deg); } to { transform: skewX(-18deg) translateX(420px); } }
@keyframes fx-sweep { 35%, to { transform: translateX(170%); } }
@keyframes fx-ripple { from { scale: 0.05; opacity: 0.6; } to { scale: 1; opacity: 0; } }
@keyframes fx-passing { from { background-position: 130% 0; } 22%, to { background-position: -30% 0; } }
@keyframes fx-turn { to { --fx-turn: 360deg; } }
@keyframes fx-shimmer { to { background-position: -200% 0; } }
@keyframes mq-go { to { transform: translateX(-50%); } }
@keyframes fx-intro { 0%, 72% { opacity: 1; visibility: visible; } 100% { opacity: 0; visibility: hidden; } }
@keyframes fx-intro-logo { 0% { opacity: 0; transform: translateY(18px) scale(0.94); filter: blur(8px); } 45%, 72% { opacity: 1; transform: none; filter: none; } 100% { opacity: 0; transform: scale(1.06); } }

@media (prefers-reduced-motion: no-preference) {
  .fx-aurora::before { animation: fx-aurora-a 16s ease-in-out infinite alternate; }
  .fx-aurora::after { animation: fx-aurora-b 21s ease-in-out infinite alternate; }
  .fx-gradient::before { animation: fx-flow calc(24s * var(--fx-s)) linear infinite; }
  .fx-shapes::before { animation: fx-bob-a calc(9s * var(--fx-s)) ease-in-out infinite alternate; }
  .fx-shapes::after { animation: fx-bob-b calc(12s * var(--fx-s)) ease-in-out infinite alternate; }
  .fx-lines::before { animation: fx-lines calc(9s * var(--fx-s)) linear infinite; }
  .fx-dust::before { animation: fx-rise calc(26s * var(--fx-s)) linear infinite; }
  .fx-dust::after { animation: fx-rise calc(17s * var(--fx-s)) linear infinite; }
  .fx-grain::before { animation: fx-grain 0.9s steps(1) infinite; }
  .fx-waves::before { animation: fx-wave-move calc(18s * var(--fx-s)) linear infinite; }
  .fx-waves::after { animation: fx-wave-move calc(12s * var(--fx-s)) linear infinite reverse; }
  .fx-blobs::before { animation: fx-round calc(38s * var(--fx-s)) linear infinite; }
  .fx-blobs::after { animation: fx-round calc(50s * var(--fx-s)) linear infinite reverse; }
  .fx-bokeh::before { animation: fx-bob-a calc(13s * var(--fx-s)) ease-in-out infinite alternate; }
  .fx-bokeh::after { animation: fx-bob-b calc(17s * var(--fx-s)) ease-in-out infinite alternate; }
  .fx-stars::before { animation: fx-twinkle calc(2.6s * var(--fx-s)) ease-in-out infinite alternate; }
  .fx-stars::after { animation: fx-twinkle calc(3.7s * var(--fx-s)) ease-in-out -2s infinite alternate-reverse; }
  .fx-snow::before { animation: fx-fall calc(19s * var(--fx-s)) linear infinite; }
  .fx-snow::after { animation: fx-fall calc(12s * var(--fx-s)) linear infinite; }
  .fx-beams::before { animation: fx-beams calc(16s * var(--fx-s)) linear infinite; }
  .fx-sweep::before { animation: fx-sweep calc(7s * var(--fx-s)) ease-in-out infinite; }
  .fx-rays::before { animation: fx-round calc(70s * var(--fx-s)) linear infinite; }
  .fx-ripples::before { animation: fx-ripple calc(6s * var(--fx-s)) ease-out infinite; }
  .fx-ripples::after { animation: fx-ripple calc(6s * var(--fx-s)) ease-out calc(-3s * var(--fx-s)) infinite; }
  .fx-dots::before { animation: fx-twinkle calc(4s * var(--fx-s)) ease-in-out infinite alternate; }
  .fx-dots::after { animation: fx-twinkle calc(4s * var(--fx-s)) ease-in-out infinite alternate-reverse; }
  [data-fx-passing]::after { animation: fx-passing calc(4.5s * var(--fx-s, 1)) ease-in-out infinite; }
  [data-fx-ring]::after { animation: fx-turn calc(5s * var(--fx-s, 1)) linear infinite; }
  [data-textfx="gradient"] { animation: fx-shimmer 9s linear infinite; }
  [data-fx-off] > *::before, [data-fx-off] > *::after, [data-fx-off]::after, [data-textfx][data-fx-off], [data-fx-off] .mq-row, .mq[data-fx-off] .mq-row { animation-play-state: paused !important; }

  .mq-row {
    width: max-content;
    animation: mq-go var(--mq-t) linear infinite;
  }
  .mq[data-dir="right"] .mq-row { animation-direction: reverse; }
  .mq:hover .mq-row, .mq:focus-within .mq-row { animation-play-state: paused; }
  .mq-set, .mq-set[aria-hidden] {
    display: flex;
    flex-wrap: nowrap;
    justify-content: space-around;
    min-width: 100cqi;
    padding-right: var(--mq-gap);
  }
  .mq-more { display: block; }
  .mq-item { max-width: none; white-space: nowrap; }
  .mq-item img { max-width: none; }

  .fx-intro {
    position: fixed;
    inset: 0;
    z-index: 200;
    display: grid;
    place-items: center;
    background: var(--site-background);
    color: var(--site-text);
    pointer-events: none;
    animation: fx-intro 1.7s ease both;
  }
  .fx-intro[hidden] { display: none; }
  .fx-intro > * { animation: fx-intro-logo 1.7s cubic-bezier(0.2, 0.7, 0.2, 1) both; }
  .fx-intro img { display: block; width: auto; max-width: 60vw; height: 88px; object-fit: contain; }
  .fx-intro span { font: 700 clamp(32px, 6vw, 64px)/1.1 var(--site-font-heading); letter-spacing: -0.02em; }
}

${MOVING} {
  /* Sections that hold still: extra height below the content, which sticks while that height scrolls by */
  [data-fx-hold]::after {
    content: "";
    display: block;
    height: calc(var(--fx-len) * ${VH});
  }
  [data-fx-hold] > [data-fx-grid] {
    position: sticky !important;
    top: var(--fx-top, 0px);
  }
  [data-fx-hold="pin"] > [data-fx-grid], [data-fx-hold="zoom"] > [data-fx-grid], [data-fx-hold="story"] > [data-fx-grid] {
    min-height: calc(100 * ${VH});
    align-content: center;
  }
  [data-fx-hold="zoom"] { overflow-y: clip; }
  [data-fx-hold="stack"], [data-fx-hold="recede"] { margin-bottom: calc(-1 * var(--fx-len) * ${VH}) !important; }
  [data-fx-hold] > .fx-bg > * {
    position: sticky;
    inset: auto;
    top: 0;
    height: calc(100 * ${VH});
    margin-bottom: calc(-100 * ${VH});
  }
  [data-fx-hold="stack"] > .fx-bg > *, [data-fx-hold="recede"] > .fx-bg > * {
    top: var(--fx-top, 0px);
    height: var(--fx-h, calc(100 * ${VH}));
    margin-bottom: calc(-1 * var(--fx-h, calc(100 * ${VH})));
  }
  [data-fx-under="fits"] {
    position: sticky !important;
    bottom: 0;
  }

  [data-fx-step] { transition: opacity 0.6s ease, translate 0.7s cubic-bezier(0.2, 0.7, 0.2, 1); }
  [data-fx-step="wait"]:not(:focus-within) { opacity: 0; translate: 0 36px; }

  [data-textfx="sharpen"] .fx-u { opacity: 0.4; filter: blur(0.12em); transition: opacity 0.35s ease, filter 0.35s ease; }
  [data-textfx="sharpen"] .fx-u[data-on] { opacity: 1; filter: none; }
  [data-textfx="fill"] .fx-u { opacity: 0.18; transition: opacity 0.35s ease; }
  [data-textfx="fill"] .fx-u[data-on] { opacity: 1; }

  /* Story: steps share one place */
  .st-in {
    height: 100%;
    min-height: 400px;
    position: relative;
  }
  .st-step { grid-area: 1 / 1; }
  .st[data-kind="swap"] .st-step { grid-template-rows: minmax(160px, 1.2fr) minmax(0, auto); min-height: 0; }
  .st[data-kind="swap"] .st-pic { min-height: 0; transition: clip-path 0.8s cubic-bezier(0.7, 0, 0.2, 1); }
  .st[data-kind="swap"] .st-pic img { transition: scale 1.1s cubic-bezier(0.2, 0.7, 0.2, 1); }
  .st[data-kind="swap"] .st-text { transition: opacity 0.45s ease, translate 0.6s cubic-bezier(0.2, 0.7, 0.2, 1); }
  .st[data-kind="swap"] .st-step:not([data-on]) { pointer-events: none; }
  .st[data-kind="swap"] .st-step:not([data-on]) .st-pic { clip-path: inset(100% 0 0 0); }
  .st[data-kind="swap"] .st-step:not([data-on]) .st-pic img { scale: 1.15; }
  .st[data-kind="swap"] .st-step[data-past] .st-pic { clip-path: inset(0); }
  .st[data-kind="swap"] .st-step:not([data-on]) .st-text { opacity: 0; translate: 0 28px; }
  .st[data-kind="swap"] .st-step[data-past] .st-text { translate: 0 -28px; }
  .st[data-kind="side"] { overflow: clip; }
  .st[data-kind="side"] .st-in {
    display: flex;
    gap: 0;
    width: max-content;
    translate: calc(var(--st-p, 0) * (100cqi - 100%)) 0;
  }
  .st[data-kind="side"] .st-step { width: 84cqi; padding-right: 24px; grid-template-rows: minmax(200px, 1fr) auto; }
  .st-dots {
    position: absolute;
    left: 0;
    bottom: -22px;
    display: flex;
    gap: 6px;
  }
  .st-dots i {
    width: 22px;
    height: 3px;
    border-radius: 2px;
    background: color-mix(in srgb, var(--fg) 22%, transparent);
    transition: background-color 0.3s ease;
  }
  .st-dots i[data-on] { background: var(--site-accent); }
  @container (min-width: 640px) {
    .st[data-kind="swap"] .st-step { grid-template-columns: 1fr 1.1fr; grid-template-rows: 100%; gap: 6cqi; }
    .st[data-kind="swap"] .st-pic { order: 1; }
    .st[data-kind="swap"][data-side="left"] .st-pic { order: 0; }
    .st[data-kind="side"] .st-step { width: 58cqi; padding-right: 32px; }
  }
}
@container (min-width: 640px) {
  .st-step { grid-template-columns: 1fr 1.1fr; gap: 6cqi; }
  .st[data-kind="side"] .st-step { grid-template-columns: 1fr; }
}
`;

/** The same CSS on a computer that has animations turned off, for someone who asked to see them anyway. */
export const playAnyway = (css: string) => css.replaceAll("(prefers-reduced-motion: no-preference)", "(min-width: 0px)").replaceAll("(prefers-reduced-motion: reduce)", "(max-width: 0px)");
