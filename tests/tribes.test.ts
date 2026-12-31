import { existsSync, readdirSync } from "node:fs";
import { expect, it } from "vitest";
import { directory } from "../src/data/club-directory";
import { introductionCards, profiles, profileByHandle, searchClubs } from "../src/data/tribes";
import { tribeRoutes, pageMeta } from "../src/data/site";

it("finds every profile by each of its keywords in all its directory groups", () => {
  for (const club of profiles) {
    const keywords = club.keywords.map((word) => word.trim().toLowerCase());
    expect(keywords, club.slug).not.toContain("");
    expect(keywords.length, club.slug).toBeGreaterThan(0);
    expect(new Set(keywords).size, club.slug).toBe(keywords.length);
    for (const keyword of keywords) {
      const groups = searchClubs(keyword)
        .filter(({ entries }) => entries.some(({ handle }) => handle === club.handle))
        .map(({ type }) => type);
      expect(groups.join(" · "), `${club.slug} via ${keyword}`).toBe(club.type);
    }
  }
});

it("keeps programme abbreviations distinct from unrelated partial matches", () => {
  const names = (query: string) =>
    searchClubs(query).flatMap((group) => group.entries.map((entry) => entry.name));
  expect(names("ai")).toEqual(["Applied Artificial Intelligence SMC"]);
  expect(names("OT")).toEqual(["Occupational Therapy SMC"]);
  expect(names("CS")).toEqual(["Computing Science SMC"]);
  expect(names("GG")).toEqual(["Gamers' Guild"]);
  expect(names("IT")).toHaveLength(5);
  expect(names("art")).not.toContain("Darts");
  expect(names("art")).not.toContain("Karate");
  expect(names("!!!")).toEqual([]);
  expect(names("TUM")).toEqual(["Electronics and Data Engineering SMC", "Chemical Engineering SMC"]);
  expect(names("e-sports")).toEqual(["Gamers' Guild"]);
  expect(names("Gamers Guild")).toEqual(["Gamers' Guild"]);
  expect(names("cajon")).toEqual(["BRIO"]);
  expect(names("photo & media")).toEqual(["Photo and Media"]);
  expect(names("@sit.gg")).toEqual(["Gamers' Guild"]);
});

it("keeps exact directory types separate from clubs that mention them", () => {
  for (const group of directory) {
    expect(searchClubs(group.type.toLowerCase())).toEqual([group]);
  }
});

it("finds interests in keywords, descriptions and Vanguard roles", () => {
  const handles = (query: string) =>
    searchClubs(query).flatMap((group) => group.entries.map((entry) => entry.handle));
  expect(handles("  GaMiNg ")).toEqual(["sit.gg", "dp.smc"]);
  expect(handles("photography")).toEqual(["sit.pamc"]);
  expect(handles("photo   walks")).toEqual(["sit.pamc"]);
  expect(handles("first-aid")).toEqual(["sitredcross", "sit.cdlionhearters"]);
  expect(handles("student voice")).toEqual(["sit.vanguard"]);
  expect(handles("coding")).toContain("sitech.developersclub");
  expect(handles("DJ")).toContain("sit.audiowerks");
  expect(handles("@gaming")).toEqual([]);
  expect(handles("art")).not.toContain("sitfoodieconnect");
  expect(searchClubs("  ")).toBe(directory);
});

it("matches each profile to its directory entry, page title and local pictures", () => {
  const base = "/find-your-tribe";
  expect([...tribeRoutes].sort()).toEqual(
    [base, ...profiles.map((p) => base + "/" + p.slug)].sort(),
  );
  const entries = directory.flatMap((group) => group.entries);
  expect(profiles).toHaveLength(150);
  expect(profileByHandle.size).toBe(profiles.length);
  expect(new Set(profiles.map((p) => p.slug)).size).toBe(profiles.length);
  expect(new Set(entries.map((entry) => entry.handle))).toEqual(new Set(profileByHandle.keys()));
  const images = new Set<string>();
  for (const profile of profiles) {
    const groups = directory.filter((g) => g.entries.some((entry) => entry.handle === profile.handle));
    expect(profile.type).toBe(groups.map((g) => g.type).join(" · "));
    expect(profile.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
    expect(pageMeta[base + "/" + profile.slug].title).toBe(profile.name);
    const photos =
      "programme" in profile
        ? [
            profile.room.image,
            ...profile.pillars.map(({ postId }) => `posts/${postId}-2`),
            ...profile.events.flatMap(({ image }) => [image, image + "-small"]),
          ]
        : [
            ...(profile.activity?.image ? [profile.activity.image] : []),
            ...(profile.introductions || []).flatMap((source) => [
              ...(source.tile ? [source.image] : []),
              ...introductionCards(source).map((card) => card.image),
            ]),
          ];
    const files = photos.map((photo) => photo + ".webp");
    if (!profile.initials) files.push(profile.slug + ".jpg");
    for (const file of files) {
      expect(existsSync("public/tribes/" + file), file).toBe(true);
      images.add(file);
    }
  }
  const used = [...images].filter((file) => file.startsWith("posts/")).sort();
  expect(used).toEqual(readdirSync("public/tribes/posts").map((name) => "posts/" + name).sort());
});

it("matches the six 2026 Vanguard posts to 27 members without creating an EXCO", () => {
  const vanguard = profileByHandle.get("sit.vanguard");
  if (!vanguard || !("pillars" in vanguard)) throw new Error("Missing Vanguard pillars");
  expect(vanguard).not.toHaveProperty("introductions");
  expect(vanguard.pillars.map(({ name, members }) => [name, members.length])).toEqual([
    ["Campus Connection", 4], ["Arts", 4], ["Sports", 5],
    ["Leadership Development", 2], ["Student Organisations", 9], ["Wellness", 3],
  ]);
  expect(new Set(vanguard.pillars.map(p => p.postId)).size).toBe(6);
  const members = vanguard.pillars.flatMap(p => p.members);
  expect(new Set(members.map(m => m.name)).size).toBe(27);
  expect(members.filter(m => m.role)).toHaveLength(7);
});

it("keeps SUniG results with the competing squads and groups each competition once", () => {
  const sunig: string[] = [];
  for (const profile of profiles) {
    if (!("achievements" in profile) || !profile.achievements) continue;
    const events = profile.achievements.map(({ competition }) => competition);
    expect(new Set(events).size, profile.slug).toBe(events.length);
    for (const { competition, result } of profile.achievements) {
      expect(competition).toMatch(/\b20\d{2}$/);
      expect(result.trim()).not.toBe("");
      if (competition === "SUniG 2026") sunig.push(profile.slug);
    }
  }
  expect(sunig.sort()).toEqual([
    "bowling", "floorball", "handball", "netball", "tchoukball",
    "touch-rugby", "track-and-field", "ultimate-frisbee", "varsity-swimming",
  ]);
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
    if ("description" in profile) {
      expect(profile.description.length).toBeGreaterThan(40);
      if (profile.activity) {
        expect(Date.parse(profile.activity.date)).not.toBeNaN();
        if (profile.activity.image) expect(profile.activity.height).toBeGreaterThan(0);
        urls.push(profile.activity.url);
      }
      for (const card of profile.introductions || []) {
        expect(card.people.length || card.label).toBeTruthy();
        expect(card.height).toBeGreaterThan(0);
        expect(card.post).toMatch(/^https:\/\/www\.instagram\.com\//);
        urls.push(card.post);
      }
      if (profile.quoteUrl) urls.push(profile.quoteUrl);
    }
    for (const url of urls) expect(new URL(url).protocol).toBe("https:");
  }
});

it("links each portrait to its slide and preserves each project's nine cover positions", () => {
  for (const profile of profiles) {
    if (!("introductions" in profile) || !profile.introductions) continue;
    const cards = profile.introductions;
    const roles = cards.flatMap(({ people }) =>
      people.map(({ name, role }) => [name.trim(), role.trim()].join("|")),
    );
    expect(new Set(roles).size, profile.name).toBe(roles.length);
    for (const source of cards) {
      const slides = introductionCards(source);
      expect(slides.flatMap((card) => card.people)).toEqual(source.people);
      expect(new Set(slides.map((card) => card.image)).size).toBe(slides.length);
      for (const card of slides) {
        const index = card.people[0]?.slide;
        if (!index) continue;
        expect(index).toBeGreaterThan(1);
        expect(card.image).toBe(source.image + "-" + index);
        expect(new URL(card.post).searchParams.get("img_index")).toBe(String(index));
        for (const person of card.people) {
          expect(person.slide).toBe(index);
          expect(card.height).toBe(person.slideHeight ?? source.height);
        }
      }
    }
    if (cards.some(({ tile }) => tile)) {
      expect(cards.map(({ tile }) => tile).sort()).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
      expect(cards.every(({ label }) => label)).toBe(true);
      expect(new Set(cards.map(({ post }) => post)).size).toBe(9);
    }
  }
});

it("matches reordered slides by name and keeps shared pictures together", () => {
  const handball = roster("sithandball");
  expect(handball.find((member) => member.name === "Su Pyae")?.slide).toBe(4);
  expect(handball.find((member) => member.name === "Yu Ting")?.slide).toBe(3);
  const club = profileByHandle.get("sit.projectinclusgive");
  if (!club || !("introductions" in club)) throw new Error("Missing Project Inclusgive");
  const cards = club.introductions?.flatMap(introductionCards);
  expect(cards).toHaveLength(6);
  expect(cards?.find((card) => card.post.endsWith("?img_index=4"))?.people.map((p) => p.name))
    .toEqual(["Ilora", "Avril"]);
});

function roster(handle: string) {
  const club = profileByHandle.get(handle);
  if (!club || !("introductions" in club)) throw new Error(handle);
  return club.introductions?.flatMap(({ people }) => people) ?? [];
}

it("includes the AY25/26 club officers, varsity captains and year representatives", () => {
  expect(roster("sitgolfclub")).toHaveLength(7);
  expect(roster("sitgolfclub").filter(({ role }) => role === "Captain").map(({ name }) => name))
    .toEqual(["Sharon", "Edison"]);
  expect(roster("sit.kickboxing").map(({ name, course }) => [name, course])).toEqual([
    ["Ewen Keck", "Information Security"],
    ["Isabelle Danker", "Speech Therapy"],
    ["Evince Chua", "Occupational Therapy"],
    ["Caleb Josh Delaure", "Physiotherapy"],
  ]);
  expect(roster("sittaekwondo").find(({ role }) => role === "President")?.name).toBe("Arthur Tan");
  expect(roster("sit_karate").map(({ name }) => name)).toEqual(expect.arrayContaining(["Ewen", "Alexandra"]));
  expect(roster("sit.computerengineeringsmc")).toHaveLength(10);
  expect(roster("sitictsmc")).toHaveLength(13);
});

it("shows one February portrait per HTM member and keeps both of Michelle’s roles together", () => {
  const club = profileByHandle.get("sithtmsmc");
  if (!club || !("introductions" in club)) throw new Error("Missing HTM committee");
  const cards = club.introductions ?? [];
  expect(cards).toHaveLength(9);
  expect(new Set(cards.map(({ image }) => image)).size).toBe(9);
  expect(new Set(roster("sithtmsmc").map(({ name }) => name)).size).toBe(9);
  for (const { image, post, people } of cards) {
    const slide = new URL(post).searchParams.get("img_index");
    expect(Number(slide)).toBeGreaterThan(1);
    expect(image).toBe(`posts/${new URL(post).pathname.split("/")[3]}-${slide}`);
    expect(people).toHaveLength(1);
    expect(people[0].role).not.toBe("EXCO Member");
  }
  expect(roster("sithtmsmc").filter(({ name }) => name === "Michelle Tan").map(({ role }) => role))
    .toEqual(["Vice-President (Academic) and Year 1 Representative"]);
});

it("keeps the AY25/26 project teams and joint roles in the directory", () => {
  const presidents = roster("sit.fye").filter(({ role }) => role === "President");
  expect(presidents).toHaveLength(3);
  const festival = roster("artsfest.sit");
  expect(festival).toHaveLength(16);
  expect(festival.filter(({ role }) => role === "Head Producer").map(({ name }) => name)).toEqual([
    "Myka",
    "Lucas",
  ]);
  expect(festival.filter(({ role }) => role === "Publicity & Marketing Assistant")).toHaveLength(4);
  expect(roster("sit_icg").filter(({ role }) => role === "Vice-Chairperson")).toHaveLength(2);
  expect(roster("sit.yearbook")).toHaveLength(19);
  expect(roster("sit.projectinclusgive")).toHaveLength(9);
  expect(roster("sitmagicalhearts")).toHaveLength(6);
  expect(roster("sit.tracknfield").map(({ name }) => name).sort()).toEqual(["Daryl", "Kaylene"]);
});
