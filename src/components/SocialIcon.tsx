export type SocialIconName =
  | "instagram"
  | "telegram"
  | "linktree"
  | "form"
  | "website"
  | "linkedin"
  | "tiktok"
  | "youtube";

export function SocialIcon({ name }: { name: SocialIconName }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.8"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      {name === "instagram" && (
        <>
          <rect x="2.5" y="2.5" width="19" height="19" rx="5.8" />
          <circle cx="12" cy="12" r="4.4" />
          <circle cx="17.8" cy="6.5" r="1.25" fill="currentColor" stroke="none" />
        </>
      )}
      {name === "telegram" && (
        <path
          fill="currentColor"
          stroke="none"
          d="M3 11 20 4q2-.8 1.6 1.4l-2.7 14q-.4 1.8-2 .8l-5.6-4.1q-1.2-.9 0-2l6-5.8q.6-.8-.4-.3l-8.3 5.3q-.9.6-2 .3L3 12.5q-2-.6 0-1.5Z"
        />
      )}
      {name === "linktree" && (
        <path
          stroke-linecap="butt"
          stroke-width="3"
          d="M12 1v9m0 6v7M2 9.5h20M5.5 3l13 13m0-13-13 13"
        />
      )}
      {name === "linkedin" && (
        <>
          <rect x="2" y="2" width="20" height="20" rx="3" />
          <circle cx="7" cy="7" r="1.25" fill="currentColor" stroke="none" />
          <path d="M7 11v6m4-6v6m0-3a3 3 0 0 1 6 0v3" stroke-width="2.4" />
        </>
      )}
      {name === "website" && (
        <>
          <circle cx="12" cy="12" r="9.5" />
          <ellipse cx="12" cy="12" rx="4" ry="9.5" />
          <path d="M2.5 12h19" />
        </>
      )}
      {name === "form" && (
        <>
          <rect x="4" y="4" width="16" height="18" rx="2" />
          <rect x="8" y="2" width="8" height="4" rx="1" fill="white" />
          <path d="M8 11h8m-8 5h5" />
        </>
      )}
      {name === "youtube" && (
        <>
          <rect x="2" y="5" width="20" height="14" rx="4" />
          <path d="M10 9v6l5-3z" fill="currentColor" stroke="none" />
        </>
      )}
      {name === "tiktok" && (
        <path fill="currentColor" stroke="none"
          d="M13 2h3.5A5.5 5.5 0 0 0 22 7.5V11a9 9 0 0 1-5.5-1.9v6.4a6.5 6.5 0 1 1-5.6-6.44v3.58a3 3 0 1 0 2.1 2.86z"
        />
      )}
    </svg>
  );
}
