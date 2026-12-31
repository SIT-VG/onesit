import { expect, it } from "vitest";
import { site } from "../src/data/site";
import { filterPageView } from "../src/lib/analytics";

const view = (url: string) => filterPageView({ type: "pageview", url });

it.each(["/", "/services", "/find-your-tribe/vanguard", "/events"])(
  "only keeps the public path for %s",
  path => {
    const url = site.url + path;
    expect(view(url + "?q=synthetic#example")).toEqual({ type: "pageview", url });
  },
);

it.each([
  "/feedback", "/feedback/#moderate=example", "/feedback?search=sample",
  "/tools/newsletter/", "/moderation", "/404", "/find-your-tribe/unknown",
  "https://preview.example.org/services",
])("excludes %s", url => {
  expect(view(url)).toBeNull();
});

it("drops custom events even on public pages", () => {
  expect(filterPageView({ type: "event", url: site.url })).toBeNull();
});
