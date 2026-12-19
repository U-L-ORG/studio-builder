# Spec

Source: design boards (link in README) and the QA gap analysis.

## Editor
- Drag and drop onto a 12-column grid, resize, re-grid siblings, snap guides
- Column span per breakpoint, device preview
- Layers tree: lock, hide, group, rename; multi-select; align and distribute
- Undo/redo, copy blocks between pages, command palette, keyboard shortcuts
- Elements: structure (section, container, stack, grid, spacer, divider), content, media (video, lottie, marquee, carousel, embed), interactive (tabs, accordion, modal, form), navigation (header, footer, menu), data (collection list, table, chart)
- Free layers: absolute position, z-index, overlap, sticky and fixed
- Typography: text styles, type scale, font upload and Google Fonts, rich text editing
- Light and dark theme for the builder

## Motion
- Triggers: on load, in view, hover, click, scrolling
- Presets: fade, slide, scale, blur, stagger, parallax, text effects (line, word, typewriter, scramble, counter)
- Timeline with keyframes and easing editor; page transitions; variants
- Respect reduced motion

## CMS
- Collections stored in Supabase, field types, references, drafts, scheduled publish, CSV import
- Collection list block, detail page template, REST endpoint per collection

## App mode
- Supabase auth, roles, protected pages
- Data sources, bindings, actions chain, variables and state
- Validation, loading, empty and error states, file uploads

## Integrations
- GitHub, Vercel, Supabase, DigitalOcean, Cloudflare, Loopia, Stripe, Sentry, custom REST (OpenAPI import)
- Secrets vault, dev and prod credentials, test connection, webhooks, audit log

## Accounts and settings
- Each person has their own account, theme, connections
- Personal AI provider key (Anthropic Console key), monthly cap, usage. A Claude.ai subscription does not include API access.
- Workspace policy: personal keys, shared key with caps, or AI off

## Collaboration
- Live multi-user editing with presence and cursors
- Share dialog: invite by email, roles (owner, editor, commenter, viewer), link access
- Transfer ownership, move project to another workspace
- Comments with mentions, version history and restore, branches and staging, publish approvals

## Export and deploy
- Clean Next.js export, Git sync, one-click Vercel deploy, SEO fields, sitemap, redirects, accessibility checker
