import { existsSync } from "node:fs";
import { expect, it } from "vitest";
import { directory } from "../src/data/club-directory";
import { profiles } from "../src/data/tribes";
import { tribeRoutes, pageMeta } from "../src/data/site";

it("matches each profile to its directory entry, page title and local pictures", () => {
  const base = "/find-your-tribe";
  expect([...tribeRoutes].sort()).toEqual(
    [base, ...profiles.map((p) => base + "/" + p.slug)].sort(),
  );
  const images = new Set<string>();
  for (const profile of profiles) {
    const group = directory.find((g) => g.type === profile.type);
    expect(group?.entries.some((entry) => entry.handle === profile.handle)).toBe(true);
    expect(pageMeta[base + "/" + profile.slug].title).toBe(profile.name);
    const photos =
      profile.slug === "vanguard"
        ? [
            profile.room.image,
            ...profile.events.flatMap(({ image }) => [image, image + "-small"]),
          ]
        : [profile.activity.image, ...profile.members.map((member) => member.image)];
    const files = [profile.slug + ".jpg", ...photos.map((photo) => photo + ".webp")];
    for (const file of files) {
      expect(existsSync("public/tribes/" + file), file).toBe(true);
      expect(images.has(file), file).toBe(false);
      images.add(file);
    }
  }
});

it("keeps unique Instagram handles within each type and secure source links", () => {
  for (const { entries } of directory) {
    expect(new Set(entries.map((entry) => entry.handle.toLowerCase())).size).toBe(
      entries.length,
    );
    for (const entry of entries) expect(entry.handle).toMatch(/^[a-z0-9._]+$/i);
  }
  for (const profile of profiles) {
    const urls = profile.links.map((link) => link.url);
    if (profile.slug !== "vanguard") {
      urls.push(profile.activity.url, ...profile.members.map((member) => member.post));
      if (profile.quoteUrl) urls.push(profile.quoteUrl);
    }
    for (const url of urls) expect(new URL(url).protocol).toBe("https:");
  }
});
