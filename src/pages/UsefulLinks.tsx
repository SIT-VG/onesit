import type { ComponentChildren } from "preact";
import { useServiceSection } from "../lib/use-service-section";
import { Icon } from "../components/Icon";
import { SocialIcon } from "../components/SocialIcon";
import { instagramAccounts, tools, voicesOfPunggol } from "../data/useful-links";
import "./useful-links.css";

const symbols = {
  in4sit: "M3 3h7v18H3zM14 3h4l4 7v11h-5V11l-3-5z",
  campus: "M2 20h20M4 20V8l9-4v16M13 10h7v10M7 11h2m-2 4h2m7-1h1m-1 3h1",
  sports:
    "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M2 12h20M12 2v20M5 5a10 10 0 0 1 0 14M19 5a10 10 0 0 0 0 14",
  voice: "M3 9h6l9-5v16l-9-5H3zM9 9v6m-4 0 2 5h3l-2-5m13-5v4",
  people:
    "M16 21v-2a6 6 0 0 0-12 0v2M14 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0m3-3a4 4 0 0 1 0 7m1 3q4 1 4 7",
  cap: "m2 9 10-5 10 5-10 5zM6 11v6q6 5 12 0v-6m4-2v7",
  apple:
    "M17.6 1c.1 1.4-.5 2.7-1.3 3.7-.9 1-2.2 1.7-3.6 1.6-.2-1.4.6-2.8 1.4-3.6C15 1.8 16.4 1.1 17.6 1ZM21 8.3a5 5 0 0 0-2.4 4.3c0 2.1 1.4 3.7 3 4.4-.4 1.2-1.1 2.4-1.8 3.4-1 1.4-2 2.8-3.6 2.7-1.4 0-1.9-.9-3.8-.9-1.8 0-2.5.9-3.8.9-1.6.1-2.7-1.5-3.7-2.9-2.1-3.1-3.6-8.4-1.4-11.7a5.7 5.7 0 0 1 4.8-2.7c1.5 0 3 1 4 1 1 0 2.8-1.2 4.6-1.1 1.9.1 3.2.9 4.1 2.6Z",
  play: "M3 2.9 12.1 12 3 21.1ZM4.2 2l11.6 6.5-2.7 2.5ZM4.2 22l8.9-9 2.7 2.5Zm10-10 2.9-2.8 3.8 2.1q1.1.7 0 1.4l-3.8 2.1Z",
};

function SymbolIcon({ name }: { name: keyof typeof symbols | "chrome" }) {
  if (name === "chrome")
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
        <path fill="#ea4335" d="M2.47 6.5A11 11 0 0 1 21.53 6.5H12L7.24 14.75Z" />
        <path fill="#fbbc04" d="M21.53 6.5A11 11 0 0 1 12 23L16.76 14.75 12 6.5Z" />
        <path fill="#34a853" d="M12 23A11 11 0 0 1 2.47 6.5L7.24 14.75H16.76Z" />
        <circle cx="12" cy="12" r="4.8" fill="#4285f4" stroke="white" stroke-width="1.4" />
      </svg>
    );
  const solid = name === "apple" || name === "play";
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill={solid ? "currentColor" : "none"}
      stroke={solid ? "none" : "currentColor"}
      stroke-width="1.65"
      stroke-linejoin="round"
      stroke-linecap="round"
    >
      <path d={symbols[name]} />
    </svg>
  );
}

function ExternalLink({
  url,
  className,
  children,
}: {
  url: string;
  className: string;
  children: ComponentChildren;
}) {
  return (
    <a class={className} href={url} target="_blank" rel="noopener noreferrer">
      {children}
      <Icon name="external" class="links-out" />
      <span class="sr-only"> Opens in a new tab</span>
    </a>
  );
}

function Community() {
  return (
    <section class="links-community" aria-labelledby="community-title">
      <h2 id="community-title" tabIndex={-1}>
        Community
      </h2>
      <ExternalLink url={voicesOfPunggol} className="links-telegram">
        <span class="links-scene" aria-hidden="true">
          <img src="/links/punggol.svg" width="480" height="114" alt="" />
          <svg viewBox="0 0 480 114" fill="none">
            <path fill="#c72535" d="m152 19 50-10-31 33-3-14z" />
            <path fill="#fff1e9" d="m163 25 33-14-28 17z" />
            <path fill="#8e2739" d="m163 25 5 3 3 14z" />
          </svg>
        </span>
        <span class="links-avatar plane">
          <SocialIcon name="telegram" />
        </span>
        <span class="links-label">
          <strong>Voices of SIT Punggol</strong>Telegram group
        </span>
      </ExternalLink>
      <div class="links-instagram">
        <h3 id="instagram" tabIndex={-1}>
          <SocialIcon name="instagram" />
          Instagram
        </h3>
        <ul>
          {instagramAccounts.map(({ name, handle, icon }) => (
            <li key={handle}>
              <ExternalLink
                url={`https://www.instagram.com/${handle}/`}
                className="links-account"
              >
                <span class={`links-avatar ${icon}`}>
                  <SymbolIcon name={icon} />
                </span>
                <span class="links-label">
                  <strong>{name}</strong>@{handle}
                </span>
              </ExternalLink>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Tool({ tool }: { tool: (typeof tools)[number] }) {
  return (
    <article class="links-tool" aria-labelledby={tool.id}>
      <div class="links-tool-title">
        <img src={`/links/${tool.id}.svg`} alt="" width="56" height="56" />
        <div>
          <h3 id={tool.id} tabIndex={-1}>
            {tool.name}
          </h3>
          <p>{tool.description}</p>
        </div>
      </div>
      <div class="links-actions">
        {tool.links.map((link) => (
          <ExternalLink key={link.url} url={link.url} className="links-download">
            <SymbolIcon name={link.icon} />
            <span>
              {"platform" in link && <small>{link.platform}</small>}
              {link.label}
              <span class="sr-only"> for {tool.name}</span>
            </span>
          </ExternalLink>
        ))}
      </div>
      <details class="links-guide">
        <summary>
          <Icon name="book" />
          {tool.guide}
          <Icon name="chevron" />
        </summary>
        <div class="links-instructions">
          {"setup" in tool && <div class="links-setup">{tool.setup}</div>}
          <ol>
            {tool.steps.map((step, index) => (
              <li key={index}>{step}</li>
            ))}
          </ol>
          {"illustration" in tool && (
            <img
              class="links-example"
              src={tool.illustration}
              alt=""
              width="340"
              height="214"
              loading="lazy"
            />
          )}
          {"note" in tool && <p>{tool.note}</p>}
          {"help" in tool && (
            <ExternalLink url={tool.help.url} className="links-help">
              {tool.help.label}
            </ExternalLink>
          )}
        </div>
      </details>
    </article>
  );
}

export default function UsefulLinks() {
  useServiceSection(".useful-links");

  return (
    <div class="page useful-links">
      <a class="back-link" href="/services">
        <Icon name="back" />
        All services
      </a>
      <div class="page-heading">
        <h1>Useful Links</h1>
        <a class="links-jump" href="#apps">
          Apps &amp; tools <Icon name="arrow" />
        </a>
      </div>
      <div class="links-columns">
        <Community />
        <section aria-labelledby="apps">
          <h2 id="apps">Apps &amp; tools</h2>
          <div class="links-tools">
            {tools.map((tool) => (
              <Tool key={tool.id} tool={tool} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
