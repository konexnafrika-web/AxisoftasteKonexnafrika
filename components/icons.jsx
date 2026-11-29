// Lightweight inline SVG icon set (no external fonts). 24x24, currentColor.

const P = {
  search: <><circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3" /></>,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 4-6 8-6s8 2 8 6" /></>,
  users: <><circle cx="9" cy="8" r="3.5" /><path d="M2 20c0-3.5 3-5 7-5s7 1.5 7 5" /><circle cx="17" cy="9" r="2.5" /><path d="M16 15c3 0 6 1.5 6 5" /></>,
  chat: <><path d="M4 5h16v11H9l-5 4V5z" /></>,
  comments: <><path d="M3 5h18v12H8l-5 4V5z" /><path d="M3 5h18v12H8l-5 4z" transform="translate(2 0)" opacity=".5" /></>,
  plus: <><path d="M12 5v14M5 12h14" /></>,
  comment: <><path d="M4 5h16v11H9l-5 4V5z" /></>,
  clock: <><circle cx="12" cy="12" r="8" /><path d="M12 8v4l3 2" /></>,
  eye: <><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></>,
  star: <path d="M12 3l2.6 5.6 6 .7-4.4 4.1 1.2 6L12 17.8 6.6 19.4l1.2-6L3.4 9.3l6-.7z" />,
  check: <path d="M4 12l5 5L20 6" />,
  chevronDown: <path d="M6 9l6 6 6-6" />,
  arrowUp: <path d="M12 19V5M6 11l6-6 6 6" />,
  phone: <path d="M5 4h4l2 5-3 2a12 12 0 0 0 5 5l2-3 5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" />,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></>,
  cart: <><circle cx="9" cy="20" r="1.5" /><circle cx="17" cy="20" r="1.5" /><path d="M3 4h2l2.5 12h11l2-8H6" /></>,
  heart: <path d="M12 20s-7-4.5-9.5-9C1 8 3 4.5 6.5 4.5 9 4.5 12 7 12 7s3-2.5 5.5-2.5C21 4.5 23 8 21.5 11 19 15.5 12 20 12 20z" />,
  share: <><circle cx="6" cy="12" r="2.5" /><circle cx="18" cy="6" r="2.5" /><circle cx="18" cy="18" r="2.5" /><path d="M8.2 10.8l7.6-3.6M8.2 13.2l7.6 3.6" /></>,
  handshake: <path d="M3 12l4-3 4 2 4-2 4 3M7 13l3 2 3-1 4 1" />,
  file: <><path d="M6 3h8l4 4v14H6z" /><path d="M14 3v4h4" /></>,
  suitcase: <><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" /></>,
  home: <path d="M4 11l8-7 8 7v9H4z" />,
  car: <><path d="M5 13l1.5-4.5A2 2 0 0 1 8.4 7h7.2a2 2 0 0 1 1.9 1.5L19 13v5h-2v-2H7v2H5z" /><circle cx="8" cy="15" r="1" /><circle cx="16" cy="15" r="1" /></>,
  graduation: <><path d="M2 9l10-5 10 5-10 5z" /><path d="M6 11v5c0 1.5 3 3 6 3s6-1.5 6-3v-5" /></>,
  utensils: <><path d="M8 3v8a2 2 0 0 1-4 0V3M6 11v10M17 3c-2 0-3 2-3 5s1 4 3 4v9" /></>,
  baby: <><circle cx="12" cy="7" r="3" /><path d="M5 21c0-4 3-7 7-7s7 3 7 7" /></>,
  laptop: <><rect x="4" y="5" width="16" height="11" rx="1" /><path d="M2 20h20" /></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 9h18M8 3v4M16 3v4" /></>,
  chart: <><path d="M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-7" /></>,
  grid: <><rect x="4" y="4" width="7" height="7" rx="1" /><rect x="13" y="4" width="7" height="7" rx="1" /><rect x="4" y="13" width="7" height="7" rx="1" /><rect x="13" y="13" width="7" height="7" rx="1" /></>,
  building: <><rect x="5" y="3" width="14" height="18" rx="1" /><path d="M9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2M10 21v-3h4v3" /></>,
  receipt: <><path d="M6 3h12v18l-2-1.5L14 21l-2-1.5L10 21l-2-1.5L6 21z" /><path d="M9 8h6M9 12h6" /></>,
  language: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" /></>,
  palette: <><path d="M12 3a9 9 0 1 0 0 18c1 0 2-1 2-2 0-1-1-1-1-2 0-1 1-2 2-2h2a4 4 0 0 0 4-4c0-4-4-6-9-6z" /><circle cx="7.5" cy="11" r="1" /><circle cx="12" cy="8" r="1" /><circle cx="16" cy="11" r="1" /></>,
  camera: <><rect x="3" y="7" width="18" height="13" rx="2" /><circle cx="12" cy="13" r="3.5" /><path d="M8 7l1.5-2h5L16 7" /></>,
  truck: <><rect x="2" y="7" width="13" height="10" rx="1" /><path d="M15 10h4l3 3v4h-7z" /><circle cx="6" cy="18" r="1.8" /><circle cx="18" cy="18" r="1.8" /></>,
  balance: <><path d="M12 4v16M6 20h12M4 8h16M4 8l-2 5h4zM20 8l-2 5h4zM12 4l-3 4M12 4l3 4" /></>,
  mapMarker: <><path d="M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11z" /><circle cx="12" cy="10" r="2.5" /></>,
  times: <path d="M6 6l12 12M18 6L6 18" />,
  tag: <><path d="M3 12l8-8h8v8l-8 8z" /><circle cx="14" cy="10" r="1.4" /></>,
  edit: <><path d="M4 20h4L19 9l-4-4L4 16z" /></>,
  trash: <><path d="M5 7h14M9 7V5h6v2M7 7l1 13h8l1-13" /></>,
  box: <><path d="M3 7l9-4 9 4-9 4z" /><path d="M3 7v10l9 4 9-4V7" /><path d="M12 11v10" /></>,
  shield: <path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z" />,
  bell: <><path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z" /><path d="M10 20a2 2 0 0 0 4 0" /></>,
  settings: <><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1" /></>,
  dashboard: <><rect x="3" y="3" width="8" height="8" rx="1" /><rect x="13" y="3" width="8" height="5" rx="1" /><rect x="13" y="11" width="8" height="10" rx="1" /><rect x="3" y="14" width="8" height="7" rx="1" /></>,
  store: <><path d="M4 9l1-5h14l1 5M4 9h16v11H4zM4 9a2 2 0 0 0 4 0 2 2 0 0 0 4 0 2 2 0 0 0 4 0 2 2 0 0 0 4 0" /><path d="M9 20v-6h6v6" /></>,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  logout: <><path d="M14 4h5v16h-5" /><path d="M10 8l-4 4 4 4M6 12h12" /></>,
  facebook: <path d="M14 8h2V5h-2c-2 0-3 1-3 3v2H9v3h2v6h3v-6h2.5l.5-3H14V8z" />,
  twitter: <path d="M4 4l7 9-7 7h2l6-6 5 6h4l-8-10 7-6h-2l-6 6-4-6z" />,
  linkedin: <><rect x="4" y="4" width="16" height="16" rx="2" /><path d="M7 10v7M7 7v.01M11 17v-4a2 2 0 0 1 4 0v4M11 10v7" /></>,
  pinterest: <><circle cx="12" cy="12" r="9" /><path d="M12 7a5 5 0 0 0-2 9.5M10 16l1.5-6" /></>,
  instagram: <><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17" cy="7" r="1" /></>,
  youtube: <><rect x="3" y="6" width="18" height="12" rx="3" /><path d="M10 9l5 3-5 3z" /></>,
  tiktok: <path d="M14 4v9a3 3 0 1 1-3-3c.3 0 .7 0 1 .2V8a5 5 0 1 0 5 5" />,
  whatsapp: <><path d="M4 20l1.5-4A8 8 0 1 1 9 18z" /><path d="M8 9c0 4 3 7 7 7 .5 0 1-.5 1-1a1 1 0 0 0-1-1l-1 1c-1-.5-2-1.5-2.5-2.5l1-1a1 1 0 0 0-1-1c-.5 0-1 .5-1 1z" /></>,
  filter: <path d="M4 5h16l-6 8v6l-4 2v-8z" />,
  gridView: <><rect x="4" y="4" width="7" height="7" /><rect x="13" y="4" width="7" height="7" /><rect x="4" y="13" width="7" height="7" /><rect x="13" y="13" width="7" height="7" /></>,
  listView: <><path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01" /></>,
};

export default function Icon({ name, className = "", stroke = true, fill = "none", size = 24 }) {
  const path = P[name] || P.grid;
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={name === "star" || !stroke ? (stroke ? "none" : "currentColor") : "none"}
      stroke={stroke ? "currentColor" : "none"}
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {path}
    </svg>
  );
}
