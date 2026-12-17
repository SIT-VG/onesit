export type WeeklyPicks = Record<string, { sportsOrArts?: string; other?: string }>;

// Optional Monday picks in Singapore time. Use profile slugs and omit either slot
// to leave it on rotation. Keep past picks so the next clubs retain their turns.
export const weeklyPicks: WeeklyPicks = {
  // "2027-01-04": { sportsOrArts: "netball", other: "ieee" },
};
