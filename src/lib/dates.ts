import { countdownNames, offsets, terms } from "../data/calendar";
import type { CountdownKind } from "../data/calendar";
export type DateOverrides = Partial<Record<CountdownKind | "start", string>>;
const DAY = 86400000;
export function singaporeDay(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Singapore",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}
export function isDate(value: unknown): value is string {
  return (
    typeof value === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    !Number.isNaN(Date.parse(value)) &&
    new Date(value).toISOString().slice(0, 10) === value
  );
}
export const dayNumber = (day: string) =>
  Math.floor(Date.parse(day + "T00:00:00Z") / DAY);
export const addDays = (day: string, days: number) =>
  new Date((dayNumber(day) + days) * DAY).toISOString().slice(0, 10);
export function formatDay(
  day: string,
  options: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" },
) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Singapore",
    ...options,
  }).format(new Date(day.length === 10 ? day + "T12:00:00+08:00" : day));
}
export function weekPeriod(week: number) {
  if (week === 7) return "Recess week";
  if (week === 14) return "Final assessment";
  return week >= 15 ? "Trimester break" : "Study week";
}
export function academicState(day: string, overrides: DateOverrides = {}) {
  const term = terms.find((t) => day >= t.start && day <= t.end);
  const start = isDate(overrides.start) ? overrides.start : term?.start;
  const week = start
    ? Math.floor((dayNumber(day) - dayNumber(start)) / 7) + 1
    : null;
  const validWeek = week && week >= 1 && week <= 18 ? week : null;
  const period = validWeek ? weekPeriod(validWeek) : "Dates not available";
  return { term, week: validWeek, period, custom: !!overrides.start };
}
export function countdowns(day: string, overrides: DateOverrides = {}) {
  const current = academicState(day, overrides);
  return (Object.keys(countdownNames) as CountdownKind[]).map((kind) => {
    let target = overrides[kind];
    let end: string | undefined;
    const custom = isDate(target);
    if (custom && kind === "break") {
      end = terms.find((term) => target! >= term.start && target! <= term.end)?.end;
    } else if (!custom) {
      const candidates = terms.map((term) => {
        const start =
          current.term?.id === term.id && isDate(overrides.start)
            ? overrides.start
            : term.start;
        const date = addDays(start, offsets[kind]);
        return { date, end: kind === "break" ? term.end : addDays(date, 6) };
      });
      const candidate = candidates.find((c) => c.end >= day);
      target = candidate?.date;
      end = candidate?.end;
    }
    const days = target ? dayNumber(target) - dayNumber(day) : null;
    // SIT includes the final Sunday. Count it as one day until the next Monday.
    const remaining = target && target <= day && end && day <= end
      ? dayNumber(end) - dayNumber(day) + 1
      : null;
    const status = remaining !== null
      ? `${remaining} ${remaining === 1 ? "day" : "days"} left`
      : days === null
        ? "Dates pending"
        : days === 0
          ? "Today"
          : days < 0
            ? "Ended"
            : `In ${days} ${days === 1 ? "day" : "days"}`;
    return { kind, target, days, status, custom, activeEnd: remaining ? end : undefined };
  });
}

export function homeCountdown(day: string, preferences: {
  dates: DateOverrides;
  countdown: CountdownKind;
  countdownPhase?: string;
}) {
  const choices = countdowns(day, preferences.dates);
  const automatic = choices.find((c) => c.activeEnd || c.days === 0)
    ?? choices.filter((c) => c.days !== null && c.days > 0)
      .sort((a, b) => a.days! - b.days!)[0];
  // A manual choice lasts until the current period starts, ends or changes.
  const phase = automatic
    ? `${automatic.kind}:${automatic.target}:${automatic.days! > 0 ? "next" : "now"}`
    : "pending";
  const kind = preferences.countdownPhase === phase || !automatic
    ? preferences.countdown
    : automatic.kind;
  return { phase, counter: choices.find((c) => c.kind === kind)! };
}
