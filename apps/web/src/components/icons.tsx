import type { ReactNode } from "react";

export type IconName =
  | "home"
  | "search"
  | "grid"
  | "message"
  | "user"
  | "bell"
  | "mapPin"
  | "chevronRight"
  | "chevronDown"
  | "arrowLeft"
  | "arrowRight"
  | "filter"
  | "share"
  | "heart"
  | "check"
  | "plus"
  | "minus"
  | "leaf"
  | "recycle"
  | "truck"
  | "package"
  | "bag"
  | "users"
  | "star"
  | "clock"
  | "shield"
  | "send"
  | "camera"
  | "card"
  | "settings"
  | "help"
  | "logout"
  | "chart"
  | "file"
  | "calendar"
  | "close"
  | "wallet"
  | "building"
  | "droplet"
  | "bottle"
  | "bolt"
  | "play";

function Svg({
  children,
  className,
  strokeWidth,
}: {
  children: ReactNode;
  className: string;
  strokeWidth: number;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {children}
    </svg>
  );
}

export function Icon({
  name,
  className = "h-5 w-5",
  strokeWidth = 1.8,
}: {
  name: IconName;
  className?: string;
  strokeWidth?: number;
}) {
  const p = { className, strokeWidth };

  switch (name) {
    case "home":
      return (
        <Svg {...p}>
          <path d="m3 10.5 9-7.5 9 7.5" />
          <path d="M5 9.5V21h14V9.5" />
          <path d="M9 21v-6h6v6" />
        </Svg>
      );
    case "search":
      return (
        <Svg {...p}>
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-4-4" />
        </Svg>
      );
    case "grid":
      return (
        <Svg {...p}>
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
        </Svg>
      );
    case "message":
      return (
        <Svg {...p}>
          <path d="M21 12a8 8 0 0 1-8 8H5l-2 2v-7a8 8 0 0 1 8-8h2a8 8 0 0 1 8 5Z" />
          <path d="M8 11h8M8 15h5" />
        </Svg>
      );
    case "user":
      return (
        <Svg {...p}>
          <circle cx="12" cy="8" r="4" />
          <path d="M4 21a8 8 0 0 1 16 0" />
        </Svg>
      );
    case "bell":
      return (
        <Svg {...p}>
          <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
          <path d="M10 21h4" />
        </Svg>
      );
    case "mapPin":
      return (
        <Svg {...p}>
          <path d="M20 10c0 6-8 11-8 11S4 16 4 10a8 8 0 1 1 16 0Z" />
          <circle cx="12" cy="10" r="2.5" />
        </Svg>
      );
    case "chevronRight":
      return (
        <Svg {...p}>
          <path d="m9 18 6-6-6-6" />
        </Svg>
      );
    case "chevronDown":
      return (
        <Svg {...p}>
          <path d="m6 9 6 6 6-6" />
        </Svg>
      );
    case "arrowLeft":
      return (
        <Svg {...p}>
          <path d="M19 12H5" />
          <path d="m12 19-7-7 7-7" />
        </Svg>
      );
    case "arrowRight":
      return (
        <Svg {...p}>
          <path d="M5 12h14" />
          <path d="m12 5 7 7-7 7" />
        </Svg>
      );
    case "filter":
      return (
        <Svg {...p}>
          <path d="M4 6h16M7 12h10M10 18h4" />
        </Svg>
      );
    case "share":
      return (
        <Svg {...p}>
          <circle cx="18" cy="5" r="2.5" />
          <circle cx="6" cy="12" r="2.5" />
          <circle cx="18" cy="19" r="2.5" />
          <path d="m8.2 10.8 7.6-4.1M8.2 13.2l7.6 4.1" />
        </Svg>
      );
    case "heart":
      return (
        <Svg {...p}>
          <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
        </Svg>
      );
    case "check":
      return (
        <Svg {...p}>
          <path d="m5 12 4 4L19 6" />
        </Svg>
      );
    case "plus":
      return (
        <Svg {...p}>
          <path d="M12 5v14M5 12h14" />
        </Svg>
      );
    case "minus":
      return (
        <Svg {...p}>
          <path d="M5 12h14" />
        </Svg>
      );
    case "leaf":
      return (
        <Svg {...p}>
          <path d="M20 4C10 4 4 8 4 15c0 3 2 5 5 5 7 0 11-6 11-16Z" />
          <path d="M4 20c2-6 6-10 12-12" />
        </Svg>
      );
    case "recycle":
      return (
        <Svg {...p}>
          <path d="M7 19H4.8a1.8 1.8 0 0 1-1.5-2.7l2.8-4.6" />
          <path d="M11 19h8.2a1.8 1.8 0 0 0 1.5-2.7l-1.2-2" />
          <path d="m14 16-3 3 3 3" />
          <path d="m8.3 13.6-1.1-4.1-4.1 1.1" />
          <path d="m9.3 5.8 1.1-1.9A1.8 1.8 0 0 1 13.5 4l3.9 6.8" />
          <path d="m13.4 9.6 4.1 1.1 1.1-4.1" />
        </Svg>
      );
    case "truck":
      return (
        <Svg {...p}>
          <path d="M3 6h11v11H3z" />
          <path d="M14 10h4l3 3v4h-7z" />
          <circle cx="7" cy="18" r="2" />
          <circle cx="18" cy="18" r="2" />
        </Svg>
      );
    case "package":
      return (
        <Svg {...p}>
          <path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z" />
          <path d="m4 7.5 8 4.5 8-4.5M12 12v9" />
        </Svg>
      );
    case "bag":
      return (
        <Svg {...p}>
          <path d="M5 8h14l1 13H4L5 8Z" />
          <path d="M9 8V6a3 3 0 0 1 6 0v2" />
        </Svg>
      );
    case "users":
      return (
        <Svg {...p}>
          <circle cx="9" cy="8" r="3" />
          <path d="M3 20a6 6 0 0 1 12 0" />
          <circle cx="17" cy="9" r="2.5" />
          <path d="M15 20a5 5 0 0 1 6-4" />
        </Svg>
      );
    case "star":
      return (
        <Svg {...p}>
          <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9L12 3Z" />
        </Svg>
      );
    case "clock":
      return (
        <Svg {...p}>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 2" />
        </Svg>
      );
    case "shield":
      return (
        <Svg {...p}>
          <path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6l-8-3Z" />
          <path d="m8.5 12 2.5 2.5 4.5-5" />
        </Svg>
      );
    case "send":
      return (
        <Svg {...p}>
          <path d="m22 2-7 20-4-9-9-4 20-7Z" />
          <path d="M22 2 11 13" />
        </Svg>
      );
    case "camera":
      return (
        <Svg {...p}>
          <path d="M4 7h4l2-2h4l2 2h4v12H4V7Z" />
          <circle cx="12" cy="13" r="3.5" />
        </Svg>
      );
    case "card":
      return (
        <Svg {...p}>
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="M3 10h18M7 15h4" />
        </Svg>
      );
    case "settings":
      return (
        <Svg {...p}>
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" />
        </Svg>
      );
    case "help":
      return (
        <Svg {...p}>
          <circle cx="12" cy="12" r="9" />
          <path d="M9.5 9a2.5 2.5 0 1 1 4 2c-1 .8-1.5 1.2-1.5 2.5M12 17h.01" />
        </Svg>
      );
    case "logout":
      return (
        <Svg {...p}>
          <path d="M9 21H4V3h5M16 17l5-5-5-5M21 12H9" />
        </Svg>
      );
    case "chart":
      return (
        <Svg {...p}>
          <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
        </Svg>
      );
    case "file":
      return (
        <Svg {...p}>
          <path d="M6 3h8l4 4v14H6V3Z" />
          <path d="M14 3v4h4M9 12h6M9 16h6" />
        </Svg>
      );
    case "calendar":
      return (
        <Svg {...p}>
          <rect x="3" y="5" width="18" height="16" rx="2" />
          <path d="M3 10h18M8 3v4M16 3v4" />
        </Svg>
      );
    case "close":
      return (
        <Svg {...p}>
          <path d="m6 6 12 12M18 6 6 18" />
        </Svg>
      );
    case "wallet":
      return (
        <Svg {...p}>
          <path d="M4 6h14a2 2 0 0 1 2 2v10H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2Z" />
          <path d="M16 11h5v4h-5a2 2 0 0 1 0-4Z" />
        </Svg>
      );
    case "building":
      return (
        <Svg {...p}>
          <path d="M4 21V4h10v17M14 9h6v12M8 8h2M8 12h2M8 16h2M17 13h1M17 17h1" />
        </Svg>
      );
    case "droplet":
      return (
        <Svg {...p}>
          <path d="M12 3s6 6 6 11a6 6 0 0 1-12 0c0-5 6-11 6-11Z" />
        </Svg>
      );
    case "bottle":
      return (
        <Svg {...p}>
          <path d="M10 3h4v3l2 3v10a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2V9l2-3V3Z" />
          <path d="M8 12h8" />
        </Svg>
      );
    case "bolt":
      return (
        <Svg {...p}>
          <path d="M13 2 4 14h6l-1 8 9-12h-6l1-8Z" />
        </Svg>
      );
    case "play":
      return (
        <Svg {...p}>
          <path d="M8 5v14l11-7L8 5Z" fill="currentColor" stroke="none" />
        </Svg>
      );
  }
}
