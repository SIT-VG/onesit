import catalogue from "../data/catalogue.json";
import { Icon } from "./Icon";
import "./newsletter-catalogue.css";
import { currentCatalogue, type CatalogueEntry, type CatalogueVenue } from "../lib/catalogue";
import { singaporeDay } from "../lib/dates";

// Match the static entries during hydration before applying today's deadlines.
// Otherwise an event can inherit a previous entry's link and poster.
const initialDay =
  (typeof document !== "undefined" &&
    document.querySelector<HTMLElement>("[data-catalogue-day]")?.dataset.catalogueDay) ||
  singaporeDay();

function Venue({ where, venueMap }: CatalogueVenue) {
  if (!venueMap) return <>{where}</>;
  const onCampus = "wayfinderId" in venueMap;
  const provider = onCampus ? "SIT Campus Wayfinder" : "Google Maps";
  const href = onCampus
    ? `https://pcmap-sit-visitor.netlify.app/?pcs_sc=poi&pcs_poi=${encodeURIComponent(venueMap.wayfinderId)}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(venueMap.googleQuery)}`;
  return (
    <a class="catalogue-venue" href={href} target="_blank" rel="noopener noreferrer"
      aria-label={`Open ${where} in ${provider} (opens in a new tab)`}
      title={`Open in ${provider}`}>
      <span>{where}</span>
      <img src={onCampus ? "/links/campus-wayfinder.png" : "/links/google-maps.png"}
        width="16" height="16" alt="" />
    </a>
  );
}

function EventFacts({ entry }: { entry: CatalogueEntry }) {
  const groups = entry.venueGroups ?? (entry.where
    ? [{ label: "Venue", places: [{ where: entry.where, venueMap: entry.venueMap }] }]
    : []);
  if (!entry.when && !groups.length) return null;
  return (
    <dl class="catalogue-facts">
      {entry.when && (
        <div>
          <dt>Date and time</dt>
          <dd>{entry.when}</dd>
        </div>
      )}
      {groups.map(({ label, places }) => (
        <div key={label} class="catalogue-location">
          <dt>{label}</dt>
          {places.map(place => <dd key={place.where}><Venue {...place} /></dd>)}
        </div>
      ))}
    </dl>
  );
}

function SpotlightRoster({ roster }: { roster: NonNullable<CatalogueEntry["roster"]> }) {
  const count = roster.groups.reduce((total, group) => total + group.names.length, 0);
  return (
    <details class="spotlight-roster">
      <summary>
        Meet the {count} {roster.label}
        <Icon name="chevron" width={16} height={16} />
      </summary>
      {roster.groups.map(group => (
        <div key={group.title}>
          <h4>{group.title}</h4>
          <ul>
            {group.names.map(name => <li key={name}>{name}</li>)}
          </ul>
        </div>
      ))}
    </details>
  );
}

export function NewsletterCatalogue({ nested = false, now }: { nested?: boolean; now?: Date | null }) {
  const SectionHeading = nested ? "h3" : "h2";
  const day = now ? singaporeDay(now) : initialDay;
  const sections = currentCatalogue(catalogue, day);

  if (!sections.length) return <p class="help-note" data-catalogue-day={day}>New entries will appear after the next newsletter update.</p>;

  return (
    <div class="newsletter-catalogue" data-catalogue-day={day}>
      <nav class="catalogue-sections" aria-label="Newsletter sections">
        {sections.map((section) => (
          <a
            key={section.id}
            href={`#catalogue-${section.id}`}
          >
            <span>{section.title}</span>
            <span class="catalogue-section-count">
              {section.entries.length}
            </span>
          </a>
        ))}
      </nav>
      {sections.map((section, sectionIndex) => (
        <section
          class="catalogue-section"
          id={`catalogue-${section.id}`}
          aria-labelledby={`catalogue-${section.id}-heading`}
          key={section.id}
        >
          <SectionHeading id={`catalogue-${section.id}-heading`}>
            {section.title}
          </SectionHeading>
          <div class={nested ? "catalogue-previews" : "catalogue-grid"}>
            {section.entries.map((entry, entryIndex) => nested ? (
              <article class="catalogue-entry" key={entry.id}>
                <a class="catalogue-preview" href={`/events#event-${entry.id}`} data-result={entry.id}>
                  <img src={entry.preview} alt="" width="64" height="64" loading="lazy" />
                  <div>
                    <h4>{entry.title}</h4>
                    {(entry.when || entry.organiser) && <p>{entry.when || entry.organiser}</p>}
                  </div>
                  <Icon name="arrow" />
                </a>
              </article>
            ) : (
              <article class="catalogue-entry" key={entry.id} id={`event-${entry.id}`}
                tabIndex={-1} aria-labelledby={`title-${entry.id}`}>
                <div class="catalogue-info">
                  <h3 id={`title-${entry.id}`}>{entry.title}</h3>
                  {entry.organiser && <p class="catalogue-organiser">By {entry.organiser}</p>}
                  {section.id === "spotlight" ? (
                    <p class="catalogue-organiser">{entry.when}</p>
                  ) : <EventFacts entry={entry} />}
                </div>
                <a
                  class="catalogue-poster"
                  href={entry.poster}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={entry.photoAlt
                    ? `View photo of ${entry.photoAlt} (opens in a new tab)`
                    : `View ${entry.title} poster (opens in a new tab)`}
                >
                  <img
                    src={entry.preview}
                    width={entry.width}
                    height={entry.height}
                    loading={sectionIndex === 0 && entryIndex === 0 ? "eager" : "lazy"}
                    fetchpriority={sectionIndex === 0 && entryIndex === 0 ? "high" : undefined}
                    decoding="async"
                    alt={entry.photoAlt || `${entry.title} poster`}
                  />
                </a>
                <div class="catalogue-details">
                  <p class="catalogue-summary">{entry.summary}</p>
                  {entry.roster && <SpotlightRoster roster={entry.roster} />}
                  {entry.actions.length > 0 && <div class="catalogue-actions">
                    {entry.actions.map((action) => (
                      <a
                        key={action.url}
                        class="button button-outline catalogue-action"
                        href={action.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${action.label}: ${entry.title} (opens in a new tab)`}
                      >
                        {action.label}
                        <Icon name="external" />
                      </a>
                    ))}
                  </div>}
                </div>
              </article>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
