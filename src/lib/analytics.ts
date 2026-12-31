import type { BeforeSendEvent } from "@vercel/analytics";
import { site, tribeRoutes } from "../data/site";

const pages = [
  "/", "/services", "/events", "/academic-calendar", "/transport",
  "/useful-links", "/support", "/more", "/about",
];

export function publicPage(path: string) {
  return pages.includes(path) || tribeRoutes.includes(path);
}

export function filterPageView(event: BeforeSendEvent) {
  if (event.type !== "pageview") return null;
  const url = new URL(event.url, site.url);
  const path = url.pathname.replace(/\/$/, "") || "/";
  if (url.origin !== site.url || !publicPage(path)) return null;
  return { type: event.type, url: site.url + path };
}
