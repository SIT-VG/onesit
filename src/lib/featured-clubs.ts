import { directory } from "../data/club-directory";
import { weeklyPicks, type WeeklyPicks } from "../data/featured-weeks";
import { profiles, type Profile } from "../data/tribes";
import { addDays, dayNumber, singaporeDay } from "./dates";

export function featuredMonday(now: Date): string {
  const day = singaporeDay(now);
  const daysSinceMonday = (new Date(day).getUTCDay() + 6) % 7;
  return addDays(day, -daysSinceMonday);
}

const vanguard = profiles.find((club) => club.slug === "vanguard")!;
const sportsOrArts = new Set(
  directory
    .filter(({ type }) => ["Varsity Teams", "Sports Clubs", "Performing Arts"].includes(type))
    .flatMap(({ entries }) => entries.map(({ handle }) => handle)),
);

// A stable shuffle mixes the directory categories without per-visitor randomness.
function rank(slug: string) {
  let hash = 2166136261;
  for (const char of slug) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
  return hash >>> 0;
}

const pools: Record<"sportsOrArts" | "other", Profile[]> = { sportsOrArts: [], other: [] };
for (const club of profiles) {
  if (club === vanguard) continue;
  pools[sportsOrArts.has(club.handle) ? "sportsOrArts" : "other"].push(club);
}
for (const pool of Object.values(pools)) pool.sort((a, b) => rank(a.slug) - rank(b.slug));

export function featuredClubs(monday: string, picks: WeeklyPicks = weeklyPicks) {
  const dates = Object.keys(picks).filter((date) => date <= monday).sort();

  function select(slot: keyof typeof pools) {
    const queue = [...pools[slot]];
    let start = "2026-12-14";
    function position(date: string) {
      const weeks = (dayNumber(date) - dayNumber(start)) / 7;
      return ((weeks % queue.length) + queue.length) % queue.length;
    }

    for (const date of dates) {
      const slug = picks[date][slot];
      if (!slug || !Number.isInteger(position(date))) continue;
      const chosen = queue.find((club) => club.slug === slug);
      if (!chosen) continue;
      if (date === monday) return chosen;

      // Advance through ordinary weeks, then move the manual pick to the back.
      // The club it displaced is still first in line for the following week.
      queue.push(...queue.splice(0, position(date)));
      queue.splice(queue.indexOf(chosen), 1);
      queue.push(chosen);
      start = addDays(date, 7);
    }
    return queue[position(monday)];
  }

  return [vanguard, select("sportsOrArts"), select("other")];
}
