# Architecture

## Page tree
A page is a tree of `Block` (see `src/lib/schema.ts`). Each block has `type`, `span` per breakpoint, `props`, `bindings`, `actions`, `motion`, `visibility`, `children`. Stored in `pages.tree` (jsonb).

## Renderer
One React renderer takes the tree and a mode (edit, preview, export). Edit mode adds selection, handles and guides. Export mode compiles the same tree to Next.js files.

## State
Zustand stores hold the open page (`src/store/editor.ts`) and project (`src/store/project.ts`). Without Supabase they save to localStorage; the cloud editor (`src/components/cloud/CloudEditor.tsx`) swaps in database savers, a version backend and a Storage backend for files.

## Pages
A project has many pages, one open at a time in the editor store. `src/store/pages.ts` lists, opens and changes them through a swappable backend (this browser, or the `pages` table). Opening a page saves the current one first and stays put if that fails. History and comments follow the open page. An undo step holds the page's tree and the Brand kit (`theme`), so both undo in order; Brand kit steps go along to the next page opened, as they change the whole site (`src/store/editor.ts`, `src/lib/theme-changes.ts`). Live editing uses one Yjs document per project with a `nodes:<pageId>` map per page.

Reusable block definitions carry a revision. A copy that is behind is refreshed when its page opens and on export, so one update reaches every page.

## Site data
`project.data` holds the site's own Supabase connections (Dev, Prod: URL and publishable key) and the tables it uses. Secret keys are refused (`connectionProblem`). Table and Form blocks read and write with the publishable key through REST, so the site's row level security decides access. Preview sends forms to Dev only. Exports write the URL to `.env.example` and never the key.

## Blog
"Add a blog" (CMS) makes a collection, a `/blog` page and a `/blog/:slug` page out of ordinary blocks (`src/lib/blog.ts`). The menu bar and footer are copied from the home page. Nothing marks a project as "having a blog": a collection is one when it has an article field.

An article is a string in a `textarea` field with `rich: true`. It is a flag and not a field type of its own, so an older builder can still open the project. The string is a small, fixed set of markdown (headings, lists, quotes, bold, italic, links, pictures, lines). `src/lib/article.ts` is the only place that reads or writes it, and it never lets HTML through. The writer (`ArticleEditor.tsx`) turns it into elements and back.

The export works out what a post needs ahead of time and stores it beside the item in `content/*.json` as `_<field>_article` (parsed), `_long` (the date in the site's language), `_minutes` and `_picture`. So a new post shows on the site after the next publish or export.

## Filters for visitors
Buttons above a list that show one category at a time (`src/lib/filter.ts`, drawn by `src/site/Filter.tsx` in the editor and the export). A Collection list filters by one of its fields (`filterField`), a Grid by `props.category` on each block directly inside it, and a Photo gallery by each photo's `category`. A category is typed text; a comma puts something in several. Buttons follow the order categories first appear in, and there are none with fewer than two.

A filtered list or grid keeps every entry on the page and hides the others with CSS, because taking a block out and putting it back would lose its "in view" animation. So a list's "Max items" counts what shows at once, and its pictures load lazily. The picked category is kept in the address (`?filter=Shoes`), so Back returns to it and a link can open it. On the canvas the buttons are only drawn; they work in Preview.

## Site search
A `siteSearch` block opens a search over the whole site. `searchEntries` (`src/lib/site-search.ts`) lists what can be found, and the export writes that list to `public/search.json`; the visitor's browser reads it when the search is first opened and looks through it itself (`src/site/search.ts`). So there is no server, database or service behind it, and new content is found after the next publish. In Preview the same list is made from the project as it is.

An entry is a page, a box on a page with one picture and a heading (a product in a grid), or a published CMS item. An item leads to its own page, else to the first list that shows it; past the list's "Max items" the link picks its category (`?filter=Hats`). Other links use a text fragment (`#:~:text=`) to scroll to the words; browsers without it open the page at the top. A block that shows text of its own has to be added to `wordsIn` to be found.

The file is public. Password-protected pages, pages hidden from search engines, drafts, hidden blocks and CMS fields that no open page shows are left out; keep it that way when adding to it.

## Export and import
Export's zip holds the site plus an editable copy of the project in `studio-project/` (`src/lib/project-file.ts`): the pages and project as stored (drafts and the publishable key included) and the uploads the site doesn't use. `exportFiles` adds it; `buildSite`, which Publish uses, never does, and `.vercelignore` keeps it out of a deploy made from the zip. Projects › Import project reads the zip (`src/lib/export/unzip.ts`, also when it was unzipped and zipped again) and always makes a new project. Pages and uploads get new ids, and `withNewIds` updates every reference: a new setting that holds a page's id must be added to `PAGE_KEYS` there. Version history, comments, sharing and the link to the published Vercel site are not in the file.

## Pictures
Uploads are stored as they are. `src/lib/export/pictures.ts` makes the exported site show uploaded photos as WebP in several widths, and the browser picks one. The compiler lists the copies it needs in the site's `pictures.json`; `scripts/pictures.mjs` makes them with sharp when the site is built (kept in `.next/cache` between builds), so Vercel's metered image service isn't used. Originals stay in `public/assets`, which Import reads.

A new block that shows a picture: use `picture()` with `imgAttrs()` in `compile.ts` for all widths, or `media()` for one good-sized copy. `original()` is the untouched upload. GIFs, SVGs and links to other sites are never converted.

Where a picture sits in its block (`src/lib/crop.ts`, `src/store/crop.ts`, `PictureCrop.tsx`): dragging and zooming on the canvas writes `props.crop` (images) or `props.bgCrop` (section backgrounds), per screen size; tablet and mobile follow desktop until they have their own. Positions are CSS percentages, so they hold when the block changes size. A zoomed picture gets one extra box inside its frame, because effects already move the `<img>` itself, and the export asks for larger copies. Replacing the picture clears its place.

## Site components
Blocks with behaviour of their own (`PhotoGallery`, `OpeningHours`, `MapEmbed`, `ContactButton`, `SocialLinks`, `LookSwitch`, `Countdown`, `SiteSearch`, `Booking`) are one React component each in `src/site/`. The editor draws them, and the export copies the same files into the site's `components/`, so the two can't drift apart. After changing one, run `npm run sync:site`; a test fails when the copy is out of date. Their CSS (`src/lib/gallery.ts`, `src/lib/business.ts`, `src/lib/countdown.ts`, `src/lib/site-search.ts`, `src/lib/booking.ts`) is shared too, and blocks only set variables on it.

## Dark and light look
A site can have a second look that visitors switch to (`src/lib/looks.ts`): dark for a light site, light for a dark one. It is on when a page has a `lookSwitch` block, which the Brand kit puts in a corner (`placeSwitch`) and which moves like any other. `otherTheme` works the colours out from the site's own (`theme.otherColors` holds the ones picked by hand), and `otherPage` makes a copy of the page's tree for it: pale sections turn dark, colours picked by hand stay readable, and boxes in a strong colour or on a photo keep their own look, words included. The same renderer draws that copy, and nothing of it is saved. The export compiles the site once per look and writes the differences beside each rule under `data-look` on `<html>`, set by a small script before the first paint. So a new block needs nothing extra as long as its colours come from the `--site-*` and `--fg` variables or from `boxStyle`/`textStyle`; a hard-coded colour stays the same in both looks.

The map is Google's frame, without a key: built from the address, or taken from Google's own Share › Embed code. With the cookie banner on, it waits until the visitor allows content from other sites, or presses the button in its place.

## Live editing
`src/lib/cloud/live.ts` mirrors the tree in a Yjs document: a map of block id → block JSON with child ids (`src/lib/cloud/nodes.ts`). People editing different blocks merge cleanly; the same block edited at once keeps one version. Updates travel as Yjs binary over a private Supabase Realtime channel `project:<id>` (members only, by policy on `realtime.messages`), batched and retried. A newcomer asks peers for their copy before falling back to the saved one. Collaborators' changes are replayed onto local undo history, so undo never reverts someone else's edit. The same channel carries who is here (presence, sent once per connection) and cursors and selections (broadcasts, only when someone else is there): Supabase closes a channel that updates presence often. A channel the server closes is reopened with backoff. The database stays the saved copy.

Known gap: any member can send on the channel, so a viewer with a modified client could push edits that editors' tabs then save. Fine for an internal tool; checking the sender's role server-side needs a relay.

## Ready-made sections
`src/lib/sections/` holds several designs of about 30 kinds (`KIND_GROUPS` in `index.ts`), built with the templates' kit (`src/lib/templates/kit.ts`) from ordinary blocks. Colours are theme references only, so the brand kit restyles them. To add one, append a line to its file: `s(id, name, hint, build, ...sectors)`; the sectors (`SECTORS` in `parts.ts`) are the kinds of business it is written for. `tests/sections.test.ts` checks it. The dialog and the Add panel draw them live with `PreviewStage`, only near what is on screen, and filter them by business and look (`filterSections`). Useful pieces in `parts.ts`: `tiles` (equal columns that restack), `panel`, `photo`, `fx` (effects by id). Sections with `layered: true` may overlap their blocks and give each one its phone spot. `props.mobileRows` is a section's least height on phones.

## Templates
Whole sites, grouped by type of business (`src/lib/templates/index.ts`). A type's file is downloaded only when somebody opens that type, and the picker (`TemplateGallery.tsx`) draws a card only while it is near the screen, so hundreds of them cost nothing at start. Fonts of previews and the canvas load through `SiteFonts.tsx`: a `<link precedence>` would suspend and swap the whole screen for `app/loading.tsx` at every new font.
- The first twelve are written block by block with `kit.ts`. Newer ones use `design.ts`: `template(meta, draw)` hands `draw` a set of layouts (navigation, first screens, sections, footers) in the template's own look, and the template picks some and writes its words. Headlines are sized to their longest line from measured font widths, for desktop, tablet (`style.fit`) and phone; a new font needs its letters in `font-widths.ts` and its average in `WIDTH`.
- Colours beyond the eight theme ones go in `extra` and become swatches of the project (`swatch:<name>`).
- To add one, append it to its type's file and raise `count`. `tests/templates.test.ts` checks that text can be read, nothing overlaps, the export has no warnings, and no two templates of a type open with the same layout.

## Presets
`presets` table holds saved selections of any kind (motion, section, template, theme) as a tree plus tags and a version. "Save as preset" writes a row. Seed it from past projects.

## Integrations and secrets
Integrations store a `secret_ref`, never the secret. A server-side vault encrypts values with `VAULT_ENCRYPTION_KEY`. The builder calls integrations through server routes only.

## Theme
Tokens in `src/styles/tokens.css`, switched by `data-theme` on `<html>`. Every colour is worked out from two, `--ui-base` (bars and panels) and `--ui-accent` (buttons, the open tab), so a new token must follow from them too. Each person can change the two (Account settings, or More in the editor): `src/lib/ui-colors.ts` keeps them in their Supabase user metadata (`builder_colors`), which needs no table, and a copy in the browser for the first paint. `--canvasaccent` is the accent used for outlines on the page itself, which can be white or dark.

### Editor layout
- `Rail.tsx`: the named buttons on the left. `PANELS` in `EditorShell.tsx` says where each panel's button is: the rail, its foot, its More menu or the top bar. Motion and Data also switch the workspace (`mode` in `store/ui.ts`); going to a design panel leaves it.
- `QuickBar.tsx`: the settings used most, floating by the selection. Its style controls use the same `useBlockStyle` as the Style tab. "All settings" opens the Inspector, which is closed until then.
- `CanvasBar.tsx`: zoom, page background, the look shown (when visitors can switch it) and commands, in the canvas's corner. Undo and the device switch are in `TopBar.tsx`.
- Small windows: `use-fit.ts` measures the top bar and turns words into icons (`data-fit` steps in `editor.css`) until everything fits. The quick bar and the keyframe editor follow the canvas's width with container queries. Check a change at 1280 × 665, a 13-inch MacBook with the browser's bars, with both side panels open.

## Manual
`public/manual/index.html` is the user manual, opened by Help (projects page, and More in the editor) and by its link `/manual` without logging in. It is one plain page with its pictures beside it, and nothing in it is generated. Change the words when a feature it describes changes. Its pictures show a sample project: never real names, emails or client sites, as the page is public.

## Permissions
Roles live in `project_members` (owner, editor, commenter, viewer). Row level security (`supabase/migrations/0002_accounts_collab.sql`) enforces: members read; owners and editors write pages, versions and files; commenters comment; only owners share, change link access or delete. Policies use the security-definer `project_role()` so they don't recurse. Tables not used yet have RLS on and no policies (closed). Table and column grants (`0003_table_grants.sql`) are explicit: a new table or column the app writes needs its own grant. Publish permissions and approvals are a later layer.

## Workspaces
Every project is in one workspace (`projects.workspace_id`). `supabase/migrations/0004_team_workspaces.sql` makes `project_role()` return the stronger of a person's own share and their workspace role, so every existing rule (pages, versions, comments, files, live channels) covers workspace members without changes. The workspace's owner and admins count as owners of each project in it. Someone who leaves loses access, and projects they made go to the workspace's owner. Invites by email wait in `workspace_invites` until that person signs in with a confirmed address (`accept_invites()`); no email is sent. There is one invite link per workspace, and making a new one stops the old one.

`src/lib/cloud/workspaces.ts` holds the calls and `src/components/cloud/ProjectsHome.tsx` the page. Thumbnails aren't stored images: `ProjectThumb` draws the first sections of the Home page with `PreviewBlock`. Blocks read their project through `useSite()`, and `SiteScope` points it at a project other than the open one. Before the migration has run, the page lists projects as before and says what is missing.

## Motion
- `block.motion` (see `Motion` in `src/lib/schema.ts`): trigger, duration, delay, stagger, easing and `tracks`, one per property (opacity, x, y, scale, rotate, blur). Key times run 0 to 1 within the clip, so changing the duration keeps their spacing.
- `src/lib/motion/model.ts` turns that into CSS keyframes (`channels`, `clipOf`). The timeline, Preview and the export all use it, so they move the same way. Transforms use the separate `translate`, `scale` and `rotate` properties, so they never replace a block's own `transform`.
- `src/lib/motion/player.ts` plays clips in Preview. `src/lib/export/motion.ts` holds the same logic as a string for exported sites: change both together.
- Export: "on load" is plain CSS. The other triggers add `components/Motion.tsx`. Without scripts, or with reduced motion, every block shows in its final place.
- Saved presets live in `project.motions`. The playhead (`src/store/motion.ts`) is never saved.

### Effects
Ready-made effects (parallax, sections that hold still, moving backgrounds, tilt and so on) are separate from the timeline. `props.fx` keeps one per slot, `{ slot: { id, amount } }`; page-wide ones (reading bar, cursor, logo intro) sit on the page's root and are off by default.
- `src/lib/effects/model.ts` lists every effect with its name, hint, slider and the blocks it goes on. Add a new one there first; the picker and inspector read that list. `fits` says which blocks it goes on and `when` where the picker sorts it.
- `src/components/editor/effect-items.ts` puts effects, text effects (`lib/motion/textfx.ts`) and ready-made animations (`lib/motion/model.ts`) in one list. The Motion panel shows the ones that work on one kind of element (`itemsFor`), and `landing` decides where a click or a dragged effect goes: the block itself, the nearest one around it that it works on, or nowhere. Thumbnails move by `effect-scenes.ts` or `editor.css`.
- `css.ts` is the look, `runtime.ts` moves what CSS can't. The canvas, Preview and the export share both. After changing `runtime.ts`, run `npm run sync:effects`, which copies it for the export (a test checks the copy).
- `demo.ts` plays an effect once on the canvas, where nothing scrolls.
- With reduced motion nothing moves and all content is visible. The builder says so when the computer asks for it, and "Play them anyway" (`src/store/fx.ts`, kept in this browser) overrides it in Preview only, never on the exported site.
- The Moving strip, Scroll story and Before / after blocks are in `effects/blocks.ts`.
