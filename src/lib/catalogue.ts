export type CatalogueAction = {
  label: string;
  url: string;
  closesOn?: string;
};
export type CatalogueVenue = {
  where: string;
  venueMap?: { wayfinderId: string } | { googleQuery: string };
};
export type CatalogueEntry = {
  id: string;
  title: string;
  organiser?: string;
  summary: string;
  when: string;
  where?: string;
  venueMap?: CatalogueVenue["venueMap"];
  venueGroups?: { label: string; places: CatalogueVenue[] }[];
  photoAlt?: string;
  roster?: {
    label: string;
    groups: { title: string; names: string[] }[];
  };
  poster: string;
  preview: string;
  width: number;
  height: number;
  addedOn: string;
  registrationCloses?: string;
  walkIn?: boolean;
  endDate?: string;
  actions: CatalogueAction[];
};
export type CatalogueSection = {
  id: string;
  title: string;
  entries: CatalogueEntry[];
};

export function currentCatalogue(sections: CatalogueSection[], today: string): CatalogueSection[] {
  const notPast = (date?: string) => !date || date >= today;
  return sections.map(section => {
    let entries = section.entries
      .filter(entry => entry.addedOn <= today && notPast(entry.registrationCloses) && notPast(entry.endDate))
      .map(entry => ({ ...entry, actions: entry.actions.filter(action => notPast(action.closesOn)) }))
      .filter(entry => entry.actions.length > 0 || entry.walkIn || section.id === "announcements" || section.id === "spotlight");
    if (section.id === "announcements") {
      entries = entries.sort((a, b) => b.addedOn.localeCompare(a.addedOn)).slice(0, 3);
    }
    return { ...section, entries };
  }).filter(section => section.entries.length > 0);
}
