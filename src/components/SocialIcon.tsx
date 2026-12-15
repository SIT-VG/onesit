export function SocialIcon({ name }: { name: "instagram" | "telegram" | "linktree" }) {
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
    </svg>
  );
}
