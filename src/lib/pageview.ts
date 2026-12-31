import { inject, pageview } from "@vercel/analytics";
import { filterPageView } from "./analytics";

// The router supplies only public paths, never search terms or fragments.
inject({ disableAutoTrack: true, beforeSend: filterPageView });

export function recordPage(path: string) {
  pageview({ path });
}
