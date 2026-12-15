import { describe, it, expect } from "vitest";
import {
  academicState,
  countdowns,
  homeCountdown,
  singaporeDay,
  isDate,
} from "../src/lib/dates";
import { parsePreferences } from "../src/lib/preferences";
describe("SIT dates", () => {
  it("changes day at Singapore midnight", () => {
    expect(singaporeDay(new Date("2026-11-17T15:59:59Z"))).toBe("2026-11-17");
    expect(singaporeDay(new Date("2026-11-17T16:00:00Z"))).toBe("2026-11-18");
  });
  it("uses official week numbers including recess", () => {
    expect(academicState("2026-08-31").week).toBe(1);
    expect(academicState("2026-10-12").period).toBe("Recess week");
    expect(academicState("2026-10-19").week).toBe(8);
    expect(academicState("2026-11-18").week).toBe(12);
    expect(academicState("2026-11-30").period).toBe("Final assessment");
    expect(academicState("2026-12-07").period).toBe("Trimester break");
  });
  it("handles term boundaries and unavailable schedules", () => {
    expect(academicState("2027-01-03").period).toBe("Trimester break");
    expect(academicState("2027-01-04").week).toBe(1);
    expect(academicState("2028-01-01").week).toBe(18);
    expect(academicState("2028-08-28").week).toBe(null);
  });
  it("handles today, ongoing periods and upcoming recess", () => {
    expect(
      countdowns("2026-11-29").find((c) => c.kind === "assessment")?.status,
    ).toBe("In 1 day");
    expect(
      countdowns("2026-11-18").find((c) => c.kind === "assessment")?.days,
    ).toBe(12);
    expect(
      countdowns("2026-11-30").find((c) => c.kind === "assessment")?.status,
    ).toBe("7 days left");
    expect(
      countdowns("2026-12-01").find((c) => c.kind === "assessment")?.status,
    ).toBe("6 days left");
    expect(
      countdowns("2026-11-18").find((c) => c.kind === "recess")?.target,
    ).toBe("2027-02-15");
  });
  it.each([
    ["2026-08-31", "recess", "In 42 days"],
    ["2026-10-12", "recess", "7 days left"],
    ["2026-10-18", "recess", "1 day left"],
    ["2026-10-19", "assessment", "In 42 days"],
    ["2026-12-06", "assessment", "1 day left"],
    ["2026-12-07", "break", "28 days left"],
    ["2026-12-15", "break", "20 days left"],
    ["2027-01-03", "break", "1 day left"],
    ["2027-01-04", "recess", "In 42 days"],
    ["2027-04-12", "break", "21 days left"],
    ["2028-08-27", "break", "1 day left"],
    ["2028-08-28", "assessment", "Dates pending"],
  ])("selects the current or nearest period on %s", (day, kind, status) => {
    const saved = { dates: {}, countdown: "assessment" as const };
    expect(homeCountdown(day, saved).counter).toMatchObject({ kind, status });
  });
  it("honours a manual choice only until the next change in period", () => {
    const saved = { dates: {}, countdown: "break" as const };
    const { phase } = homeCountdown("2026-11-18", saved);
    const chosen = { ...saved, countdownPhase: phase };
    expect(homeCountdown("2026-11-29", chosen).counter.kind).toBe("break");
    expect(homeCountdown("2026-11-30", chosen).counter.kind).toBe("assessment");
    expect(homeCountdown("2026-12-15", saved).counter.activeEnd).toBe("2027-01-03");
  });
  it("applies personal dates and never shows negative countdowns", () => {
    expect(academicState("2026-11-18", { start: "2026-11-16" }).week).toBe(1);
    expect(
      countdowns("2026-11-18", { assessment: "2026-11-17" }).find(
        (c) => c.kind === "assessment",
      )?.status,
    ).toBe("Ended");
  });
  it("rejects impossible dates", () => {
    expect(isDate("2026-02-30")).toBe(false);
    expect(isDate("2028-02-29")).toBe(true);
    expect(isDate("junk")).toBe(false);
  });
});
describe("local preferences", () => {
  it("upgrades existing preferences without losing favourites or dates", () => {
    const saved = {
      version: 1,
      favourites: ["rbs", "map"],
      dates: { start: "2026-08-31" },
    };
    expect(parsePreferences(JSON.stringify(saved))).toEqual({
      ...saved,
      countdown: "assessment",
    });
    expect(
      parsePreferences(JSON.stringify({ ...saved, countdown: "recess" }))
        .countdown,
    ).toBe("recess");
    expect(
      parsePreferences(JSON.stringify({ ...saved, countdown: "unknown" }))
        .countdown,
    ).toBe("assessment");
  });
  it("recovers from broken or future-version data", () => {
    expect(parsePreferences("{bad").favourites).toContain("in4sit");
    expect(parsePreferences('{"version":2}').version).toBe(1);
  });
  it("preserves an intentional empty list and validates saved values", () => {
    expect(
      parsePreferences('{"version":1,"favourites":[],"dates":{}}').favourites,
    ).toEqual([]);
    const p = parsePreferences(
      '{"version":1,"favourites":["in4sit","in4sit","facilities","missing"],"dates":{"start":"2026-02-30"}}',
    );
    expect(p.favourites).toEqual(["in4sit"]);
    expect(p.dates).toEqual({});
  });
});
