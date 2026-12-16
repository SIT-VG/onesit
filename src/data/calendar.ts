export const calendarSource =
  "https://www.singaporetech.edu.sg/admissions/undergraduate/academic-calendar-sit-and-joint-programmes";
export const calendarVerified = "2026-12-15";
export type Term = {
  id: string;
  year: string;
  number: number;
  start: string;
  end: string;
};
export const terms: Term[] = [
  { id: "2025-1", year: "2025/26", number: 1, start: "2025-09-01", end: "2026-01-04" },
  { id: "2025-2", year: "2025/26", number: 2, start: "2026-01-05", end: "2026-05-03" },
  { id: "2025-3", year: "2025/26", number: 3, start: "2026-05-04", end: "2026-08-30" },
  { id: "2026-1", year: "2026/27", number: 1, start: "2026-08-31", end: "2027-01-03" },
  { id: "2026-2", year: "2026/27", number: 2, start: "2027-01-04", end: "2027-05-02" },
  { id: "2026-3", year: "2026/27", number: 3, start: "2027-05-03", end: "2027-08-29" },
  { id: "2027-1", year: "2027/28", number: 1, start: "2027-08-30", end: "2028-01-02" },
  { id: "2027-2", year: "2027/28", number: 2, start: "2028-01-03", end: "2028-04-30" },
  { id: "2027-3", year: "2027/28", number: 3, start: "2028-05-01", end: "2028-08-27" },
];
export type CountdownKind = "recess" | "assessment" | "break";
export const weekColours = {
  "Study week": "study",
  "Recess week": "recess",
  "Final assessment": "assessment",
  "Trimester break": "break",
};
export const countdownNames: Record<CountdownKind, string> = {
  recess: "Recess week",
  assessment: "Final assessment",
  break: "Trimester break",
};
export const offsets: Record<CountdownKind, number> = {
  recess: 42,
  assessment: 91,
  break: 98,
};
