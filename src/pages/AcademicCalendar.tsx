import { useState } from "preact/hooks";
import { Icon } from "../components/Icon";
import { calendarSource, calendarVerified } from "../data/calendar";
import {
  calendars,
  dateRange,
  traditions,
  years,
  weeksInMonth,
  type Timetable,
} from "../data/academic-calendar";
import { formatDay, singaporeDay } from "../lib/dates";
import "./academic-calendar.css";

// Match the prerendered date until the app's Singapore clock is ready.
const firstDay =
  (typeof document !== "undefined" &&
    document.querySelector<HTMLElement>("[data-calendar-day]")?.dataset.calendarDay) ||
  singaporeDay();

type MonthRange = ReturnType<typeof weeksInMonth>;

function TermRuler({
  year,
  selected,
  today,
  choose,
  marked,
}: {
  year: Timetable[];
  selected: Timetable;
  today: string;
  choose: (id: string) => void;
  marked: MonthRange;
}) {
  return (
    <div class="ac-ruler" role="group" aria-label="Choose a trimester">
      {year.map((term) => {
        const current = term.weeks.find((w) => w.start <= today && w.end >= today);
        return (
          <button
            type="button"
            key={term.id}
            aria-pressed={term.id === selected.id}
            onClick={() => choose(term.id)}
          >
            <span class="ac-term-title">
              Trimester {term.number}
              {current && <span class="ac-now">Week {current.number}</span>}
              <span class="ac-months">
                {formatDay(term.start, { month: "short" })} to{" "}
                {formatDay(term.end, { month: "short" })}
              </span>
            </span>
            <span class="ac-term-dates">{dateRange(term.start, term.end)}</span>
            <span class="ac-ticks" aria-hidden="true">
              {term.weeks.map((w) => (
                <span
                  key={w.number}
                  data-marked={marked?.weeks.includes(w) || undefined}
                  class={`ac-${w.colour}${current === w ? " is-now" : ""}`}
                />
              ))}
            </span>
          </button>
        );
      })}
    </div>
  );
}

function Holiday({ mark }: { mark: string }) {
  return (
    <sup class="ac-holiday">
      <span aria-hidden="true">{mark}</span>
      <span class="sr-only">
        {mark.includes("^") && " Public holiday on a weekend or Monday."}
        {mark.includes("*") && " Public holiday on a weekday."}
      </span>
    </sup>
  );
}

function WeekTable({
  year,
  selected,
  today,
  marked,
  clear,
}: {
  year: Timetable[];
  selected: Timetable;
  today: string;
  marked: MonthRange;
  clear: () => void;
}) {
  return (
    <div class="ac-weeks">
      <table aria-describedby="ac-legend">
        <caption class="sr-only">
          SIT and joint degree programmes, AY{selected.year}. Weeks run from Monday to Sunday.
        </caption>
        <thead>
          <tr>
            <td colSpan={5}>
              <div class="ac-legend" id="ac-legend">
                <strong>Public holidays</strong>
                <span>
                  <b>^</b> Weekend or Monday
                </span>
                <span>
                  <b>*</b> Other weekdays
                </span>
              </div>
            </td>
          </tr>
          <tr>
            <th scope="col">Week</th>
            <th scope="col">Schedule</th>
            {year.map((t) => (
              <th scope="col" key={t.id} class={t === selected ? "ac-selected" : "ac-other"}>
                Trimester {t.number}
                <span class="ac-date-year">
                  {t.number === 1 ? t.year : t.start.slice(0, 4)}
                </span>
              </th>
            ))}
          </tr>
          {marked && (
            <tr>
              <td colSpan={5}>
                <button type="button" class="ac-clear" onClick={clear}>
                  <span>{marked.month} weeks</span> Clear <Icon name="close" />
                </button>
              </td>
            </tr>
          )}
        </thead>
        <tbody>
          {year[0].weeks.map((week, i) => (
            <tr
              key={week.number}
              class={`ac-${week.colour}${i >= selected.weeks.length ? " ac-extra" : ""}`}
            >
              <th scope="row">{week.number}</th>
              <td>
                <span class="ac-period">{week.period}</span>
              </td>
              {year.map((t) => {
                const item = t.weeks[i];
                const now = item && today >= item.start && today <= item.end;
                return (
                  <td
                    key={t.id}
                    id={`ac-${t.id}-${week.number}`}
                    data-marked={(item && marked?.weeks.includes(item)) || undefined}
                    tabIndex={item ? -1 : undefined}
                    class={t === selected ? "ac-selected" : "ac-other"}
                    aria-current={now ? "date" : undefined}
                  >
                    {item ? (
                      <>
                        {item.range}
                        {item.holiday && <Holiday mark={item.holiday} />}
                        {now && <span class="sr-only"> Current week</span>}
                      </>
                    ) : (
                      <span class="ac-empty">No week 18</span>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function KeyDates({
  term,
  jump,
}: {
  term: Timetable;
  jump: (term: Timetable, week: number) => void;
}) {
  return (
    <section class="ac-key" aria-labelledby="key-heading">
      <h2 id="key-heading">
        Trimester {term.number} <span>· {term.weeks.length} weeks</span>
      </h2>
      <div>
        {[7, 14, 15].map((number, i) => {
          const week = term.weeks[number - 1];
          const dates = dateRange(week.start, number === 15 ? term.end : week.end);
          return (
            <button
              key={number}
              type="button"
              class={`ac-${week.colour}`}
              onClick={() => jump(term, number)}
            >
              <span class="ac-swatch" />
              <span class="ac-key-name">{week.period}</span>
              <span class="ac-key-short">{["Recess", "Assessment", "Break"][i]}</span>
              <span class="ac-key-value" key={term.id}>
                {dates}
              </span>
              <span class="sr-only">Go to week {number}</span>
              <Icon name="arrow" />
            </button>
          );
        })}
      </div>
    </section>
  );
}

function Traditions({
  marked,
  onChoose,
}: {
  marked: MonthRange;
  onChoose: (month: string) => void;
}) {
  return (
    <section class="ac-traditions" aria-labelledby="traditions">
      <img src="/calendar/punggol.svg" alt="" width="400" height="94" />
      <h2 id="traditions" tabIndex={-1}>
        SIT traditions
      </h2>
      <p>Choose a month to see its weeks. Event dates vary each year.</p>
      <ul>
        {traditions.map(([month, ...events]) => (
          <li key={month}>
            <button
              type="button"
              aria-pressed={marked?.month === month}
              onClick={() => onChoose(month)}
            >
              <strong>{month}</strong>
              <span>
                {events.map((event) => (
                  <span key={event}>{event}</span>
                ))}
              </span>
              <Icon name="chevron" />
            </button>
          </li>
        ))}
      </ul>
      <a class="ac-return" href="#calendar-top">
        <Icon name="arrow" /> Back to weeks
      </a>
    </section>
  );
}

export default function AcademicCalendar({ today }: { today: string | null }) {
  const day = today ?? firstDay;
  const current = calendars.find((t) => t.start <= day && day <= t.end);
  const [selection, select] = useState<string | null>(null);
  const [month, markMonth] = useState<string | null>(null);
  const selected =
    calendars.find((t) => t.id === selection) ??
    current ??
    (day < calendars[0].start ? calendars[0] : calendars[calendars.length - 1]);
  const year = calendars.filter((t) => t.year === selected.year);
  const marked = month ? weeksInMonth(year, month) : null;

  function choose(id: string) {
    markMonth(null);
    select(id);
  }

  function showMonth(name: string) {
    const range = weeksInMonth(year, name);
    if (!range || month === name) return markMonth(null);
    select(range.term.id);
    markMonth(name);
    queueMicrotask(() => {
      document.querySelector<HTMLButtonElement>(".ac-clear")?.focus({ preventScroll: true });
      document.querySelector(".ac-weeks td[data-marked]")?.scrollIntoView({ block: "center" });
    });
  }

  function jump(t: Timetable, number: number) {
    choose(t.id);
    // Wait for the new year's columns to be visible before moving focus.
    queueMicrotask(() => {
      const cell = document.getElementById(`ac-${t.id}-${number}`);
      cell?.focus({ preventScroll: true });
      cell?.scrollIntoView({ block: "center" });
    });
  }

  const currentWeek = current?.weeks.find((w) => w.start <= day && w.end >= day);
  return (
    <div class="page academic-calendar" data-calendar-day={day}>
      <div class="ac-links">
        <a class="back-link" href="/services">
          <Icon name="back" /> All services
        </a>
        <a class="ac-jump" href="#traditions">
          SIT traditions <Icon name="arrow" />
        </a>
      </div>
      <header id="calendar-top" tabIndex={-1}>
        <div>
          <h1>Academic Calendar</h1>
          <p>
            SIT and joint degree programmes
            {currentWeek && current === selected && (
              <span class="ac-today-week">Week {currentWeek.number}</span>
            )}
          </p>
        </div>
        <div class="ac-controls">
          <label>
            <span class="sr-only">Academic year</span>
            <select
              value={selected.year}
              onChange={(e) => {
                const chosen = e.currentTarget.value;
                choose(
                  calendars.find((t) => t.year === chosen && t.number === selected.number)!.id,
                );
              }}
            >
              {years.map((y) => (
                <option value={y} key={y}>
                  AY{y}
                </option>
              ))}
            </select>
            <Icon name="chevron" />
          </label>
          {current && currentWeek && (
            <button type="button" onClick={() => jump(current, currentWeek.number)}>
              <Icon name="calendar" /> This week
            </button>
          )}
        </div>
      </header>
      {!current && (
        <p class="ac-pending">
          Today falls outside the published dates. Select a year to browse the calendar.
        </p>
      )}
      <TermRuler selected={selected} year={year} today={day} choose={choose} marked={marked} />
      <span role="status" class="sr-only">
        AY{selected.year}, Trimester {selected.number},{" "}
        {dateRange(selected.start, selected.end)}
        {marked && `. Highlighting weeks that overlap ${marked.month}.`}
      </span>
      <div class="ac-layout">
        <KeyDates term={selected} jump={jump} />
        <WeekTable
          year={year}
          selected={selected}
          today={day}
          marked={marked}
          clear={() => {
            markMonth(null);
            document.querySelector<HTMLButtonElement>(".ac-ruler [aria-pressed=true]")?.focus();
          }}
        />
        <Traditions marked={marked} onChoose={showMonth} />
      </div>
      <div class="ac-source">
        <a href={calendarSource} target="_blank" rel="noopener noreferrer">
          SIT calendar source <Icon name="external" />
        </a>
        <span>
          Checked{" "}
          {formatDay(calendarVerified, { day: "numeric", month: "long", year: "numeric" })}.
          Dates may change.
        </span>
      </div>
    </div>
  );
}
