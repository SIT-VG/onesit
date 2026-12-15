import { createHmac, timingSafeEqual } from "node:crypto";
import options from "../src/data/feedback.json" with { type: "json" };

const uuid = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;

function reply(status, data) {
  return Response.json(data, {
    status,
    headers: { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" },
  });
}

async function handle(request, { secret, url, publishableKey }) {
  if (!/^[a-f0-9]{64}$/.test(secret) || !url || !publishableKey) throw Error();
  const sign = (value) => createHmac("sha256", secret).update(value).digest("hex");
  const invalid = () => reply(400, { error: "invalid" });
  const forbidden = () => reply(403, { error: "forbidden" });

  if (request.method !== "POST") return reply(405, { error: "method" });
  if (
    request.headers.get("origin") &&
    request.headers.get("origin") !== new URL(request.url).origin
  ) {
    return forbidden();
  }
  if (request.headers.get("content-type")?.split(";")[0] !== "application/json")
    return invalid();
  const body = await request.text();
  if (body.length > 5000) return invalid();
  let input;
  try {
    input = JSON.parse(body);
  } catch {
    return invalid();
  }
  if (!input || typeof input !== "object") return invalid();
  const { op, audience, category, message, id, status, active, voter, offset = 0 } = input;

  const auth = request.headers.get("authorization");
  if (auth || op === "status" || op === "delete" || (op === "list" && audience === "private")) {
    if (!auth || !/^Bearer [a-f0-9]{64}$/.test(auth)) return forbidden();
    if (!timingSafeEqual(Buffer.from(auth.slice(7)), Buffer.from(sign("moderator:v1"))))
      return forbidden();
  }

  // Never pass unfiltered client fields, IP addresses or moderator keys to the database.
  let payload;
  if (op === "list") {
    if (
      !["private", "public"].includes(audience) ||
      !Number.isSafeInteger(offset) ||
      offset < 0 ||
      offset > 1000000
    )
      return invalid();
    payload = { audience, offset };
  } else if (op === "post") {
    // Reject old private forms. Never turn a private draft into a public post.
    if (
      audience !== "public" ||
      !options.categories.includes(category) ||
      typeof message !== "string" ||
      !message.trim() ||
      message.length > 1000 ||
      message.includes("\0") ||
      input.website
    )
      return invalid();
    payload = { audience, category, message: message.trim() };
  } else {
    if (typeof id !== "string" || !uuid.test(id)) return invalid();
    if (op === "vote") {
      if (typeof active !== "boolean" || typeof voter !== "string" || !uuid.test(voter))
        return invalid();
      payload = {
        id,
        active,
        voter: sign("vote:" + id.toLowerCase() + ":" + voter.toLowerCase()),
      };
    } else if (op === "status" && options.statuses.includes(status)) {
      payload = { id, status };
    } else if (op === "delete") {
      payload = { id };
    } else return invalid();
  }

  if (op === "post" || op === "vote") {
    const network =
      request.headers.get("x-vercel-forwarded-for") ||
      request.headers.get("x-real-ip") ||
      "local";
    payload.bucket = sign(
      "limit:" + op + ":" + Math.floor(Date.now() / 600000) + ":" + network,
    );
  }
  const result = await fetch(url + "/rest/v1/rpc/onesit_feedback", {
    method: "POST",
    headers: { apikey: publishableKey, "Content-Type": "application/json" },
    body: JSON.stringify({ server_key: sign("database:v1"), op, payload }),
    signal: AbortSignal.timeout(8000),
    redirect: "error",
  });
  if (!result.ok) throw Error();
  const data = await result.json();
  if (data.error === "limited") return reply(429, data);
  if (data.error === "missing") return reply(404, data);
  if (op === "list") {
    const entries = data.slice(0, 20);
    return reply(200, {
      entries: auth
        ? entries
        : entries.map(({ id, category, message, created_at, votes }) => ({
            id, category, message, created_at, votes,
          })),
      more: data.length > 20,
    });
  }
  return reply(200, data);
}

export default {
  async fetch(request) {
    try {
      return await handle(request, JSON.parse(process.env.FEEDBACK_CONFIG));
    } catch {
      // Do not put message contents, headers or provider errors in deployment logs.
      return reply(503, { error: "unavailable" });
    }
  },
};
