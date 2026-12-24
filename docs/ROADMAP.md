# Roadmap

## Phase 1: editor core (P0)
1. ✅ Page tree store, renderer, selection
2. ✅ Grid, drag and drop, resize: sections are 24 square cells (2 per column of 12); blocks snap to cells, move between sections, resize by the corner; mobile stacks in reading order
3. ✅ Span per breakpoint, device preview
4. ✅ Layers tree (hide, lock, rename), undo/redo, multi-select, copy/paste
5. ✅ Text styles and rich text: double-click a Heading or Text block; bold (Text only), italic, links. Kept as light markup in the `text` prop (src/lib/richtext.ts)
6. ✅ Free layers: overlap on cells (z-index follows order); sections can stick to the top or bottom of the window
7. ✅ Command palette (⌘K) and keyboard shortcuts
8. ✅ Error, empty and loading states for the builder itself: empty page (editor, viewer, Preview), opening page, unreadable page and project saves (old copy kept), failed save, canvas error boundary, app error, not-found and loading pages

9. ✅ Multiple pages per project: own name, address, history and comments; shared theme and reusable blocks
10. ✅ Editor look matched to the design boards (wireframe library, tokens), then moved towards Framer: dark neutral panels, tabs on the left, filled inspector fields, floating canvas toolbar. Since then its own look, "Toolbelt": a rail with named buttons, a quick bar by the selection, all settings on request, project cards with buttons, and colours each person picks for themselves

11. ✅ Interactive blocks (Add → Interactive): Tabs, Accordion, Carousel, Popup (from a button or after a delay) and Chart (bar, line, pie, donut). Content is edited as lists in the inspector; they sit on the squares, go full width on mobile, and export as small client components (Tabs, Carousel, Popup) or plain markup (Accordion as `<details>`, Chart as SVG). Styles in `src/lib/widgets.ts`

Without Supabase, one project saves in this browser. With Supabase set up (docs/SUPABASE.md), projects live in the database.

12. ✅ Ready-made sections (Add → Sections → Browse, or ⌘K): 39 designs for headers, heroes, price lists, menus, testimonials, teams, FAQs and footers, previewed live in the project's brand kit on desktop and phone (`src/lib/sections/`)

13. ✅ Page background colour: for one page (`root.props.bg`) or the whole site (Brand kit), from the canvas bar or the Inspector. Text, muted text and surface colours switch when they can't be read on it (`src/lib/page-color.ts`)

## Phase 2: workflow
1. ✅ Accounts: Google or password sign-in, projects list; project settings and editor light/dark theme
2. ✅ "Save as preset" (Add → Saved; kept in the project in this browser)
3. ✅ Reusable blocks: linked copies, "Update all copies" on every page, variants, detach
4. ✅ Version history: autosave every 5 minutes, named versions, restore (undoable; current page kept first)
5. ✅ Code export to Next.js: Export downloads a zip (App Router, one CSS class per block with tablet/mobile media queries, uploaded files in public/assets, CMS items in content/*.json). Styles come from src/lib/styles.ts, shared with the editor renderer
   ✅ Import project (projects page): opens an exported zip as a new project, with everything still editable (`src/lib/project-file.ts`)

## Phase 3: live collaboration
1. ✅ Share dialog: add by email, roles (owner, can edit, can comment, can view), link access, leave project
2. ✅ Live editing (Yjs over private Supabase Realtime channels, one entry per block), presence avatars, cursors, others' selections
3. 🟡 Comments pinned to blocks, replies, resolve, @mentions (done); notifications for mentions (to do, needs email)

Branches, staging and publish approvals moved to Phase 5: they need a publishing target first.

Needs a Supabase project to run; see docs/SUPABASE.md. Access rules are tested against Postgres with the migrations.

## Phase 4: data and apps
1. ✅ App workspace (Site/App switch): connect the site's own Supabase project for Dev and Prod with its publishable key; pick tables and columns
2. ✅ Table block (columns, search, sort, filter, paging) and Form block (saves a row); "New page from table" for lists and forms; both export as small components reading `.env.local`
3. ✅ Detail pages (`/clients/:id`: the param names the column matched) and bindings of heading, text, button and image to the page's row (src/lib/data/app.ts); site variables (see 4)
4. ✅ Actions: buttons go to a page or delete the page's row (asks twice); forms save a new row or changes to the page's row, then go to a page. A button can also add a row to a table or change the page's row. Buttons can also show a message and change site variables first, or only do that ("Stay on this page"). Form fields have rules (min/max characters, number range, allowed characters or a pattern, own message), shown under the field in Preview and the exported site
   Site variables (click the empty canvas → Site variables): starting values in the project; show one in text with `{{name}}`; "Show only when" on any block. In the export they live in `components/Site.tsx` and last for the visitor's tab, across pages
5. Auth, protected pages, preview as a role
6. ✅ CMS collections, list blocks, and a page per item with its own address (CMS → Create item page; `src/lib/cms-pages.ts`). Built ahead in the export, published items only
   ✅ Blog (CMS → Add a blog): posts with a writer, `/blog`, a page per post and a "latest posts" section (`src/lib/blog.ts`, `src/lib/article.ts`)

## Phase 5: motion and integrations
1. ✅ Motion workspace: presets (built in and your own), timeline with draggable clips and keyframes, easing curve, five triggers; plays in Preview and in the exported site
   Text effects on headings and text (Motion tab: typewriter, words fading in; on open or on scroll) and page transitions (click the empty canvas: fade, slide up, zoom). Plain CSS in the export (`src/lib/motion/textfx.ts`), off with reduced motion
   ✅ Effects (Motion workspace › Effects): scrolling, backgrounds, headlines, pictures, mouse, always moving and page-wide ones, plus the Moving strip, Scroll story and Before / after blocks (`src/lib/effects/`)
   Still to do: video options
2. 🟡 Publishing to Vercel: staging, approval, go live, go back to an earlier version (done; setup in docs/PUBLISHING.md). Still to do: GitHub code sync, integrations with vault
3. SEO, redirects, accessibility checker, performance report
   ✅ SEO: per-page title, description, share image and "hide from search engines" (click the empty canvas); site address, default share image, favicon and "hide the whole site" in Settings. The export writes page metadata (Open Graph, Twitter card, canonical), robots.txt and sitemap.xml (`src/lib/seo.ts`)
   ✅ Embed block (Media): a link in a frame (maps, booking, forms; pasted <iframe> codes work) or your own HTML. Code runs in a sandboxed frame by default, and always in the editor; it can be set to run on the published page instead (`src/lib/embed.ts`). Double-click an embed in the editor to use it (play, move a map)
   ✅ Site check (check icon, top right): placeholder text, buttons that go nowhere, broken links, missing alt text and H1, hard-to-read theme colours, SEO gaps, pages the export can't keep private, and the export's own warnings; each with "Show me" (`src/lib/checker.ts`)
   ✅ Hover and press effects (Style tab › On hover): background, text, border, shadow, lift, grow, shrink when pressed. Plain CSS in the export, keyboard focus included, no movement with reduced motion (`src/lib/hover.ts`)
   ✅ Sticky navigation: a section set to "Stick top" can add a shadow once the page scrolls and hide while scrolling down (back on scroll up). Works in Preview, on mobile and in the export (`src/lib/sticky.ts`)
   ✅ Links to a section: link fields offer every page's sections (`/about#team`); leaves room for a sticky bar (`src/lib/anchors.ts`)
   ✅ Move a picture inside its block: double-click it (or a section's background picture) and drag; zoom, centre, own place on phones (`src/lib/crop.ts`)
   ✅ Show on desktop, tablet or mobile per block (`visibility.hiddenOn`, Layout tab)
   ✅ Cookie consent (Settings › Cookie consent): banner with Reject all / Accept all / Choose, words in the site language (English, Serbian Latin and Cyrillic), and "scripts that need consent" that load only after the visitor allows their kind. A link to #cookie-settings reopens it. Preview shows the banner but never runs the scripts (`src/lib/consent.ts`)
   ✅ Photo gallery (Media, and the Gallery section): add or drop many photos at once, drag to reorder, grid or masonry, full screen with swipe, arrows and keyboard (`src/site/PhotoGallery.tsx`, `src/lib/gallery.ts`)
   ✅ Business blocks: opening hours with "Open now" in the business's time zone (split shifts, past midnight, holidays), Google map that respects cookie consent, WhatsApp, Viber, call or email button that can float in a corner, social links (`src/site/`, `src/lib/business.ts`)
   ✅ Contact form (Business, and three ready-made sections): messages are saved in the site's own database and emailed through Resend, with spam protection; words in English and Serbian (`src/site/ContactForm.tsx`, `src/site/contact.ts`, `src/lib/contact-form.ts`, docs/CONTACT-FORMS.md)
   ✅ Booking (Business, and a ready-made "Pick a time" section): visitors pick a time in the business's account at Calendly, Cal.com, Google Calendar and similar services, on the page, in a pop-up or in a new tab; takes a link or the service's code, waits for cookie consent (`src/site/Booking.tsx`, `src/lib/booking.ts`)
   ✅ Dropdowns: a Dropdown element (Interactive) and a "Dropdown" switch on any button, each with a list of options that link like buttons do. The list is drawn above the whole page, so sections and sticky bars don't cut it off; works by tap and keyboard (`src/site/Dropdown.tsx`, `src/lib/dropdown.ts`)
   ✅ Dark and light look: visitors switch the site with a Dark/light switch element, which the Brand kit can put in a corner of the page; the second look's colours are worked out from the site's and can be changed (`src/lib/looks.ts`)
   ✅ Full-screen menu: a menu button whose links open over the whole screen, for phones. "Phone menu" on a selected header moves its links into one; bigger screens keep them (`src/site/FullMenu.tsx`, `src/lib/mobile-menu.ts`)
   ✅ Countdown (Interactive): to a date and time in the business's time zone, the same moment for every visitor; five looks, words in the site's language, and a text, zeros or nothing once it is over; ten ready-made sections (`src/site/Countdown.tsx`, `src/lib/countdown.ts`)
   ✅ Announcement bar (More › Announcement bar): one line above every page, with a link, a close button and first and last day; stays closed for a visitor until the text changes (`src/site/AnnouncementBar.tsx`, `src/lib/announcement.ts`)
   ✅ Chat bubble (More › Chat bubble): a WhatsApp or Viber button, or one that offers both, in a corner of every page (`src/site/ChatBubble.tsx`, `src/lib/chat.ts`)
   ✅ Filters for visitors: buttons that narrow a Collection list, a Grid or a Photo gallery to one category (`src/site/Filter.tsx`, `src/lib/filter.ts`)
   ✅ Site search (Interactive › Search): a box, an icon or an icon with a word that opens a search over pages, blog posts, products and other CMS items; works in Latin and Cyrillic, with or without accents, and leads to the exact place on the page (`src/site/SiteSearch.tsx`, `src/site/search.ts`, `src/lib/site-search.ts`)

## Phase 6: team workspace
1. ✅ Workspaces with members: invite someone once (by email or link) and they see all its projects
2. ✅ Projects home: grid with page thumbnails, search, sort, folders, archive, New project
3. ✅ Copy a project to another workspace, or beside itself (project menu › Copy to…): pages, design, files and settings, not comments, history or the published site. Uses the same steps as Import (`copyProject` in `src/lib/cloud/data.ts`)
4. ✅ The live site's address on its project card and in the editor's top bar
5. ✅ Account settings (account menu on the projects page): photo, name, password, light or dark, sign out other devices (`src/lib/cloud/account.ts`)
