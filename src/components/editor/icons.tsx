/** Stroke icons for blocks, presets and panels. 24×24 grid, currentColor. */

const PATHS: Record<string, React.ReactNode> = {
  external: <path d="M14 4h6v6M20 4l-9 9M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4" />,
  help: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M9.5 9.5a2.5 2.5 0 1 1 3.6 2.3c-.7.3-1.1.8-1.1 1.7M12 16.8v.1" />
    </>
  ),
  rename: <path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4" />,
  folder: <path d="M3 7a2 2 0 0 1 2-2h4l2 3h8a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />,
  archive: (
    <>
      <rect x="3" y="4" width="18" height="5" rx="1" />
      <path d="M5 9v9a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9M10 13h4" />
    </>
  ),
  users: (
    <>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.8a3.5 3.5 0 0 1 0 6.4M18 14.5a6.5 6.5 0 0 1 3.5 5.5" />
    </>
  ),
  lock: (
    <>
      <rect x="5" y="11" width="14" height="9" rx="2" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </>
  ),
  panelBottom: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M3 14h18" />
    </>
  ),
  panelRight: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M15 4v16" />
    </>
  ),
  chevron: <path d="m6 9 6 6 6-6" />,
  more: <path d="M5 12h.01M12 12h.01M19 12h.01" strokeWidth="2.6" />,
  section: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M3 9h18" />
    </>
  ),
  grid: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
    </>
  ),
  stack: (
    <>
      <rect x="4" y="3" width="16" height="5" rx="1" />
      <rect x="4" y="10" width="16" height="5" rx="1" />
      <path d="M4 19h16" />
    </>
  ),
  card: (
    <>
      <rect x="4" y="3" width="16" height="18" rx="3" />
      <path d="M8 14h8M8 17h5" />
      <rect x="8" y="6" width="8" height="5" rx="1" />
    </>
  ),
  spacer: (
    <>
      <path d="M4 4h16M4 20h16" />
      <path d="M12 8v8M9 10l3-3 3 3M9 14l3 3 3-3" />
    </>
  ),
  divider: (
    <>
      <path d="M3 12h18" />
      <path d="M7 7h10M7 17h10" opacity=".45" />
    </>
  ),
  heading: <path d="M6 4v16M18 4v16M6 12h12" />,
  text: <path d="M4 6h16M4 10h16M4 14h16M4 18h10" />,
  button: (
    <>
      <rect x="3" y="7" width="18" height="10" rx="5" />
      <path d="M8 12h8" />
    </>
  ),
  logo: (
    <>
      <path d="M12 3l2.4 4.9 5.4.8-3.9 3.8.9 5.4-4.8-2.5-4.8 2.5.9-5.4-3.9-3.8 5.4-.8z" />
    </>
  ),
  cropMove: (
    <>
      <path d="M12 3v18M3 12h18" />
      <path d="m9 6 3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3" />
    </>
  ),
  image: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <circle cx="9" cy="10" r="2" />
      <path d="m21 16-5-5-9 9" />
    </>
  ),
  video: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m10 9 5 3-5 3V9Z" />
    </>
  ),
  collection: (
    <>
      <ellipse cx="12" cy="5" rx="8" ry="3" />
      <path d="M4 5v6c0 1.7 3.6 3 8 3s8-1.3 8-3V5" />
      <path d="M4 11v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6" />
    </>
  ),
  nav: (
    <>
      <rect x="3" y="5" width="18" height="5" rx="1" />
      <path d="M5 7.5h3M12 7.5h2M16 7.5h3" />
      <path d="M3 14h18M3 18h12" opacity=".45" />
    </>
  ),
  hero: (
    <>
      <path d="M3 6h9M3 10h7M3 14h5" />
      <rect x="14" y="5" width="7" height="12" rx="1" />
      <rect x="3" y="17" width="5" height="2" rx="1" />
    </>
  ),
  features: (
    <>
      <path d="M3 4h10" />
      <rect x="3" y="8" width="5" height="12" rx="1" />
      <rect x="9.5" y="8" width="5" height="12" rx="1" />
      <rect x="16" y="8" width="5" height="12" rx="1" />
    </>
  ),
  gallery: (
    <>
      <rect x="3" y="3" width="8" height="8" rx="1" />
      <rect x="13" y="3" width="8" height="8" rx="1" />
      <rect x="3" y="13" width="8" height="8" rx="1" />
      <rect x="13" y="13" width="8" height="8" rx="1" />
      <path d="m3 9 3-3 5 5M13 9l3-3 5 5" opacity=".45" />
    </>
  ),
  cta: (
    <>
      <rect x="3" y="6" width="18" height="12" rx="2" />
      <path d="M6 12h6" />
      <rect x="14" y="10" width="5" height="4" rx="2" />
    </>
  ),
  footer: (
    <>
      <path d="M3 5h18M3 9h12" opacity=".45" />
      <rect x="3" y="14" width="18" height="6" rx="1" />
      <path d="M6 17h4M14 17h4" />
    </>
  ),
  blocks: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <path d="M17.5 14v7M14 17.5h7" />
    </>
  ),
  layers: (
    <>
      <path d="m12 3 9 5-9 5-9-5 9-5Z" />
      <path d="m3 13 9 5 9-5" />
    </>
  ),
  assets: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <circle cx="9" cy="10" r="2" />
      <path d="m21 16-5-5-9 9" />
    </>
  ),
  theme: (
    <>
      <circle cx="12" cy="12" r="9" />
      <circle cx="8.5" cy="10" r="1" />
      <circle cx="12" cy="7.5" r="1" />
      <circle cx="15.5" cy="10" r="1" />
      <path d="M12 21a2 2 0 0 1 0-4h1.5a2 2 0 0 0 0-4" />
    </>
  ),
  cms: (
    <>
      <ellipse cx="12" cy="5" rx="8" ry="3" />
      <path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5" />
      <path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3" />
    </>
  ),
  settings: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z" />
    </>
  ),
  upload: (
    <>
      <path d="M12 16V4M7 9l5-5 5 5" />
      <path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" />
    </>
  ),
  link: (
    <>
      <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" />
      <path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />
    </>
  ),
  trash: (
    <>
      <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" />
    </>
  ),
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </>
  ),
  moon: <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />,
  undo: <path d="M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3" />,
  redo: <path d="m15 14 5-5-5-5M20 9H10a6 6 0 0 0 0 12h3" />,
  alignstart: <path d="M4 6h16M4 12h10M4 18h13" />,
  aligncenter: <path d="M4 6h16M7 12h10M5.5 18h13" />,
  alignend: <path d="M4 6h16M10 12h10M7 18h13" />,
  plus: <path d="M12 5v14M5 12h14" />,
  history: (
    <>
      <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
      <path d="M3 3v5h5M12 7v5l3 2" />
    </>
  ),
  download: (
    <>
      <path d="M12 4v11M7 10l5 5 5-5" />
      <path d="M5 20h14" />
    </>
  ),
  component: (
    <>
      <path d="M12 3 7.5 7.5 12 12l4.5-4.5z" />
      <path d="M12 12 7.5 16.5 12 21l4.5-4.5z" />
      <path d="M7.5 7.5 3 12l4.5 4.5M16.5 7.5 21 12l-4.5 4.5" />
    </>
  ),
  bookmark: <path d="M6 3h12v18l-6-4-6 4z" />,
  comment: <path d="M4 5h16v11H9l-5 4z" />,
  share: (
    <>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 20a6.5 6.5 0 0 1 13 0M17 8v6M14 11h6" />
    </>
  ),
  back: <path d="M15 5l-7 7 7 7" />,
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </>
  ),
  check: <path d="m5 12 5 5 9-10" />,
  x: <path d="M6 6l12 12M18 6 6 18" />,
  grip: (
    <>
      <circle cx="9" cy="6" r="1" />
      <circle cx="15" cy="6" r="1" />
      <circle cx="9" cy="12" r="1" />
      <circle cx="15" cy="12" r="1" />
      <circle cx="9" cy="18" r="1" />
      <circle cx="15" cy="18" r="1" />
    </>
  ),
  plus2: <path d="M12 4v16M4 12h16" />,
  desktop: <path d="M3 5h18v11H3zM8 20h8M12 16v4" />,
  tablet: <path d="M5 3h14v18H5zM11 17.5h2" />,
  mobile: <path d="M7 3h10v18H7zM11 17.5h2" />,
  motion: <path d="M4 17c4 0 4-10 8-10s4 10 8 10M4 17h.01M20 17h.01M12 7h.01" />,
  play: <path d="M7 4.5v15l12-7.5z" fill="currentColor" />,
  pause: <path d="M8 5v14M16 5v14" strokeWidth={3} />,
  start: <path d="M6 5v14M19 5.5v13L9 12z" />,
  loop: <path d="m17 2 4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 0 1-3 3H3" />,
  home: <path d="M4 11 12 4l8 7M6 9.5V20h12V9.5M10 20v-6h4v6" />,
  edit: <path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4" />,
  copy: (
    <>
      <rect x="8" y="8" width="12" height="12" rx="2" />
      <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" />
    </>
  ),
  refresh: <path d="M20 11a8 8 0 1 0-2 6M20 5v6h-6" />,
  up: <path d="M12 19V5M6 11l6-6 6 6" />,
  table: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M3 9.5h18M3 14.7h18M10 9.5V20" />
    </>
  ),
  form: (
    <>
      <rect x="4" y="4" width="16" height="4.5" rx="1" />
      <rect x="4" y="11" width="16" height="4.5" rx="1" />
      <path d="M4 19.5h7" />
    </>
  ),
  tabs: (
    <>
      <path d="M3 9h18v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z" />
      <path d="M3 9V5a1 1 0 0 1 1-1h5l1 5M10 9l-1-5M14 9l-1-5h4l1 5" />
    </>
  ),
  accordion: (
    <>
      <rect x="3" y="4" width="18" height="5" rx="1" />
      <rect x="3" y="11" width="18" height="9" rx="1" />
      <path d="M16 6l1.5 1.5L19 6" />
    </>
  ),
  carousel: (
    <>
      <rect x="6" y="5" width="12" height="12" rx="1.5" />
      <path d="M3 8v6M21 8v6M10 20h.01M12 20h.01M14 20h.01" />
    </>
  ),
  marquee: (
    <>
      <path d="M3 5h18M3 19h18" />
      <rect x="4" y="9.5" width="5" height="5" rx="1" />
      <path d="M12 12h8M17.5 9.5 20 12l-2.5 2.5" />
    </>
  ),
  story: (
    <>
      <rect x="3" y="4" width="13" height="16" rx="1.5" />
      <path d="M6 9h7M6 12h4M20 6v12M18 16l2 2 2-2" />
    </>
  ),
  compare: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="1.5" />
      <path d="M12 3v18M8.5 10 6.5 12l2 2M15.5 10l2 2-2 2" />
    </>
  ),
  popup: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="2" opacity=".45" />
      <rect x="6.5" y="7" width="11" height="9" rx="1.5" />
      <path d="M14.5 9.5l1 1M15.5 9.5l-1 1" />
    </>
  ),
  chart: <path d="M4 20h16M7 20v-6M12 20V8M17 20v-9" />,
  embed: <path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14" />,
  photoGallery: (
    <>
      <rect x="3" y="3" width="8" height="8" rx="1.5" />
      <rect x="13" y="3" width="8" height="8" rx="1.5" />
      <rect x="3" y="13" width="8" height="8" rx="1.5" />
      <path d="M17 13.5v7M13.5 17h7" />
    </>
  ),
  openingHours: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3.5 2" />
    </>
  ),
  mapEmbed: (
    <>
      <path d="M12 21s-7-6.2-7-11.2a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z" />
      <circle cx="12" cy="10" r="2.5" />
    </>
  ),
  mobileMenu: (
    <>
      <rect x="5" y="2.5" width="14" height="19" rx="2.5" />
      <path d="M9 8h6M9 12h6M9 16h6" />
    </>
  ),
  announcement: (
    <>
      <path d="M4 10v4a1 1 0 0 0 1 1h3l8 4V5L8 9H5a1 1 0 0 0-1 1ZM19 9.5a4 4 0 0 1 0 5" />
      <path d="M8 15l1 5" />
    </>
  ),
  dropdown: (
    <>
      <rect x="3" y="4" width="18" height="6" rx="2" />
      <path d="m14.5 6.2 1.8 1.8 1.8-1.8M5 14h11M5 19h8" />
    </>
  ),
  countdown: (
    <>
      <circle cx="12" cy="13.5" r="7.5" />
      <path d="M12 9.5v4l2.5 2M9.5 2.5h5M12 2.5V6" />
    </>
  ),
  siteSearch: (
    <>
      <rect x="2.5" y="6.5" width="19" height="11" rx="3" />
      <circle cx="8" cy="11.5" r="2.3" />
      <path d="m9.7 13.2 1.6 1.6M14 12h4" />
    </>
  ),
  lookSwitch: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 3.500a8.5 8.5 0 0 1 0 17zM12 7v10" />
    </>
  ),
  contactForm: (
    <>
      <rect x="3" y="3.5" width="18" height="17" rx="2.5" />
      <path d="M7 8h10M7 12h10M13 16.5h4" />
    </>
  ),
  booking: (
    <>
      <rect x="4" y="5" width="16" height="15.5" rx="2.5" />
      <path d="M4 10h16M8.5 2.5v4M15.5 2.5v4M9 15l2.2 2.2 4-4" />
    </>
  ),
  contactButton: (
    <>
      <path d="M4 20l1.3-3.900A8.5 8.5 0 1 1 8.3 19z" />
      <path d="M8.5 12h.01M12 12h.01M15.5 12h.01" />
    </>
  ),
  socialLinks: (
    <>
      <circle cx="6" cy="12" r="2.8" />
      <circle cx="17.5" cy="5.5" r="2.8" />
      <circle cx="17.5" cy="18.5" r="2.8" />
      <path d="m8.5 10.7 6.5-3.800M8.5 13.300l6.5 3.8" />
    </>
  ),
  article: (
    <>
      <path d="M5 4h14v16H5z" />
      <path d="M8.5 8h7M8.5 12h7M8.5 16h4" />
    </>
  ),
  postInfo: (
    <>
      <rect x="4" y="5.500" width="16" height="14.500" rx="2" />
      <path d="M4 10h16M8.500 3v4M15.500 3v4" />
    </>
  ),
  page: (
    <>
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z" />
      <path d="M14 3v5h5" />
    </>
  ),
};

export function Icon({ name, size = 20, title }: { name: string; size?: number; title?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden={title ? undefined : true}
      role={title ? "img" : undefined}
      aria-label={title}
    >
      {PATHS[name] ?? PATHS.section}
    </svg>
  );
}
