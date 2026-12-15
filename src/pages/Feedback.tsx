import { useEffect, useRef, useState } from "preact/hooks";
import { Icon } from "../components/Icon";
import options from "../data/feedback.json";
import "./feedback.css";

type Audience = "private" | "public";
type Entry = {
  id: string;
  message: string;
  category: string;
  created_at: string;
  status: string;
  votes: number;
};
type Page = { entries: Entry[]; more: boolean };

async function send<T>(data: Record<string, unknown>, moderator = ""): Promise<T> {
  const response = await fetch("/api/feedback", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(moderator ? { Authorization: "Bearer " + moderator } : {}),
    },
    body: JSON.stringify(data),
    cache: "no-store",
    redirect: "error",
    referrerPolicy: "no-referrer",
    signal: AbortSignal.timeout(14000),
  }).catch(() => null);
  if (response?.status === 429)
    throw Error("Too many requests from this network. Try again in 10 minutes.");
  if (response?.status === 403)
    throw Error("Access denied. Reopen your private moderator link.");
  if (response?.status === 404) throw Error("This item is unavailable. Refresh the list.");
  if (!response?.ok || !response.headers.get("content-type")?.includes("application/json"))
    throw Error("Feedback is unavailable. Please try again later.");
  return response.json();
}

function Compose({ published }: { published: () => void }) {
  const [audience, setAudience] = useState<Audience>("private");
  const [category, setCategory] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const isPublic = audience === "public";

  return (
    <section class="fb-compose" aria-labelledby="share">
      <h2 id="share">Share feedback</h2>
      <form
        onInput={() => {
          setNotice("");
          setError("");
        }}
        onSubmit={async (event) => {
          event.preventDefault();
          if (busy) return;
          if (!message.trim()) return setError("Enter a message before sending.");
          setBusy(true);
          setError("");
          setNotice("");
          const website = new FormData(event.currentTarget).get("website");
          try {
            await send({ op: "post", audience, category, message, website });
            setMessage("");
            setCategory("");
            setAudience("private");
            setNotice(
              isPublic
                ? "Your suggestion is now public."
                : "Sent privately to the OneSIT moderators.",
            );
            if (isPublic) published();
          } catch (e) {
            setError((e as Error).message);
          } finally {
            setBusy(false);
          }
        }}
      >
        <fieldset disabled={busy}>
          <legend class="sr-only">Who can read this?</legend>
          <div class="fb-switch">
            {(["private", "public"] as const).map((choice) => (
              <label key={choice}>
                <input
                  class="sr-only"
                  type="radio"
                  name="audience"
                  checked={audience === choice}
                  value={choice}
                  onChange={() => setAudience(choice)}
                />
                <span>
                  <Icon name={choice === "private" ? "lock" : "feedback"} />
                  {choice === "private" ? "Private" : "Public"}
                </span>
              </label>
            ))}
          </div>
          <p class="fb-hint" aria-live="polite">
            {isPublic
              ? "Anyone can read this as soon as you post it."
              : "Only OneSIT moderators can read this message."}
          </p>
          <label class="fb-label" for="fb-category">
            Category
          </label>
          <select
            id="fb-category"
            value={category}
            required
            onChange={(e) => setCategory(e.currentTarget.value)}
          >
            <option value="" disabled>
              Choose a category
            </option>
            {options.categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
          <label class="fb-label" for="fb-message">
            Message <span aria-hidden="true">{message.length} / 1000</span>
          </label>
          <textarea
            id="fb-message"
            rows={5}
            required
            maxLength={1000}
            aria-describedby="fb-safety"
            value={message}
            onInput={(e) => setMessage(e.currentTarget.value)}
            placeholder={
              isPublic ? "What would you change on campus?" : "What would you like us to know?"
            }
          />
          <p class="fb-hint" id="fb-safety">
            Leave out names, student IDs and contact details.
          </p>
          <input
            type="text"
            class="fb-trap"
            name="website"
            autocomplete="off"
            tabIndex={-1}
            aria-hidden="true"
          />
          <button class="button button-primary full-width" type="submit">
            {busy ? "Sending…" : isPublic ? "Post publicly" : "Send privately"}{" "}
            <Icon name="arrow" />
          </button>
        </fieldset>
        {error && <p role="alert">{error}</p>}
        {notice && (
          <p role="status" class="fb-success">
            <Icon name="check" />
            {notice}
          </p>
        )}
      </form>
      <details class="fb-privacy">
        <summary>How privacy and voting work</summary>
        <p>
          No sign-in is needed. Moderators see the message, category, time and status. Messages
          stay in Supabase until a moderator removes them.
        </p>
        <p>
          The hosting services process connection data. To limit spam, OneSIT uses a temporary
          code based on your network address. The message record contains no IP address.
        </p>
        <p>
          Each vote uses a separate random code saved in this browser. Clearing browser data
          removes the option to undo your vote.
        </p>
      </details>
    </section>
  );
}

function Vote({ item }: { item: Entry }) {
  const key = "onesit.vote." + item.id;
  const [active, setActive] = useState(() => {
    try {
      return Boolean(localStorage.getItem(key));
    } catch {
      return false;
    }
  });
  const [count, setCount] = useState(item.votes);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    setCount(item.votes);
  }, [item.votes]);

  async function toggle() {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const voter = localStorage.getItem(key) || crypto.randomUUID();
      if (!active) localStorage.setItem(key, voter);
      const result = await send<{ votes: number }>({
        op: "vote",
        id: item.id,
        voter,
        active: !active,
      });
      if (active) localStorage.removeItem(key);
      setCount(result.votes);
      setActive(!active);
    } catch (e) {
      if (!active) {
        try {
          localStorage.removeItem(key);
        } catch {
          /* Storage is disabled. */
        }
      }
      setError(
        e instanceof DOMException ? "Allow browser storage to vote." : (e as Error).message,
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <div>
      <button class="fb-vote" disabled={busy} aria-pressed={active} onClick={toggle}>
        <Icon name="upvote" /> {active ? "Upvoted" : "Upvote"} <strong>{count}</strong>
      </button>
      {error && <p role="alert">{error}</p>}
    </div>
  );
}

function Controls({ item, token, reload }: { item: Entry; token: string; reload: () => void }) {
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function change(status?: string) {
    setError("");
    setBusy(true);
    try {
      await send({ op: status ? "status" : "delete", id: item.id, status }, token);
      reload();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div class="fb-controls">
      {confirm ? (
        <>
          <span>Remove this message permanently?</span>
          <button
            class="button button-outline"
            onClick={() => setConfirm(false)}
            disabled={busy}
          >
            Cancel
          </button>
          <button class="button button-primary" onClick={() => change()} disabled={busy}>
            Confirm removal
          </button>
        </>
      ) : (
        <>
          <select
            aria-label="Change status"
            value={item.status}
            disabled={busy}
            onChange={(e) => change(e.currentTarget.value)}
          >
            {options.statuses.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <button
            class="button button-outline"
            disabled={busy}
            onClick={() => setConfirm(true)}
          >
            Remove
          </button>
        </>
      )}
      {error && <p role="alert">{error}</p>}
    </div>
  );
}

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Singapore",
});

function Board({ token, audience }: { token: string; audience: Audience }) {
  const [page, setPage] = useState<Page>();
  const [offset, setOffset] = useState(0);
  const [update, setUpdate] = useState(0);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(true);
  const heading = useRef<HTMLHeadingElement>(null);
  const privateView = audience === "private";
  const refresh = () => setUpdate((v) => v + 1);
  useEffect(() => {
    let current = true;
    setBusy(true);
    setError("");
    send<Page>({ op: "list", audience, offset }, token)
      .then((data) => {
        if (!current) return;
        if (offset && !data.entries.length) setOffset(offset - 20);
        else setPage(data);
      })
      .catch((e) => {
        if (current) {
          setError(e.message);
          setPage(undefined);
        }
      })
      .finally(() => {
        if (current) setBusy(false);
      });
    return () => {
      current = false;
    };
  }, [token, audience, offset, update]);

  function move(next: number) {
    setOffset(next);
    heading.current?.focus();
  }
  return (
    <section class="fb-board" aria-labelledby="fb-board-title">
      <div class="fb-heading">
        <h2 id="fb-board-title" tabIndex={-1} ref={heading}>
          {privateView ? "Private inbox" : "Public suggestions"}
        </h2>
        <button
          class="fb-reload"
          onClick={refresh}
          disabled={busy}
          aria-label="Refresh messages"
        >
          <Icon name="refresh" />
        </button>
      </div>
      {error && <p role="alert">{error}</p>}
      {!page && busy && <p role="status">Loading messages…</p>}
      {page && !page.entries.length && (
        <div class="fb-empty">
          <Icon name={privateView ? "lock" : "feedback"} width="34" height="34" />
          <h3>{privateView ? "Your inbox is empty" : "No public suggestions yet"}</h3>
          <p>
            {privateView
              ? "Private messages appear here."
              : "Choose Public to share an idea that other students can upvote."}
          </p>
        </div>
      )}
      {page?.entries.map((item) => (
        <article key={item.id} class="fb-entry">
          <header>
            <strong>{item.category}</strong>
            <time dateTime={item.created_at}>
              {dateFormat.format(new Date(item.created_at))}
            </time>
            <span data-status={item.status}>{item.status}</span>
          </header>
          <p>{item.message}</p>
          {token ? (
            <>
              {!privateView && (
                <small>
                  {item.votes} {item.votes === 1 ? "upvote" : "upvotes"}
                </small>
              )}
              <Controls item={item} token={token} reload={refresh} />
            </>
          ) : (
            <Vote item={item} />
          )}
        </article>
      ))}
      {page && (offset > 0 || page.more) && (
        <div class="fb-controls">
          <button
            class="button button-outline"
            disabled={busy || offset === 0}
            onClick={() => move(offset - 20)}
          >
            Newer
          </button>
          <button
            class="button button-outline"
            disabled={busy || !page.more}
            onClick={() => move(offset + 20)}
          >
            Older
          </button>
        </div>
      )}
    </section>
  );
}

export default function Feedback() {
  const [token, setToken] = useState("");
  const [audience, setAudience] = useState<Audience>("public");
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    const hash = window.location.hash;
    if (hash.startsWith("#moderate=")) {
      history.replaceState(history.state, "", window.location.pathname);
      setToken(hash.slice(10));
      setAudience("private");
    }
  }, []);
  return (
    <div class="page feedback">
      <div class="fb-nav">
        <a class="back-link" href="/">
          <Icon name="back" /> Home
        </a>
        {!token && (
          <a class="back-link fb-jump" href="#fb-board-title">
            View suggestions <Icon name="arrow" />
          </a>
        )}
      </div>
      <header class="page-heading">
        <div>
          <h1>{token ? "Feedback moderation" : "Anonymous feedback"}</h1>
        </div>
        {token && (
          <button
            class="button button-outline"
            onClick={() => {
              setAudience("public");
              setToken("");
            }}
          >
            Exit moderation
          </button>
        )}
      </header>
      {token && (
        <div class="fb-switch fb-tabs">
          {(["private", "public"] as const).map((value) => (
            <button
              key={value}
              aria-pressed={audience === value}
              onClick={() => setAudience(value)}
            >
              {value === "private" ? "Private inbox" : "Public suggestions"}
            </button>
          ))}
        </div>
      )}
      <div class={token ? "fb-moderation" : "fb-layout"}>
        {!token && <Compose published={() => setRevision((n) => n + 1)} />}
        <Board key={audience + Boolean(token) + revision} audience={audience} token={token} />
      </div>
    </div>
  );
}
