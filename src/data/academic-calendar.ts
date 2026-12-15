import { terms, type Term } from "./calendar";
import { addDays, dayNumber, weekPeriod } from "../lib/dates";

// SIT marks affected weeks. A week can carry both kinds of holiday.
export const holidays: Record<string, Record<number, "^" | "*" | "^*">> = {
  "2025-1": { "8": "^", "17": "*", "18": "*" },
  "2025-2": { "7": "*", "11": "*", "13": "*", "17": "*" },
  "2025-3": { "4": "^*", "5": "^", "14": "^", "15": "^" },
  "2026-1": { "10": "^", "11": "^", "17": "*", "18": "*" },
  "2026-2": { "5": "^", "6": "^", "10": "*", "12": "*", "17": "^" },
  "2026-3": { "3": "^*", "15": "^" },
  "2027-1": { "9": "*", "17": "^", "18": "^" },
  "2027-2": { "4": "*", "8": "^", "15": "*" },
  "2027-3": { "1": "^*", "2": "*", "15": "*" },
};

// Recurring campus traditions, in academic year order. No confirmed dates.
export const traditions = [
  ["September", "Safety Fair", "Arts Fest"],
  ["October", "Wellness Week", "SITizen Day", "Convocation"],
  ["January", "Career Nexus"],
  ["February", "Open House", "SITizen Appreciation Night"],
  ["March", "Inter-Cluster Games", "Wellness Day"],
  ["August", "Helix", "Club Fair", "Day Zero", "Welcome Tea"],
] as const;

const colours = {
  "Study week": "study",
  "Recess week": "recess",
  "Final assessment": "assessment",
  "Trimester break": "break",
};

const shortDate = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});
const monthName = new Intl.DateTimeFormat("en-GB", { month: "long", timeZone: "UTC" });

export function dateRange(start: string, end: string) {
  return shortDate.format(new Date(start)) + " to " + shortDate.format(new Date(end));
}

function timetable(term: Term) {
  const count = (dayNumber(term.end) - dayNumber(term.start) + 1) / 7;
  const weeks = Array.from({ length: count }, (_, index) => {
    const number = index + 1;
    const start = addDays(term.start, index * 7);
    const end = addDays(start, 6);
    const period = weekPeriod(number);
    return {
      number,
      period,
      start,
      end,
      firstMonth: monthName.format(new Date(start)),
      lastMonth: monthName.format(new Date(end)),
      range: dateRange(start, end),
      colour: colours[period],
      holiday: holidays[term.id][number],
    };
  });
  return { ...term, weeks };
}

export const calendars = terms.map(timetable);
export const years = [...new Set(terms.map((term) => term.year))];
export type Timetable = (typeof calendars)[number];

// A few days of January or August may also appear in trimester 1.
// Use the trimester containing the full weeks of the requested month.
export function weeksInMonth(year: Timetable[], month: string) {
  const term = year.find((t) =>
    t.weeks.some((w) => w.firstMonth === month && w.lastMonth === month),
  );
  if (!term) return null;
  const weeks = term.weeks.filter((w) => w.firstMonth === month || w.lastMonth === month);
  return { term, month, weeks };
}
