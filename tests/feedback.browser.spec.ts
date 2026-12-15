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

test("Home opens anonymous feedback, defaults to private and posts public suggestions immediately", async ({
  page,
}) => {
  const posts: (typeof example)[] = [];
  let votes = 2;
  await page.setViewportSize({ width: 320, height: 810 });
  await page.route("**/api/feedback", async (route) => {
    const input = route.request().postDataJSON();
    if (input.op === "post") {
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
        entries: [...posts.filter((p) => p.audience === "public"), example],
        more: false,
      },
    });
  });
  await page.goto("/");
  const link = page.getByRole("link", { name: /Anonymous feedback/ });
  await expect(link).toHaveAttribute("href", "/feedback");
  await link.press("Enter");
  await expect(page.getByRole("radio", { name: "Private" })).toBeChecked();
  await page.getByLabel("Category").selectOption("Facilities");
  await page.locator("textarea").fill("A private test message");
  await page.getByRole("button", { name: "Send privately" }).click();
  await expect(page.locator("form").getByRole("status")).toContainText("Sent privately");
  expect(posts[0].audience).toBe("private");
  await expect(page.locator("article")).toHaveCount(1);
  await page.getByText("Public", { exact: true }).click();
  await expect(page.locator(".fb-hint").first()).toContainText("as soon as you post");
  await page.getByLabel("Category").selectOption("Student life");
  await page.locator("textarea").fill("More study spaces <b>please</b>");
  await page.getByRole("button", { name: "Post publicly" }).click();
  await expect(page.locator("article").first()).toContainText(
    "More study spaces <b>please</b>",
  );
  await expect(page.getByRole("radio", { name: "Private" })).toBeChecked();
  await expect(page.locator("article")).toHaveCount(2);
  await expect(page.locator("main")).not.toContainText("A private test message");
  const vote = page.locator(".fb-vote").last();
  await vote.click();
  await expect(vote).toHaveText("Upvoted 3");
  await vote.click();
  await expect(vote).toHaveText("Upvote 2");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test("the private link is removed from the address and only authorises this view", async ({
  page,
}) => {
  const token = "a".repeat(64);
  let removed = false;
  let status = "New";
  await page.route("**/api/feedback", async (route) => {
    const request = route.request();
    const input = request.postDataJSON();
    const admin = request.headers().authorization === "Bearer " + token;
    if (input.op !== "list" || input.audience === "private") expect(admin).toBe(true);
    if (input.op === "delete") removed = true;
    if (input.op === "status") status = input.status;
    return route.fulfill({
      json:
        input.op === "list"
          ? {
              entries: removed
                ? []
                : [
                    {
                      ...example,
                      status,
                      message:
                        input.audience === "private" ? "Only for moderators" : example.message,
                    },
                  ],
              more: false,
            }
          : { ok: true },
    });
  });
  await page.goto("/feedback#moderate=" + token);
  await expect(page.locator("article")).toContainText("Only for moderators");
  expect(page.url()).not.toContain(token);
  expect(
    await page.evaluate(() => JSON.stringify([localStorage, sessionStorage])),
  ).not.toContain(token);
  await page.getByRole("button", { name: "Public suggestions" }).click();
  await expect(page.locator("article")).toContainText(example.message);
  await page.getByRole("combobox").selectOption("In Progress");
  await expect(page.locator("[data-status]")).toHaveText("In Progress");
  await page.getByRole("button", { name: "Remove", exact: true }).click();
  await page.getByRole("button", { name: "Confirm removal" }).click();
  await expect(page.locator("article")).toHaveCount(0);
  await page.getByRole("button", { name: "Exit moderation" }).click();
  await expect(page.getByRole("button", { name: "Send privately" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Private inbox" })).toHaveCount(0);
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
  await page.getByRole("button", { name: "Send privately" }).click();
  await expect(page.getByRole("alert")).toContainText("10 minutes");
  await expect(page.locator("textarea")).toHaveValue("Keep this draft");
});
