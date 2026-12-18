import { test, expect } from "@playwright/test";

const example = {
  id: "62484727-ac19-43f1-8551-03550a4cd605",
  audience: "public",
  message: "Could we add a water cooler near the studios?",
  category: "Facilities",
  created_at: "2026-12-10T01:00:00Z",
  status: "New",
  votes: 2,
};

test("Home opens public-only feedback and suggestions appear immediately", async ({
  page,
}) => {
  const posts: (typeof example)[] = [];
  let votes = 2;
  await page.setViewportSize({ width: 320, height: 810 });
  await page.route("**/api/feedback", async (route) => {
    const input = route.request().postDataJSON();
    expect(route.request().headers().authorization).toBeUndefined();
    if (input.op === "post") {
      expect(input.audience).toBe("public");
      posts.push({ ...example, ...input, id: "synthetic-" + posts.length });
      return route.fulfill({ json: { ok: true } });
    }
    if (input.op === "vote") {
      expect(input.voter).toBeTruthy();
      votes = input.active ? 3 : 2;
      return route.fulfill({ json: { votes } });
    }
    expect(input.audience).toBe("public");
    return route.fulfill({
      json: {
        entries: [...posts, example],
        more: false,
      },
    });
  });
  await page.goto("/");
  const link = page.getByRole("link", { name: /Anonymous feedback/ });
  await expect(link).toHaveAttribute("href", "/feedback");
  await link.press("Enter");
  await expect(page.getByRole("radio")).toHaveCount(0);
  await expect(page.locator("main")).not.toContainText(/private|moderat|how privacy and voting work/i);
  await expect(page.locator(".fb-hint")).toContainText("Anyone can read your post");
  await expect(page.locator("article")).toHaveCount(1);
  await expect(page.locator("[data-status]")).toHaveCount(0);
  await page.getByLabel("Category").selectOption("Student life");
  await page.locator("textarea").fill("More study spaces <b>please</b>");
  await page.getByRole("button", { name: "Post publicly" }).click();
  await expect(page.locator("article").first()).toContainText(
    "More study spaces <b>please</b>",
  );
  await expect(page.locator("form").getByRole("status")).toHaveText("Your suggestion is now public.");
  await expect(page.locator("textarea")).toHaveValue("");
  expect(posts).toHaveLength(1);
  await expect(page.locator("article")).toHaveCount(2);
  const vote = page.locator(".fb-vote").last();
  await vote.click();
  await expect(vote).toHaveText("Upvoted 3");
  await vote.click();
  await expect(vote).toHaveText("Upvote 2");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test("moderation opens only public suggestions and clears the private link", async ({
  page,
}) => {
  const token = "a".repeat(64);
  let removed = false;
  let status = "New";
  let votes = example.votes;
  await page.route("**/api/feedback", async (route) => {
    const request = route.request();
    const input = request.postDataJSON();
    const admin = request.headers().authorization === "Bearer " + token;
    if (input.op === "list") expect(input.audience).toBe("public");
    else expect(admin).toBe(true);
    if (input.op === "delete") removed = true;
    if (input.op === "status") status = input.status;
    return route.fulfill({
      json:
        input.op === "list"
          ? {
              entries: removed ? [] : [{ ...example, status, votes }],
              more: false,
            }
          : { ok: true },
    });
  });
  await page.goto("/feedback#moderate=" + token);
  await expect(page.getByRole("heading", { name: "Feedback moderation" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Public suggestions" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Public suggestions" })).toHaveCount(0);
  await expect(page.locator("main")).not.toContainText(/private archive/i);
  await expect(page.locator("article")).toContainText(example.message);
  expect(page.url()).not.toContain(token);
  expect(
    await page.evaluate(() => JSON.stringify([localStorage, sessionStorage])),
  ).not.toContain(token);
  await expect(page.locator("article")).toContainText("2 upvotes");
  votes = 3;
  await page.getByRole("button", { name: "Refresh messages" }).click();
  await expect(page.locator("article")).toContainText("3 upvotes");
  await page.getByRole("combobox").selectOption("In Progress");
  await expect(page.locator("[data-status]")).toHaveText("In Progress");
  await page.getByRole("button", { name: "Remove", exact: true }).click();
  await page.getByRole("button", { name: "Confirm removal" }).click();
  await expect(page.locator("article")).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "No public suggestions yet" })).toBeVisible();
  await page.getByRole("button", { name: "Exit moderation" }).click();
  await expect(page.getByRole("button", { name: "Post publicly" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Private archive" })).toHaveCount(0);
  await expect(page.locator("main")).not.toContainText(/private|moderat/i);
});

test("an invalid link cannot open the management view", async ({ page }) => {
  await page.route("**/api/feedback", (route) => route.request().headers().authorization
    ? route.fulfill({ status: 403, json: {} })
    : route.fulfill({ json: { entries: [], more: false } }));
  await page.goto("/feedback#moderate=" + "e".repeat(64));
  await expect(page.getByRole("alert")).toContainText("Access denied");
  await expect(page.locator("main")).not.toContainText(/private|moderat/i);
  await expect(page.locator(".fb-controls, .fb-moderation")).toHaveCount(0);
  expect(page.url()).not.toContain("#moderate");
});

test("a static preview links to live feedback when the endpoint is absent", async ({ page }) => {
  await page.route("**/api/feedback", (route) =>
    route.fulfill({ status: 404, contentType: "text/html", body: "Page not found" }),
  );
  await page.goto("/feedback");
  await expect(page.getByRole("link", { name: "Open live feedback" })).toHaveAttribute(
    "href", "https://onesit.app/feedback",
  );
  await expect(page.getByRole("alert")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Post publicly" })).toHaveCount(0);
});

test("only a missing suggestion gets the removal message", async ({ page }) => {
  let first = true;
  await page.route("**/api/feedback", (route) => {
    if (first) {
      first = false;
      return route.fulfill({ status: 404, json: { error: "not_found" } });
    }
    return route.request().postDataJSON().op === "list"
      ? route.fulfill({ json: { entries: [example], more: false } })
      : route.fulfill({ status: 404, json: { error: "missing" } });
  });
  await page.goto("/feedback");
  await expect(page.getByRole("alert")).toContainText("Feedback is unavailable");
  await page.getByRole("button", { name: "Refresh messages" }).click();
  await page.locator(".fb-vote").click();
  await expect(page.getByRole("alert")).toContainText("This suggestion has been removed");
});

test("rate limits leave the draft intact", async ({ page }) => {
  await page.route("**/api/feedback", (route) =>
    route.request().postDataJSON().op === "post"
      ? route.fulfill({ status: 429, json: {} })
      : route.fulfill({ json: { entries: [], more: false } }),
  );
  await page.goto("/feedback");
  await page.getByLabel("Category").selectOption("Other");
  await page.locator("textarea").fill("Keep this draft");
  await page.getByRole("button", { name: "Post publicly" }).click();
  await expect(page.getByRole("alert")).toContainText("10 minutes");
  await expect(page.locator("textarea")).toHaveValue("Keep this draft");
});
