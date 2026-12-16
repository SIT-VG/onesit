import { weekColours } from "../data/calendar";
import { weekPeriod } from "../lib/dates";
import "./week-strip.css";

export function WeekStrip({ count, current, marked }: {
  count: number;
  current?: number;
  marked?: number[];
}) {
  return (
    <span class="ac-ticks" aria-hidden="true">
      {Array.from({ length: count }, (_, index) => {
        const week = index + 1;
        return (
          <span
            key={week}
            data-marked={marked?.includes(week) || undefined}
            class={`ac-${weekColours[weekPeriod(week)]}${current === week ? " is-now" : ""}`}
          />
        );
      })}
    </span>
  );
}
