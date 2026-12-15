import { useState } from "preact/hooks";
import { useLocation } from "preact-iso";
import { Icon } from "../components/Icon";
import { SocialIcon } from "../components/SocialIcon";
import { directory, directorySource } from "../data/club-directory";
import { instagram, profiles, type ClubPost, type Photo, type Profile } from "../data/tribes";
import "./tribes.css";

const external = { target: "_blank", rel: "noopener noreferrer" };
const base = "/find-your-tribe";

function Logo({ club }: { club: Profile }) {
  return (
    <a
      class="tribe-logo"
      {...external}
      href={instagram(club.handle)}
      aria-label={club.name + " on Instagram (opens in a new tab)"}
    >
      <img src={`/tribes/${club.slug}.jpg`} width="72" height="72" alt="" />
      <SocialIcon name="instagram" />
    </a>
  );
}

function Featured() {
  return (
    <section aria-labelledby="profiles">
      <h2 id="profiles">Club profiles</h2>
      <div class="tribe-cards">
        {profiles.map((club) => (
          <div key={club.slug} class={`tribe-card tribe-${club.slug}`}>
            <Logo club={club} />
            <a href={base + "/" + club.slug} class="tribe-open">
              <span class="tribe-type">{club.type}</span>
              <h3>{club.name}</h3>
              <Icon name="arrow" />
            </a>
          </div>
        ))}
      </div>
    </section>
  );
}

function ClubList({ group }: { group: (typeof directory)[number] }) {
  return (
    <div class="tribe-list">
      {group.entries.map(({ name, handle, cluster }, i) => {
        const club = profiles.find((p) => p.handle === handle);
        return (
          <div key={handle}>
            {cluster && cluster !== group.entries[i - 1]?.cluster && <h4>{cluster}</h4>}
            {club ? (
              <a href={base + "/" + club.slug}>
                {club.name} <Icon name="arrow" />
              </a>
            ) : (
              <a href={instagram(handle)} {...external}>
                {name} <span class="sr-only">on Instagram (opens in a new tab)</span>
                <span class="tribe-out" aria-hidden="true">
                  ↗
                </span>
              </a>
            )}
          </div>
        );
      })}
    </div>
  );
}

function Directory() {
  const [query, setQuery] = useState("");
  const term = query.trim().toLowerCase();
  const results = term
    ? directory
        .map(({ type, entries }) => ({
          type,
          entries: entries.filter(({ name, handle, cluster }) => {
            const profile = profiles.find((p) => p.handle === handle);
            return [name, "@" + handle, type, cluster, profile?.name].some((value) =>
              value?.toLowerCase().includes(term),
            );
          }),
        }))
        .filter((group) => group.entries.length)
    : directory;
  const count = results.reduce((sum, group) => sum + group.entries.length, 0);

  return (
    <div class="page tribes">
      <a class="back-link" href="/services">
        <Icon name="back" /> All services
      </a>
      <header class="page-heading">
        <h1>Find Your Tribe</h1>
        <label class="search-field">
          <Icon name="search" />
          <span class="sr-only">Search clubs by name, type or Instagram handle</span>
          <input
            type="search"
            placeholder="Club, type or @handle"
            value={query}
            onInput={(e) => setQuery(e.currentTarget.value)}
          />
        </label>
      </header>
      {!term && <Featured />}
      <section class="tribe-groups" aria-labelledby="types">
        <div class="section-heading">
          <h2 id="types">{term ? "Search results" : "Browse by type"}</h2>
          <span role="status">
            {count} {count === 1 ? "listing" : "listings"}
          </span>
        </div>
        {term ? (
          results.length ? (
            results.map((group) => (
              <div class="tribe-result" key={group.type}>
                <h3>{group.type}</h3>
                <ClubList group={group} />
              </div>
            ))
          ) : (
            <div class="empty-state">
              <h3>No clubs found</h3>
              <button class="button button-outline" onClick={() => setQuery("")}>
                Clear search
              </button>
            </div>
          )
        ) : (
          <div class="tribe-columns">
            {[directory.slice(0, 5), directory.slice(5)].map((column) => (
              <div key={column[0].type}>
                {column.map((group) => (
                  <details key={group.type}>
                    <summary>
                      <h3>{group.type}</h3>
                      <span>{group.entries.length}</span>
                      <Icon name="chevron" />
                    </summary>
                    <ClubList group={group} />
                  </details>
                ))}
              </div>
            ))}
          </div>
        )}
        <div class="tribe-key">
          <span>
            <Icon name="arrow" /> OneSIT profile
          </span>
          <span>
            <Icon name="external" /> Instagram
          </span>
        </div>
      </section>
      <p class="source-note">
        <a {...external} href={directorySource}>
          SIT club directory <Icon name="external" />
        </a>
        {" · "}Checked 15 December 2026
      </p>
    </div>
  );
}

function Activity({ activity }: { activity: ClubPost }) {
  return (
    <section class="tribe-activity" aria-label="Club activity">
      <a class="tribe-cover" {...external} href={activity.url}>
        <img
          src={`/tribes/${activity.image}.webp`}
          alt={activity.alt}
          width="480"
          height={activity.height}
        />
      </a>
      <div>
        <span class="tribe-date">Posted {activity.date}</span>
        <h2>{activity.title}</h2>
        <p>{activity.text}</p>
        <a {...external} class="text-link" href={activity.url}>
          View post <Icon name="external" />
        </a>
      </div>
    </section>
  );
}

function photoFormat({ width, height }: Photo) {
  if (height > width) return "portrait";
  return width / height > 1.6 ? "wide" : "landscape";
}

function EventPhotos({ events }: { events: Photo[] }) {
  return (
    <section class="tribe-events" aria-labelledby="recent-events">
      <h2 id="recent-events">Recent events</h2>
      <div class="tribe-photos">
        {events.map((photo) => (
          <a
            key={photo.image}
            {...external}
            href={`/tribes/${photo.image}.webp`}
            data-format={photoFormat(photo)}
          >
            <figure>
              <img
                loading="lazy"
                src={`/tribes/${photo.image}-small.webp`}
                width={photo.width}
                height={photo.height}
                alt={photo.alt}
              />
              <figcaption>
                {photo.caption} <Icon name="external" />
              </figcaption>
            </figure>
            <span class="sr-only">Open larger photo in a new tab</span>
          </a>
        ))}
      </div>
    </section>
  );
}

function ClubProfile({ club }: { club: Profile }) {
  const account = instagram(club.handle);
  return (
    <div class={`page tribes tribe-${club.slug}`}>
      <a class="back-link" href={base}>
        <Icon name="back" /> Find Your Tribe
      </a>
      <div class="tribe-overview">
        <section class="tribe-intro" aria-labelledby="club-title">
          <div class="tribe-title">
            <Logo club={club} />
            <div>
              <span class="tribe-type">{club.type}</span>
              <h1 id="club-title">{club.name}</h1>
            </div>
          </div>
          {club.slug === "vanguard" ? (
            <>
              <h2>{club.programme}</h2>
              <h3>Roles and responsibilities</h3>
              <ol class="tribe-roles">
                {club.roles.map((role) => (
                  <li key={role}>{role}</li>
                ))}
              </ol>
            </>
          ) : (
            <>
              <blockquote cite={club.quoteUrl || account}>“{club.quote}”</blockquote>
              <p>{club.description}</p>
            </>
          )}
          <div class="tribe-links">
            <a {...external} href={account} aria-label={`Instagram @${club.handle}`}>
              <SocialIcon name="instagram" /> @{club.handle}
            </a>
            {club.links.map((link) => (
              <a {...external} href={link.url} key={link.url}>
                <SocialIcon name={link.icon} /> {link.label}
              </a>
            ))}
          </div>
        </section>
        {club.slug === "vanguard" ? (
          <figure class="tribe-room">
            <img
              src={`/tribes/${club.room.image}.webp`}
              alt={club.room.alt}
              width={club.room.width}
              height={club.room.height}
            />
            <figcaption>{club.room.caption}</figcaption>
          </figure>
        ) : (
          <Activity activity={club.activity} />
        )}
      </div>
      {club.slug === "vanguard" ? (
        <EventPhotos events={club.events} />
      ) : (
        <section class="tribe-exco" aria-labelledby="exco">
          <h2 id="exco">AY25/26 EXCO</h2>
          <p>
            Introduced in January 2026.{" "}
            {club.slug === "cdm" &&
              "The course shown is the programme the committee represents. "}
            Select a member to read their Instagram post.
          </p>
          <ul>
            {club.members.map((member) => (
              <li key={member.image}>
                <a {...external} href={member.post}>
                  <img
                    loading="lazy"
                    src={`/tribes/${member.image}.webp`}
                    width="480"
                    height="600"
                    alt=""
                  />
                  <h3>
                    {member.name} <Icon name="external" />
                  </h3>
                  <strong>{member.role}</strong>
                  <span>{member.course}</span>
                  <span class="sr-only">Open introduction on Instagram in a new tab</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

export default function Tribes() {
  const { path } = useLocation();
  const club = profiles.find((p) => base + "/" + p.slug === path.replace(/\/$/, ""));
  return club ? <ClubProfile club={club} /> : <Directory />;
}
