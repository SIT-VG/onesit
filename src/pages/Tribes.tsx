import { useLayoutEffect, useState } from "preact/hooks";
import { useLocation } from "preact-iso";
import { addDays } from "../lib/dates";
import { useDirectory } from "../lib/directory-state";
import { featuredClubs, featuredMonday } from "../lib/featured-clubs";
import { Icon } from "../components/Icon";
import { SocialIcon } from "../components/SocialIcon";
import { directory, directorySource } from "../data/club-directory";
import {
  instagram,
  introductionCards,
  profileByHandle,
  profiles,
  type ClubPost,
  type Introduction,
  type Photo,
  type Profile,
  type VanguardPillar,
} from "../data/tribes";
import "./tribes.css";

const external = { target: "_blank", rel: "noopener noreferrer" };
const base = "/find-your-tribe";

function Badge({ club }: { club: Profile }) {
  if (club.initials) return <span class="tribe-initials" aria-hidden="true">{club.initials}</span>;
  return <img src={`/tribes/${club.slug}.jpg`} width="72" height="72" alt="" loading="lazy" />;
}

function Logo({ club }: { club: Profile }) {
  const alternative = club.noInstagram && club.links.find((link) => link.icon === "linkedin");
  if (club.noInstagram && !alternative) {
    return <div class="tribe-logo"><Badge club={club} /></div>;
  }
  return (
    <a
      class="tribe-logo"
      {...external}
      href={alternative ? alternative.url : instagram(club.handle)}
      aria-label={`${club.name} on ${alternative ? alternative.label : "Instagram"} (opens in a new tab)`}
    >
      <Badge club={club} />
      <SocialIcon name={alternative ? alternative.icon : "instagram"} />
    </a>
  );
}

function Featured() {
  // Hydrate the build's cards first so a later week's names, logos and links
  // are replaced together before paint, even on direct visits to the directory.
  const [monday, setMonday] = useState(() =>
    (typeof document !== "undefined" && document.getElementById("profiles")?.dataset.week)
    || featuredMonday(new Date()),
  );
  useLayoutEffect(() => {
    let timer: number;
    function refresh() {
      window.clearTimeout(timer);
      const now = new Date();
      const week = featuredMonday(now);
      setMonday(week);
      const next = Date.parse(addDays(week, 7) + "T00:00:00+08:00");
      timer = window.setTimeout(refresh, next - now.getTime());
    }
    refresh();
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("pageshow", refresh);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("pageshow", refresh);
    };
  }, []);

  return (
    <section aria-labelledby="profiles">
      <h2 id="profiles" data-week={monday}>Featured This Week</h2>
      <div class="tribe-cards">
        {featuredClubs(monday).map((club) => (
          <div key={club.slug} class={`tribe-card tribe-${club.slug}`}>
            <Logo club={club} />
            <a href={base + "/" + club.slug} class="tribe-open" data-result={`featured-${club.slug}`}>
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
        const club = profileByHandle.get(handle)!;
        return (
          <div key={handle}>
            {cluster && cluster !== group.entries[i - 1]?.cluster && <h4>{cluster}</h4>}
            <a href={base + "/" + club.slug} data-result={`${group.type}-${club.slug}`}>
              <Badge club={club} />
              <span>{club.type === group.type ? club.name : name}</span>
              <Icon name="arrow" />
            </a>
          </div>
        );
      })}
    </div>
  );
}

function Directory() {
  const { query, setQuery, remember } = useDirectory(base);
  const term = query.trim().toLowerCase();
  const results = term
    ? directory
        .map(({ type, entries }) => ({
          type,
          entries: entries.filter(({ name, handle, cluster }) => {
            const profile = profileByHandle.get(handle);
            return [name, "@" + handle, type, cluster, profile?.name].some((value) =>
              value?.toLowerCase().includes(term),
            );
          }),
        }))
        .filter((group) => group.entries.length)
    : directory;
  const count = results.reduce((sum, group) => sum + group.entries.length, 0);

  return (
    <div class="page tribes" onClickCapture={remember}>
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
      {activity.image && (
        <a class="tribe-cover" {...external} href={activity.url}>
          <img
            src={`/tribes/${activity.image}.webp`}
            alt={activity.alt || `View the post for ${activity.title}`}
            width="480"
            height={activity.height}
          />
        </a>
      )}
      <div>
        <span class="tribe-date">Posted {activity.date}</span>
        <h2>{activity.title}</h2>
        {activity.text && <p>{activity.text}</p>}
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

function VanguardPillars({ pillars, account }: { pillars: VanguardPillar[]; account: string }) {
  return (
    <section class="tribe-pillars" aria-labelledby="vanguard-pillars">
      <h2 id="vanguard-pillars">AY25/26 Vanguard Members</h2>
      <div class="pillar-grid">
        {pillars.map(({ name, postId, members }) => (
          <article key={postId} aria-labelledby={`pillar-${postId}`}>
            <a {...external} href={`${account}p/${postId}/?img_index=2`}>
              <img
                loading="lazy"
                src={`/tribes/posts/${postId}-2.webp`}
                width="480"
                height="600"
                alt=""
              />
              <h3 id={`pillar-${postId}`}>{name} <Icon name="external" /></h3>
              <span class="sr-only">Open team photo on Instagram in a new tab</span>
            </a>
            <ul>
              {members.map(member => (
                <li key={member.name}>
                  {member.name}
                  {member.role && <span>{member.role}</span>}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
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

function Cover({ card }: { card: Introduction }) {
  return (
    <img
      loading="lazy"
      src={`/tribes/${card.image}.webp`}
      width="480"
      height={card.height}
      alt=""
    />
  );
}

function IntroductionCard({ card, inTeam }: { card: Introduction; inTeam?: boolean }) {
  const { post, people } = card;
  const label = inTeam ? undefined : card.label;
  const Name = label || inTeam ? "h4" : "h3";
  return (
    <li class={people.length > 1 ? "tribe-team" : undefined}>
      <a {...external} href={post}>
        {!card.tile && <Cover card={card} />}
        <div class="tribe-people">
          {label && <h3>{label} <Icon name="external" /></h3>}
          {people.map(({ name, role, course }, index) => (
            <div key={name + role}>
              <Name>{name} {!label && index === 0 && <Icon name="external" />}</Name>
              <strong>{role}</strong>
              {course && <span>{course}</span>}
            </div>
          ))}
        </div>
        <span class="sr-only">Open introduction on Instagram in a new tab</span>
      </a>
    </li>
  );
}

function Committee({ posts, heading = "AY25/26 EXCO" }: { posts: Introduction[]; heading?: string }) {
  const mosaic = posts.some((post) => post.tile);
  const portraits = posts.some((post) => post.people.some((person) => person.slide));
  const grouped = !portraits && posts.some(({ label, people }) => label && people.length);
  const roster = (
    <ul class={grouped ? "tribe-departments" : undefined}>
      {posts.map((source) => {
        if (source.tile && !source.people.length) return null;
        const cards = introductionCards(source);
        if (portraits && source.label && source.people.length) {
          return (
            <li key={source.image} class="tribe-portrait-group">
              <h3>{source.label}</h3>
              <ul>
                {cards.map((card) => <IntroductionCard key={card.image} card={card} inTeam />)}
              </ul>
            </li>
          );
        }
        return cards.map((card) => <IntroductionCard key={card.image} card={card} />);
      })}
    </ul>
  );
  return (
    <section class="tribe-exco" aria-labelledby="exco">
      <h2 id="exco">{heading}</h2>
      {mosaic ? (
        <div class="tribe-projects">
          <div class="tribe-mosaic">
            {[...posts].sort((a, b) => (a.tile ?? 0) - (b.tile ?? 0)).map((card) => (
              <a
                key={card.image}
                {...external}
                href={card.post}
                aria-label={`${card.label} on Instagram (opens in a new tab)`}
              >
                <Cover card={card} />
              </a>
            ))}
          </div>
          {roster}
        </div>
      ) : roster}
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
          {"programme" in club ? (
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
              {club.quote && (
                <blockquote cite={club.quoteUrl || account}>“{club.quote}”</blockquote>
              )}
              <p>{club.description}</p>
            </>
          )}
          <div class="tribe-links">
            {club.noInstagram && !club.links.length && (
              <a {...external} href={directorySource}>
                <Icon name="external" /> SIT club directory
              </a>
            )}
            {!club.noInstagram && (
              <a {...external} href={account} aria-label={`Instagram @${club.handle}`}>
                <SocialIcon name="instagram" /> @{club.handle}
              </a>
            )}
            {club.links.map((link) => (
              <a {...external} href={link.url} key={link.url}>
                <SocialIcon name={link.icon} /> {link.label}
              </a>
            ))}
          </div>
          {"achievements" in club && !!club.achievements?.length && (
            <section class="tribe-achievements" aria-labelledby="achievements">
              <h2 id="achievements"><Icon name="trophy" /> Recent achievements</h2>
              <dl>
                {club.achievements.map(({ competition, result }) => (
                  <div key={competition}>
                    <dt>{competition}</dt>
                    <dd>{result}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}
        </section>
        {"programme" in club ? (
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
          club.activity && <Activity activity={club.activity} />
        )}
      </div>
      {"programme" in club ? (
        <>
          <VanguardPillars pillars={club.pillars} account={account} />
          <EventPhotos events={club.events} />
        </>
      ) : (
        club.introductions && (
          <Committee posts={club.introductions} heading={club.introductionHeading} />
        )
      )}
    </div>
  );
}

export default function Tribes() {
  const { path } = useLocation();
  const club = profiles.find((p) => base + "/" + p.slug === path.replace(/\/$/, ""));
  return club ? <ClubProfile club={club} /> : <Directory />;
}
