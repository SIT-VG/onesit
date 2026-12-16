import { expect, test } from "@playwright/test";

test("a section match names its destination and restores the Services filter", async ({ page }) => {
  await page.goto("/services");
  const life = page.getByRole("button", { name: "Life", exact: true });
  await life.click();
  const search = page.getByRole("searchbox");
  await search.fill("MediHub");
  const link = page.getByRole("link", { name: /Useful Links.*Howden MediHub/ });
  await link.click();
  await expect(page.locator("#medihub")).toBeInViewport();
  await page.goBack();
  await expect(life).toHaveAttribute("aria-pressed", "true");
  await expect(search).toHaveValue("MediHub");
  await expect(link).toBeFocused();
});

test("Useful Links is searchable and can be saved as a local shortcut", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const requests: string[] = [];
  page.on("request", (request) => requests.push(request.url()));
  await page.goto("/services");
  const search = page.getByRole("searchbox");
  const links = page.getByRole("link", { name: /^Useful Links/ });
  for (const term of ["Instagram", "Pulse", "timetable", "MediHub"]) {
    await search.fill(term);
    await expect(links).toHaveAttribute("href", "/useful-links#" + term.toLowerCase());
  }
  await expect(page.locator(".service-grid h3")).toHaveText(["Useful Links"]);
  await page.getByRole("button", { name: "Add Useful Links to favourites" }).click();
  await page.goto("/");
  const shortcut = page.getByRole("link", { name: "Useful Links", exact: true });
  await expect(shortcut).toBeVisible();
  expect(requests.some((url) => /UsefulLinks-|\/links\//.test(url))).toBe(false);
  await shortcut.click();
  await expect(page).toHaveURL(/\/useful-links$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Useful Links");
  await expect(page.getByRole("link", { name: "Services", exact: true })).toHaveClass(/active/);
  await page.getByRole("link", { name: "Apps & tools" }).click();
  await expect(page.getByRole("heading", { name: "Apps & tools" })).toBeInViewport();
  expect(requests.some((url) => url.startsWith("https://"))).toBe(false);
  await page.getByRole("link", { name: "All services" }).click();
  await expect(page).toHaveURL(/\/services$/);
  await search.fill("MediHub");
  await links.click();
  await expect(page).toHaveURL(/\/useful-links#medihub$/);
  await expect(page.getByRole("heading", { name: "Howden MediHub" })).toBeInViewport();
  await expect(page.getByRole("link", { name: /Google Play for Howden/ })).toBeInViewport();
});

test("the directory has both app stores, the Chrome extension and the campus channels", async ({
  page,
  context,
}) => {
  const url = "https://t.me/+Fw49IgN2NhVkODY1";
  await page.goto("/useful-links");
  const destinations = await page
    .locator("main a[target=_blank]")
    .evaluateAll((links) => links.map((link) => link.getAttribute("href")));
  expect(destinations).toEqual(
    expect.arrayContaining([
      url,
      "https://chromewebstore.google.com/detail/sit-timetable-grabber/cnffedmfildfgejcckjcmhabbdkpcibh",
      "https://in4sit.singaporetech.edu.sg/",
      ...["singaporetech", "sitsports", "sit.vanguard", "sit.ose", "sit.sams"].map(
        (handle) => `https://www.instagram.com/${handle}/`,
      ),
    ]),
  );
  for (const [name, appleId, packageId] of [
    ["Howden MediHub", "1448228289", "com.skubbs.medihub"],
    ["Brightspace Pulse", "1001688546", "com.d2l.brightspace.student.android"],
  ]) {
    const app = page.getByRole("article", { name });
    await expect(app.getByRole("link", { name: /App Store/ })).toHaveAttribute(
      "href",
      new RegExp(`^https://apps\\.apple\\.com/sg/app/.+/id${appleId}$`),
    );
    await expect(app.getByRole("link", { name: /Google Play/ })).toHaveAttribute(
      "href",
      `https://play.google.com/store/apps/details?id=${packageId}`,
    );
  }
  await context.route(url, (route) =>
    route.fulfill({ contentType: "text/html", body: "<h1>Group invitation</h1>" }),
  );
  const popup = page.waitForEvent("popup");
  await page.getByRole("link", { name: /Voices of .*Punggol/ }).press("Enter");
  const group = await popup;
  await expect(group).toHaveURL(url);
  expect(await group.evaluate(() => [window.opener, document.referrer])).toEqual([null, ""]);
  await group.close();
});

test("guides work with a keyboard on a narrow phone and need no sign-in", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/useful-links");
  const guides = page.locator("details");
  await expect(guides).toHaveCount(3);
  for (const guide of await guides.all()) {
    await guide.locator("summary").press("Enter");
    await expect(guide.getByRole("list")).toBeVisible();
  }
  await expect(guides.nth(0).getByRole("listitem")).toHaveCount(3);
  await expect(guides.nth(1).getByRole("listitem")).toHaveCount(3);
  await expect(guides.nth(0)).toContainText("clinic locator");
  await expect(guides.nth(0)).toContainText("$5");
  await expect(guides.nth(1)).toContainText("Singapore Institute of Technology");
  const timetable = guides.nth(2);
  await expect(timetable).toContainText("Open IN4SIT in Chrome and sign in.");
  await expect(timetable.getByRole("listitem")).toHaveText([
    /Student Homepage.*Course Management/,
    /My Weekly Schedule.*left menu/,
    /Select Display Option.*List View/,
    /EXTRACT MODULE TIMETABLE.*bottom right.*\.ics/,
  ]);
  await expect(timetable).toContainText("Add to Chrome");
  await expect(timetable).not.toContainText(".ica");
  await timetable.locator("img").scrollIntoViewIfNeeded();
  await timetable.locator("img").evaluate((img: HTMLImageElement) => img.decode());
  await expect(page.locator("main input,main form,iframe")).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
    true,
  );
  expect(
    await page
      .locator("main a:visible, main summary")
      .evaluateAll((elements) =>
        elements.every((element) => element.getBoundingClientRect().height >= 44),
      ),
  ).toBe(true);
  await guides.last().locator("summary").press("Space");
  await expect(guides.last().getByRole("list")).toBeHidden();
});

test("Chrome searches open the timetable guide with store and IN4SIT links", async ({
  page,
}) => {
  await page.goto("/services");
  await page.getByRole("searchbox").fill("Chrome extension");
  await page.getByRole("link", { name: /^Useful Links/ }).click();
  await expect(page).toHaveURL(/\/useful-links#timetable$/);
  const card = page.getByRole("article", { name: "SIT Timetable Grabber" });
  await expect(card.getByRole("link")).toHaveCount(2);
  const store = card.getByRole("link", { name: /Chrome Web Store/ });
  await expect(store).toBeInViewport();
  await expect(store).toHaveAttribute(
    "href",
    "https://chromewebstore.google.com/detail/sit-timetable-grabber/cnffedmfildfgejcckjcmhabbdkpcibh",
  );
  await expect(card.getByRole("link", { name: /Open IN4SIT/ })).toHaveAttribute(
    "href",
    "https://in4sit.singaporetech.edu.sg/",
  );
  await expect(card).not.toContainText(/Windows|Releases|GitHub|password|archived/);
});
