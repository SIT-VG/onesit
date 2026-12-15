import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { createHmac } from "node:crypto";
import handler from "../api/feedback.js";

const secret = "b".repeat(64);
const key = createHmac("sha256", secret).update("moderator:v1").digest("hex");
const id = "fb660564-e3ec-4edb-a74e-dbd047cfcc91";
const post = {
  op: "post",
  audience: "public",
  category: "Academic events",
  message: "Example",
};
const upstream = vi.fn();

beforeEach(() => {
  vi.stubEnv(
    "FEEDBACK_CONFIG",
    JSON.stringify({ secret, url: "https://example.invalid", publishableKey: "synthetic" }),
  );
  vi.stubGlobal("fetch", upstream);
  upstream.mockReset();
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

async function call(input: object, token?: string) {
  return handler.fetch(
    new Request("https://example.org/api/feedback", {
      method: "POST",
      body: JSON.stringify(input),
      headers: {
        "Content-Type": "application/json",
        "x-vercel-forwarded-for": "192.0.2.42",
        ...(token ? { authorization: "Bearer " + token } : {}),
      },
    }),
  );
}

it("requires a moderator capability for private reads, removals and status updates", async () => {
  for (const input of [
    { op: "list", audience: "private" },
    { op: "list", audience: "public" },
    { op: "delete", id },
    { op: "status", id, status: "Resolved" },
  ]) {
    if (input.audience !== "public") expect((await call(input)).status).toBe(403);
    expect((await call(input, "e".repeat(64))).status).toBe(403);
  }
  expect(upstream).not.toHaveBeenCalled();
  upstream.mockResolvedValueOnce(Response.json([]));
  const res = await call({ op: "list", audience: "private" }, key);
  expect(res.status).toBe(200);
  expect(res.headers.get("cache-control")).toContain("no-store");
  expect(upstream.mock.calls[0][1].body).not.toContain(key);
});

it("rejects private drafts from older clients instead of publishing them", async () => {
  for (const audience of ["private", undefined]) {
    const draft = { ...post, category: "Other", audience };
    expect((await call(draft)).status).toBe(400);
    expect((await call(draft, key)).status).toBe(400);
  }
  expect(upstream).not.toHaveBeenCalled();
});

it("keeps internal status fields out of the student board", async () => {
  const fields = { id, category: "Other", message: "Example", votes: 4, created_at: "2026-12-01" };
  const entry = { ...fields, status: "Under Review", audience: "public" };
  const list = { op: "list", audience: "public" };
  upstream.mockImplementation(() => Response.json([entry]));
  expect(await (await call(list)).json()).toEqual({ entries: [fields], more: false });
  expect(await (await call(list, key)).json()).toEqual({ entries: [entry], more: false });
});

it("checks the audience, category, message and spam field before writing", async () => {
  const valid = { ...post, category: "Food" };
  for (const input of [
    post,
    { ...valid, audience: "unknown" },
    { ...valid, message: "   " },
    { ...valid, message: "a".repeat(1001) },
    { ...valid, website: "spam" },
  ]) {
    expect((await call(input)).status).toBe(400);
  }
  expect(upstream).not.toHaveBeenCalled();
  upstream.mockResolvedValueOnce(Response.json({ id }));
  const res = await call({
    ...valid,
    email: "synthetic@example.org",
    status: "Resolved",
    bucket: "spoof",
  });
  expect(res.status).toBe(200);
  const { payload } = JSON.parse(upstream.mock.calls[0][1].body);
  expect(payload).toEqual({
    message: "Example",
    audience: "public",
    category: "Food",
    bucket: expect.stringMatching(/^[a-f0-9]{64}$/),
  });
  expect(upstream.mock.calls[0][1].body).not.toContain("192.0.2.42");
});

it("returns useful failure codes without leaking provider details", async () => {
  upstream.mockResolvedValueOnce(Response.json({ error: "limited" }));
  expect((await call({ ...post, category: "Other" })).status).toBe(429);
  upstream.mockResolvedValueOnce(Response.json({ details: "sensitive" }, { status: 500 }));
  const response = await call({ op: "list", audience: "public" });
  expect(response.status).toBe(503);
  expect(await response.json()).toEqual({ error: "unavailable" });
});
