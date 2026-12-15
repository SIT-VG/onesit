import { useEffect } from "preact/hooks";

// The page can finish loading after the browser attempts its fragment jump.
export function useServiceSection(page: string) {
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (!id) return;
    const section = document.getElementById(id);
    if (!section?.closest(page)) return;
    section.focus({ preventScroll: true });
    const bounds = (section.closest("article") ?? section).getBoundingClientRect();
    if (bounds.top < 0 || bounds.bottom > window.innerHeight - 72)
      section.scrollIntoView({ block: "start" });
  }, [page]);
}
