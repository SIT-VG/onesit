import { expect, it } from "vitest";
import { weeklyPicks } from "../src/data/featured-weeks";
import { profiles } from "../src/data/tribes";
import { addDays, isDate } from "../src/lib/dates";
import { featuredClubs, featuredMonday } from "../src/lib/featured-clubs";

const monday = "2026-12-14";
const sportsOrArts = /Varsity Teams|Sports Clubs|Performing Arts/;

it("uses Singapore Monday midnight, including across the new year", () => {
  expect(featuredMonday(new Date("2026-12-20T15:59:59.999Z"))).toBe(monday);
  expect(featuredMonday(new Date("2026-12-20T16:00:00Z"))).toBe("2026-12-21");
  expect(featuredMonday(new Date("2027-01-01T00:00:00+08:00"))).toBe("2026-12-28");
  expect(featuredMonday(new Date("2027-01-03T16:00:00Z"))).toBe("2027-01-04");
});

it("keeps Vanguard first and gives every distinct profile one turn per rotation", () => {
  const sports = profiles.filter((club) => sportsOrArts.test(club.type));
  const others = profiles.filter((club) => club.slug !== "vanguard" && !sports.includes(club));
  for (const [slot, pool] of [[1, sports], [2, others]] as const) {
    const seen = new Set<string>();
    for (let i = 0; i < pool.length; i++) {
      const cards = featuredClubs(addDays(monday, i * 7), {});
      expect(cards[0].slug).toBe("vanguard");
      expect(new Set(cards).size).toBe(3);
      seen.add(cards[slot].slug);
    }
    expect(seen).toEqual(new Set(pool.map((club) => club.slug)));
    expect(featuredClubs(addDays(monday, pool.length * 7), {})[slot])
      .toBe(featuredClubs(monday, {})[slot]);
    expect(featuredClubs(addDays(monday, -7), {})[slot])
      .toBe(featuredClubs(addDays(monday, (pool.length - 1) * 7), {})[slot]);
  }
});

it("moves manual picks to the back without skipping the displaced clubs", () => {
  const next = addDays(monday, 7);
  const original = featuredClubs(next, {});
  const later = featuredClubs(addDays(monday, 28), {});
  const picks = { [next]: { sportsOrArts: later[1].slug, other: later[2].slug } };
  expect(featuredClubs(monday, picks)).toEqual(featuredClubs(monday, {}));
  expect(featuredClubs(next, picks)).toEqual(later);
  expect(featuredClubs(addDays(next, 7), picks)).toEqual(original);
  expect(featuredClubs(addDays(monday, 28), picks)).toEqual(featuredClubs(addDays(monday, 21), {}));
  expect(featuredClubs(addDays(monday, 35), picks)).toEqual(featuredClubs(addDays(monday, 35), {}));
  expect(featuredClubs(next, { [next]: { other: later[2].slug } })[1]).toBe(original[1]);
  expect(featuredClubs(next, { [next]: { sportsOrArts: "vanguard", other: "missing" } }))
    .toEqual(original);
});

it("accepts only Monday picks that belong to the requested slot", () => {
  for (const [date, picks] of Object.entries(weeklyPicks)) {
    expect(isDate(date), date).toBe(true);
    expect(new Date(date).getUTCDay(), date).toBe(1);
    const [, sports, other] = featuredClubs(date);
    if (picks.sportsOrArts !== undefined) expect(sports.slug, date).toBe(picks.sportsOrArts);
    if (picks.other !== undefined) expect(other.slug, date).toBe(picks.other);
  }
});
