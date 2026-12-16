import { createContext, type TargetedMouseEvent } from "preact";
import { useContext, useState } from "preact/hooks";

type ReturnPoint = {
  query: string;
  category: string;
  expanded: string[];
  result: string;
  scroll: number;
};

// One return point per directory in this tab. No search terms in shared URLs
// or persistent preferences.
export type DirectoryHistory = Map<string, ReturnPoint>;
export const DirectoryContext = createContext<DirectoryHistory>(new Map());

export function useDirectory(path: string) {
  const history = useContext(DirectoryContext);
  const saved = history.get(path);
  const [query, setQuery] = useState(saved?.query ?? "");
  const [category, setCategory] = useState(saved?.category ?? "All");

  function remember(event: TargetedMouseEvent<HTMLDivElement>) {
    if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target instanceof Element
      ? event.target.closest<HTMLAnchorElement>("a[data-result]")
      : null;
    if (!link?.dataset.result || link.target) return;
    const expanded = Array.from(
      event.currentTarget.querySelectorAll("details[open] summary h3"),
      (heading) => heading.textContent ?? "",
    );
    history.set(path, { query, category, expanded, result: link.dataset.result, scroll: window.scrollY });
  }

  return { query, setQuery, category, setCategory, remember };
}

// Run after the router has mounted the destination and reset its scroll.
export function restoreDirectory(history: DirectoryHistory, path: string) {
  const saved = history.get(path);
  if (!saved) return false;
  history.delete(path);
  document.querySelectorAll<HTMLDetailsElement>("main details").forEach((group) => {
    if (saved.expanded.includes(group.querySelector("summary h3")?.textContent ?? "")) group.open = true;
  });
  const link = document.querySelector<HTMLElement>(`main a[data-result="${CSS.escape(saved.result)}"]`);
  if (!link) return false;
  window.scrollTo({ top: saved.scroll, behavior: "instant" });
  link.focus({ preventScroll: true });
  const rect = link.getBoundingClientRect();
  if (rect.bottom < 0 || rect.top > window.innerHeight - 84) {
    link.scrollIntoView({ block: "center" });
  }
  return true;
}
