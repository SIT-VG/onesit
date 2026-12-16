import { expect, it } from "vitest";
import { calendars, traditions, weeksInMonth, years } from "../src/data/academic-calendar";
import { academicState, addDays, countdowns } from "../src/lib/dates";

it("covers all 156 published weeks, including the new year and leap day", () => {
  expect(years).toEqual(["2025/26", "2026/27", "2027/28"]);
  const weeks = calendars.flatMap((term) => term.weeks);
  expect(weeks).toHaveLength(156);
  expect(calendars.map((t) => t.weeks.length)).toEqual([18, 17, 17, 18, 17, 17, 18, 17, 17]);
  for (const [index, week] of weeks.entries()) {
    expect(week.start).toBe(addDays("2025-09-01", index * 7));
    expect(week.end).toBe(addDays(week.start, 6));
    expect(academicState(week.end)).toMatchObject({ period: week.period, week: week.number });
  }
  expect(academicState("2028-02-29")).toMatchObject({ term: { id: "2027-2" }, week: 9 });
  expect(weeks.at(-1)?.end).toBe("2028-08-27");
  expect(countdowns("2028-08-28").every((item) => item.status === "Dates pending")).toBe(true);
});

it("keeps SIT's holiday markers separate from the undated traditions", () => {
  const marked = calendars.flatMap((term) => term.weeks.filter((w) => w.holiday));
  expect(marked).toHaveLength(31);
  expect(marked.filter((w) => w.holiday === "^*").map((w) => w.start)).toEqual([
    "2026-05-25",
    "2027-05-17",
    "2028-05-01",
  ]);
  expect(traditions.map(([month]) => month)).toEqual([
    "September",
    "October",
    "January",
    "February",
    "March",
    "August",
  ]);
  const events = traditions.flatMap(([month, ...names]) => names.map((name) => ({ month, name })));
  const monthsFor = (event: string) =>
    events.filter(({ name }) => name === event).map(({ month }) => month);
  expect(new Set(events.map(({ name }) => name)).size).toBe(16);
  expect(monthsFor("SUniG")).toEqual(["September", "October"]);
  expect(monthsFor("IVP Games")).toEqual(["January"]);
  for (const year of years) {
    const terms = calendars.filter((t) => t.year === year);
    for (const [month] of traditions) {
      const range = weeksInMonth(terms, month);
      expect(range?.weeks.length).toBeGreaterThanOrEqual(4);
      expect(range?.weeks.every((w) => w.firstMonth === month || w.lastMonth === month)).toBe(
        true,
      );
    }
    expect(weeksInMonth(terms, "January")?.term.number).toBe(2);
    expect(weeksInMonth(terms, "August")?.term.number).toBe(3);
  }
});
