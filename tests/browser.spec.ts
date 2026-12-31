import { test, expect } from "@playwright/test";
import fs from "node:fs/promises";
import path from "node:path";
for (const width of [320, 360, 430]) {
  test(`primary pages fit a ${width}px phone`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    for (const route of ["/", "/services", "/useful-links", "/support", "/more", "/about"]) {
      await page.goto(route);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= window.innerWidth,
        ),
      ).toBe(true);
      await expect(page.getByRole("navigation", { name: "Main navigation" })).toBeVisible();
    }
  });
}
test("the Vanguard credit and About link move between the sidebar and phone footer", async ({ page }) => {
  await page.goto("/");
  const header = page.locator(".app-header");
  const subtitle = header.getByText("Your campus companion.", { exact: true });
  await expect(header).not.toContainText("SIT Punggol");
  const sidebar = page.locator(".rail-bottom");
  const footer = page.getByRole("contentinfo");
  const credit = "A Vanguard Student-led Initiative";
  for (const width of [1440, 721, 720, 320]) {
    await page.setViewportSize({ width, height: 844 });
    const desktop = width > 720;
    await expect(subtitle).toBeVisible({ visible: desktop });
    await expect(sidebar).toBeVisible({ visible: desktop });
    await expect(footer).toBeVisible({ visible: !desktop });
    const region = desktop ? sidebar : footer;
    await expect(region.locator(".vanguard-credit")).toHaveText(credit);
    await expect(region.getByText("Not affiliated with SIT.", { exact: true })).toBeVisible();
    await expect(region.getByRole("link")).toHaveAttribute("href", "/about");
    if (desktop) {
      const logo = page.getByRole("link", { name: "OneSIT home" });
      const nav = page.getByRole("navigation", { name: "Main navigation" });
      const tagline = (await subtitle.boundingBox())!;
      expect(tagline.y).toBeGreaterThan((await logo.boundingBox())!.y);
      expect(tagline.y).toBeLessThan((await nav.boundingBox())!.y);
    } else {
      await footer.scrollIntoViewIfNeeded();
      const box = (await footer.boundingBox())!;
      expect(box.y + box.height).toBeLessThan((await page.locator(".navigation").boundingBox())!.y);
    }
  }
  await footer.getByRole("link", { name: "About OneSIT" }).click();
  await expect(page).toHaveURL(/\/about$/);
});

test("desktop pages share a left edge when their content widths differ", async ({ page }) => {
  for (const width of [1440, 1696, 1920]) {
    await page.setViewportSize({ width, height: 960 });
    await page.goto("/services");
    const content = page.locator("main > .page");
    const sidebar = page.locator(".app-header");
    const start = (await content.boundingBox())!.x;
    const rail = (await sidebar.boundingBox())!.x;
    for (const route of ["/", "/events", "/more", "/about"]) {
      await page.goto(route);
      const box = (await content.boundingBox())!;
      expect(box.x, `${route} at ${width}px`).toBe(start);
      expect((await sidebar.boundingBox())!.x).toBe(rail);
      if (route === "/more" || route === "/about") expect(box.width).toBe(780);
    }
  }
});

test("all four tabs remain in reach on short landscape screens", async ({ page }) => {
  await page.goto("/");
  for (const height of [294, 320, 390]) {
    await page.setViewportSize({ width: 780, height });
    const links = page.getByRole("navigation", { name: "Main navigation" }).getByRole("link");
    await expect(links).toHaveCount(4);
    for (const link of await links.all()) await expect(link).toBeInViewport({ ratio: 1 });
  }
  await page.locator(".navigation a[href='/more']").click();
  await expect(page.locator("h1")).toHaveText("Your OneSIT");
});

test("tabbing through date settings keeps focus above the bottom bar", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/more");
  const save = page.getByRole("button", { name: "Save my dates" });
  for (let i = 0; i < 30; i++) {
    await page.keyboard.press("Tab");
    if (await save.evaluate(el => el === document.activeElement)) break;
  }
  await expect(save).toBeFocused();
  const box = (await save.boundingBox())!;
  expect(box.y + box.height).toBeLessThan((await page.locator(".navigation").boundingBox())!.y);
});

test("mobile navigation stays above the page throughout a tab switch", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/", { waitUntil: "networkidle" });
  const nav = page.getByRole("navigation", { name: "Main navigation" });
  const services = nav.getByRole("link", { name: "Services" });
  const clip = (await nav.boundingBox())!;

  // A snapshot can cover a bar that is still visible in the DOM. Pause the
  // transition and compare the actual pixels with the settled navigation.
  const snapshot = await services.evaluateHandle(async (link) => {
    link.click();
    const { activeViewTransition: transition } = document as Document & {
      activeViewTransition: ViewTransition;
    };
    await transition.ready;
    for (const animation of document.getAnimations()) {
      if (
        animation.effect instanceof KeyframeEffect &&
        animation.effect.pseudoElement?.startsWith("::view-transition")
      ) {
        animation.pause();
        animation.currentTime = 60;
      }
    }
    return transition;
  });
  const during = await page.screenshot({ clip });
  await snapshot.evaluate(async (transition) => {
    transition.skipTransition();
    await transition.finished;
  });
  await expect(services).toHaveAttribute("aria-current", "page");
  const settled = await page.screenshot({ clip });
  expect(during.equals(settled)).toBe(true);
});
test("mobile services retain icons, disabled state and favourites", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const requests: string[] = [];
  page.on("request", (r) => requests.push(r.url()));
  await page.goto("/services");
  await expect(
    page.getByRole("heading", { name: "All of SIT in one place." }),
  ).toBeVisible();
  const previews = page.locator(".service-soon");
  await expect(previews.locator("h3")).toHaveText(["Campus Facilities", "GPA Calculator"]);
  await expect(previews.locator("a, button")).toHaveCount(0);
  for (const card of await previews.all()) {
    await expect(card).toContainText("Coming soon");
    const icon = card.locator("img");
    await icon.scrollIntoViewIfNeeded();
    await expect.poll(() => icon.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
    await expect(icon).toHaveCSS("filter", "grayscale(1)");
  }
  await page
    .getByRole("button", { name: "Add ReadyTalent to favourites", exact: true })
    .click();
  await page
    .getByRole("navigation", { name: "Main navigation" })
    .getByRole("link", { name: "Home", exact: true })
    .click();
  await expect(
    page.getByRole("link", { name: /ReadyTalent.*Opens in a new tab/ }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("link", { name: /ReadyTalent.*Opens in a new tab/ }),
  ).toBeVisible();
  expect(requests.some((url) => url.includes("newsletter.worker"))).toBe(false);
  expect(requests.some((url) => url.startsWith("https://"))).toBe(false);
});
test("GPA Calculator is a searchable preview under Study", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto("/services");
  await page.getByRole("button", { name: "Study", exact: true }).click();
  for (const query of ["GPA", "grade point average", "module grades"]) {
    await page.getByRole("searchbox").fill(query);
    await expect(page.locator(".service-grid h3")).toHaveText(["GPA Calculator"]);
    await expect(page.locator(".service-grid")).toContainText("Coming soon");
    await expect(page.locator(".service-grid a, .service-grid button")).toHaveCount(0);
  }
  await page.getByRole("button", { name: "Campus", exact: true }).click();
  await expect(page.getByText("No services found")).toBeVisible();
});
test("Services separates planned facilities from the working RBS link", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto("/services");
  const search = page.getByRole("searchbox");
  const preview = page.locator(".service-soon");
  for (const query of [
    "lectorial number",
    "showers",
    "shower facilities",
    "IT Helpdesk",
    "OSE office",
    "Alumni Base Station",
    "study spaces",
    "study locations",
  ]) {
    await search.fill(query);
    await expect(preview).toContainText(query);
    await expect(preview).toContainText("Coming soon");
    await expect(preview.locator("a, button")).toHaveCount(0);
  }
  await search.fill("room availability");
  await expect(page.locator(".service-grid h3")).toHaveText(["RBS", "Campus Facilities"]);
  await expect(page.getByRole("link", { name: /^RBS/ })).toHaveAttribute(
    "href", "https://rbs.singaporetech.edu.sg/",
  );
  await expect(preview).toContainText("room availability");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});
test("About OneSIT links to the feature form without a Coming Soon page", async ({ page }) => {
  for (const route of ["/", "/more"]) {
    await page.goto(route);
    await expect(page.locator('a[href="/coming-soon"]')).toHaveCount(0);
  }
  await page.getByRole("main").getByRole("link", { name: "About OneSIT" }).click();
  await expect(page).toHaveURL(/\/about$/);
  const plan = page.getByRole("region", { name: "Planned for Campus Facilities" });
  await expect(plan.getByRole("listitem")).toHaveText([
    /lectorial numbers.*block.*room/,
    /shower facilities/,
    /IT Helpdesk.*OSE office.*Alumni Base Station/,
    /study spaces by block/,
    /room availability/,
  ]);
  await expect(plan.getByRole("link", { name: "Book a room in RBS" })).toHaveAttribute(
    "href", "https://rbs.singaporetech.edu.sg/",
  );
  const calculator = page.getByRole("region", { name: "Proposed GPA Calculator" });
  await expect(calculator).toContainText("trimester and cumulative grade point average");
  await expect(calculator).toContainText("module grades and credits");
  const suggestion = page.getByRole("link", { name: "Suggest a feature on GitHub" });
  await expect(suggestion).toHaveAttribute(
    "href",
    "https://github.com/SIT-VG/onesit/issues/new?template=feature.yml",
  );
  await expect(suggestion).toHaveAttribute("target", "_blank");
  await expect(suggestion).toHaveAttribute("rel", "noopener noreferrer");
  await expect(page.getByRole("link", { name: "Find OneSIT on GitHub" })).toBeVisible();
  const response = await page.goto("/coming-soon");
  expect(response?.status()).toBe(404);
});
test("dates are calculated in Singapore time and overrides persist", async ({
  page,
}) => {
  await page.clock.install({ time: new Date("2026-11-18T12:00:00+08:00") });
  await page.goto("/");
  await expect(page.locator(".dock-week")).toContainText("Week 12");
  await expect(page.locator(".dock-countdown-value")).toContainText("12 days");
  await page.goto("/more");
  await expect(page.locator("#date-assessment-hint")).toHaveText(
    "In use: 30 Nov 2026 (SIT)",
  );
  await page.getByLabel("Final assessment", { exact: true }).fill("2026-11-20");
  await page.getByRole("button", { name: "Save my dates" }).click();
  await expect(page.locator("#date-assessment-hint")).toHaveText(
    "In use: 20 Nov 2026 (your dates)",
  );
  await page.goto("/");
  await expect(page.locator(".dock-countdown-value")).toContainText("2 days");
});
test("Campus Dock shows one selectable countdown and remembers the choice", async ({
  page,
}) => {
  await page.clock.install({ time: new Date("2026-11-18T12:00:00+08:00") });
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Your shortcuts",
  );
  await expect(
    page.getByRole("heading", { name: "What’s Happening", exact: true }),
  ).toBeVisible();
  await expect(page.locator(".dock-countdown")).toHaveCount(1);
  await expect(page.locator(".dock-countdown-value")).toHaveText("In 12 days");
  await expect(
    page.getByRole("link", { name: "RBS Opens in a new tab", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", {
      name: "Campus Map Opens in a new tab",
      exact: true,
    }),
  ).toBeVisible();
  await page
    .getByLabel("Choose countdown", { exact: true })
    .selectOption("break");
  await expect(page.locator(".dock-countdown-value")).toHaveText("In 19 days");
  await page.reload();
  await expect(
    page.getByLabel("Choose countdown", { exact: true }),
  ).toHaveValue("break");
  await expect(page.locator(".dock-countdown-value")).toHaveText("In 19 days");
  await page
    .getByLabel("Choose countdown", { exact: true })
    .selectOption("recess");
  await expect(page.locator(".dock-countdown-value")).toHaveText("In 89 days");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});
test("Home switches at Singapore midnight even after a manual choice", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-12-06T23:59:50+08:00") });
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto("/");
  const picker = page.getByLabel("Choose countdown", { exact: true });
  const value = page.locator(".dock-countdown-value");
  await expect(picker).toHaveValue("assessment");
  await expect(value).toHaveText("1 day left");
  await picker.selectOption("recess");
  await page.clock.fastForward(31000);
  await expect(picker).toHaveValue("break");
  await expect(value).toHaveText("28 days left");
  await expect(page.locator(".dock-countdown-date")).toHaveText("Ends 3 Jan");
  await page.clock.fastForward(28 * 86400000);
  await expect(picker).toHaveValue("recess");
  await expect(value).toHaveText("In 42 days");
});
test("desktop Home keeps the four shortcuts beside the countdown and feedback", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-12-15T12:00:00+08:00") });
  await page.goto("/");
  await expect(page.locator(".dock-week")).toHaveText("Week 16");
  await expect(page.locator(".dock-term")).toHaveText("Trimester 1");
  await expect(page.locator(".dock-countdown .ac-ticks span")).toHaveCount(18);
  await expect(page.locator(".dock-countdown .ac-ticks span").nth(15)).toHaveClass(/is-now/);
  await expect(page.locator("#home-countdown")).toHaveValue("break");
  await expect(page.locator(".dock-countdown-value")).toHaveText("20 days left");
  for (const width of [1024, 1280, 1440, 1920]) {
    await page.setViewportSize({ width, height: 800 });
    const layout = await page.evaluate(() => {
      const rect = (selector: string) => document.querySelector(selector)!.getBoundingClientRect();
      const shortcuts = [...document.querySelectorAll(".dock-shortcut")];
      const heading = rect("#happening-heading");
      const links = rect(".catalogue-sections");
      return {
        rows: new Set(shortcuts.map((link) => link.getBoundingClientRect().top)).size,
        columns: rect(".dock-favourites").right < rect(".dock-countdown").left,
        aligned: rect(".dock-feedback").left === rect(".dock-countdown").left,
        besideHeading: links.left > heading.right && links.top <= heading.top && links.bottom >= heading.bottom,
        overflow: document.documentElement.scrollWidth > innerWidth,
      };
    });
    expect(layout, `Home at ${width}px`).toEqual({
      rows: 1, columns: true, aligned: true, besideHeading: true, overflow: false,
    });
  }
});
test("Campus Dock handles extra favourites and an empty dock", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto("/services");
  for (const name of ["Student Intranet", "Academic Calendar", "ReadyTalent"]) {
    await page
      .getByRole("button", { name: `Add ${name} to favourites`, exact: true })
      .click();
  }
  await page
    .getByRole("navigation", { name: "Main navigation" })
    .getByRole("link", { name: "Home", exact: true })
    .click();
  await expect(page.locator(".dock-shortcut")).toHaveCount(7);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.goto("/services");
  for (const name of [
    "IN4SIT",
    "xSiTe",
    "RBS",
    "Campus Map",
    "Student Intranet",
    "Academic Calendar",
    "ReadyTalent",
  ]) {
    await page
      .getByRole("button", {
        name: `Remove ${name} from favourites`,
        exact: true,
      })
      .click();
  }
  await page.goto("/");
  await expect(
    page.getByRole("link", { name: "Choose your shortcuts" }),
  ).toBeVisible();
  await expect(page.locator(".dock-shortcut")).toHaveCount(0);
  await expect(page.locator(".dock-countdown")).toHaveCount(1);
});
test("date settings show the correct term in chronological order", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-12-16T12:00:00+08:00") });
  await page.goto("/more");
  await expect(page.locator(".date-field-label label")).toHaveText([
    "Trimester starts", "Trimester break", "Recess week", "Final assessment",
  ]);
  await expect(page.locator(".date-field-label span")).toHaveText([
    "Trimester 1", "Trimester 1", "Trimester 2", "Trimester 2",
  ]);
});

test("event previews open the right details and Back returns to the preview", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-12-16T12:00:00+08:00") });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.locator(".catalogue-poster")).toHaveCount(0);
  const preview = page.locator("#catalogue-external .catalogue-preview").first();
  await preview.scrollIntoViewIfNeeded();
  const scroll = await page.evaluate(() => scrollY);
  await preview.click();
  const entry = page.locator("#event-ymun-singapore-2027");
  await expect(entry).toBeFocused();
  await expect(entry.locator("h3")).toBeInViewport();
  expect((await entry.locator(".catalogue-facts").boundingBox())!.y)
    .toBeLessThan((await entry.locator(".catalogue-poster").boundingBox())!.y);
  await page.goBack();
  await expect(preview).toBeFocused();
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(scroll);
});

test("Spotlight previews open dated achievements and full photos without sign-up buttons", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-12-28T12:00:00+08:00") });
  await page.goto("/");
  const links = page.getByRole("navigation", { name: "Newsletter sections" }).getByRole("link");
  await expect(links).toHaveCount(4);
  for (const width of [1440, 1024, 320]) {
    await page.setViewportSize({ width, height: 844 });
    const tops = await links.evaluateAll(items => items.map(item => item.getBoundingClientRect().top));
    expect(tops[0]).toBe(tops[1]);
    expect(tops[2]).toBe(tops[3]);
  }
  await page.getByRole("link", { name: "SITizen Spotlight 3" }).click();
  const section = page.locator("#catalogue-spotlight");
  await expect(section.locator(".catalogue-preview")).toHaveCount(3);
  await section.getByRole("link", { name: /Eight bronzes/ }).click();
  const games = page.locator("#event-asean-university-games-2026");
  await expect(games).toBeFocused();
  await expect(games).toContainText("10 to 19 December 2026");
  await expect(section.locator(".catalogue-summary")).toHaveCount(3);
  await expect(section.locator(".catalogue-action")).toHaveCount(0);
  await expect(page.locator("#catalogue-announcements article")).toHaveCount(3);
  const popup = page.waitForEvent("popup");
  await games.getByRole("link", { name: /View photo/ }).click();
  const photo = await popup;
  await expect(photo).toHaveURL(/asean-university-games-original\.webp$/);
  await expect.poll(() => photo.locator("img").evaluate(image => image.naturalWidth)).toBeGreaterThan(600);
  await photo.close();
});

test("Spotlight lists each team by sport or role and keeps the individual award visible", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-12-28T12:00:00+08:00") });
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto("/events#catalogue-spotlight");
  const spotlight = page.locator("#catalogue-spotlight");
  await expect(spotlight.locator("#event-enable-awards-2026 h3")).toHaveText(/.+ receives the Promise Award/);
  for (const [label, total, groups] of [["athletes", 14, 8], ["team members", 25, 3]] as const) {
    const roster = spotlight.locator("details").filter({ hasText: `Meet the ${total} ${label}` });
    const toggle = roster.locator("summary");
    await expect(roster).not.toHaveAttribute("open", "");
    await toggle.press("Enter");
    await expect(roster.getByRole("heading")).toHaveCount(groups);
    const names = roster.getByRole("listitem");
    await expect(names).toHaveCount(total);
    expect(new Set(await names.allTextContents()).size).toBe(total);
    expect(await roster.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
    await toggle.press("Space");
    await expect(roster.getByRole("listitem")).toHaveCount(0);
  }
});

test("the December issue separates recruitment, registration and walk-in dates", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-12-31T12:00:00+08:00") });
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto("/");
  const sections = page.getByRole("navigation", { name: "Newsletter sections" });
  await expect(sections.getByRole("link")).toHaveCount(5);
  await expect(sections.getByRole("link", { name: "Recruitment 1" })).toBeVisible();
  await expect(page.locator("#catalogue-announcements article")).toHaveCount(3);
  await expect(page.getByRole("link", { name: /AmiBOX Food Lockers/ })).toHaveCount(1);
  await page.getByRole("link", { name: /Welcome Tea Festival/ }).click();
  const tea = page.locator("#event-welcome-tea-festival-2027");
  await expect(tea).toBeFocused();
  await expect(tea.locator(".catalogue-venue")).toHaveAttribute("href", /e80ce338-093c-4559-b2c4-7e0bdb4dd7a7$/);
  const appliances = page.locator("#event-campus-microwaves-and-fridges");
  await expect(appliances.locator(".catalogue-venue")).toHaveCount(2);
  await expect(appliances).toContainText("E2 Level 2 and W3 Level 2M");
  const recruitment = page.locator("#catalogue-recruitment");
  await page.clock.fastForward(4 * 86400000);
  await expect(recruitment).toBeVisible();
  await page.clock.fastForward(86400000);
  await expect(recruitment).toHaveCount(0);
  await page.clock.fastForward(3 * 86400000);
  await expect(tea.locator(".catalogue-action")).toBeVisible();
  await page.clock.fastForward(86400000);
  await expect(page.locator("#event-trading-challenge-introduction")).toHaveCount(0);
  await expect(tea).toBeVisible();
  await expect(tea.locator(".catalogue-action")).toHaveCount(0);
  await page.clock.fastForward(7 * 86400000);
  await expect(tea).toHaveCount(0);
  await expect(page.locator("#event-phillipcapital-trading-challenge")).toBeVisible();
  await page.clock.fastForward(7 * 86400000);
  await expect(page.locator("#event-phillipcapital-trading-challenge")).toHaveCount(0);
});

test("newsletter catalogue keeps its sections and opens original posters", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-12-04T12:00:00+08:00") });
  await page.setViewportSize({ width: 390, height: 844 });
  const originals: string[] = [];
  page.on("request", request => {
    if (request.url().includes("-original.")) originals.push(request.url());
  });
  for (const route of ["/", "/events"]) {
    await page.goto(route);
    await expect(page.locator(".catalogue-entry")).toHaveCount(9);
    await expect(page.locator("#catalogue-sitequests")).toHaveCount(0);
    for (const [section, count] of [["internal", 3], ["external", 3], ["announcements", 3]] as const) {
      await expect(page.locator(`#catalogue-${section} article`)).toHaveCount(count);
    }
    const sections = page.getByRole("navigation", { name: "Newsletter sections" });
    await expect(sections.getByRole("link").first()).toHaveAccessibleName("Internal events 3");
    await expect(sections.getByRole("link").last()).toHaveAccessibleName("Announcements 3");
    await sections.getByRole("link", { name: "External events 3", exact: true }).click();
    await expect(page).toHaveURL(/#catalogue-external$/);
    await expect(page.getByRole("heading", { name: "External events", exact: true })).toBeInViewport();
  }
  expect(originals).toEqual([]);
  const poster = page.locator(".catalogue-poster").first();
  await poster.scrollIntoViewIfNeeded();
  await poster.focus();
  const popupPromise = page.waitForEvent("popup");
  await poster.press("Enter");
  const popup = await popupPromise;
  await popup.waitForLoadState();
  await expect(popup).toHaveURL(/cajon-in-society-original\.png$/);
  expect(await popup.locator("img").evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0)).toBe(true);
  await popup.close();
});

test("physical venues open Wayfinder or Google Maps and online events have no map", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-12-04T12:00:00+08:00") });
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto("/events");
  const auditorium = page.getByRole("link", { name: /Ho Bee Auditorium in SIT Campus Wayfinder/ });
  await expect(auditorium).toHaveAttribute("href",
    "https://pcmap-sit-visitor.netlify.app/?pcs_sc=poi&pcs_poi=e867d652-6af4-4ff7-bbd4-7b08249e82d1");
  const centre = page.getByRole("link", { name: /Harvest Care Centre in Google Maps/ });
  await expect(centre).toHaveAttribute("href",
    "https://www.google.com/maps/search/?api=1&query=Harvest%20Care%20Centre%2C%20Singapore");
  await expect(page.locator(".catalogue-location").filter({ hasText: "Online" }).getByRole("link")).toHaveCount(0);
  const maps = page.locator(".catalogue-venue");
  await expect(maps).toHaveCount(6);
  await expect.poll(() => maps.evaluateAll(links => links.every(link => {
    const rect = link.getBoundingClientRect();
    return link.getAttribute("target") === "_blank" && link.getAttribute("rel")?.includes("noopener") &&
      rect.height >= 44 && rect.right <= innerWidth && !!link.querySelector("img")?.naturalWidth;
  }))).toBe(true);
});

test("catalogue actions retain source URLs and open separately", async ({ page, context }) => {
  await page.clock.install({ time: new Date("2026-12-04T12:00:00+08:00") });
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto("/events");
  await expect(page.locator(".catalogue-action")).toHaveCount(10);
  const entries = await page.locator(".catalogue-entry").evaluateAll(items =>
    items.map(item => [...item.querySelectorAll<HTMLAnchorElement>(".catalogue-action")].map(link => ({
      url: link.href,
      height: link.getBoundingClientRect().height,
      target: link.target,
      rel: link.rel,
    }))),
  );
  expect(entries.every(actions => actions.length > 0)).toBe(true);
  expect(entries.flat().every(action =>
    action.url.startsWith("https://") && action.height >= 44 &&
    action.target === "_blank" && action.rel.includes("noopener"),
  )).toBe(true);
  await expect(page.getByRole("link", { name: /^Expired survey link:/ })).toHaveCount(0);
  const link = page.getByRole("link", { name: /^Register interest: Youth Impact Hack/ });
  const url = (await link.getAttribute("href"))!;
  expect(url).toBe("https://luma.com/07xifq25");
  const methods: string[] = [];
  await context.route(url, route => {
    methods.push(route.request().method());
    return route.fulfill({ contentType: "text/html", body: "<h1>Registration destination</h1>" });
  });
  await link.focus();
  const popupPromise = page.waitForEvent("popup");
  await link.press("Enter");
  const popup = await popupPromise;
  await expect(popup).toHaveURL(url);
  await expect(popup.getByRole("heading")).toHaveText("Registration destination");
  expect(await popup.evaluate(() => window.opener === null)).toBe(true);
  expect(methods).toEqual(["GET"]);
  await popup.close();
});

test("catalogue deadlines update on both pages across Singapore midnight", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-12-06T23:59:50+08:00") });
  await page.goto("/events");
  await expect(page.getByRole("heading", {name:"Youth Impact Hack",exact:true})).toBeVisible();
  await page.clock.runFor(31000);
  await expect(page.getByRole("heading", {name:"Youth Impact Hack",exact:true})).toHaveCount(0);
  await expect(page.locator(".catalogue-entry")).toHaveCount(8);
  await page.goto("/");
  await expect(page.locator(".catalogue-entry")).toHaveCount(8);
  const preview = page.locator("#catalogue-external .catalogue-preview").first();
  await expect(preview).toHaveAttribute("href", "/events#event-ai-career-unlocked");
  await expect(page.locator("#catalogue-announcements article")).toHaveCount(3);
  await preview.click();
  await expect(page.locator("#event-ai-career-unlocked")).toBeFocused();
  await expect(page.locator("#event-ai-career-unlocked .catalogue-action").first()).toHaveAttribute(
    "href", "https://luma.com/0rzcuc75",
  );
  await expect(page.locator("#catalogue-announcements article")).toHaveCount(3);
});

test("newsletter uses inert text and exports only reviewed fields", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto("/tools/newsletter");
  await expect(page.getByText("This tool cannot publish events to OneSIT.", { exact: false })).toBeVisible();
  await expect(page.getByLabel("Event title", { exact: true })).toBeHidden();
  const editor = page.getByText("Enter event details manually", { exact: true });
  await editor.click();
  await expect(page.getByRole("button", { name: "Add to export list" })).toBeVisible();
  await editor.click();
  await page
    .locator(".export-list")
    .getByRole("button", { name: "Edit", exact: true })
    .first()
    .click();
  await expect(page.getByLabel("Event title", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Update export list" })).toBeVisible();
  await page.getByRole("button", { name: "Cancel edit" }).click();
  await page.getByLabel("Open .msg newsletter", { exact: true }).setInputFiles({
    name: "bad.msg",
    mimeType: "application/octet-stream",
    buffer: Buffer.from("not an email"),
  });
  await expect(page.getByRole("alert")).toContainText("not a supported");
  const input = [
    {
      id: "test",
      title: "Test event",
      summary: "Public summary",
      organiser: "Test organiser",
      category: "Campus",
      start: "2026-12-01T10:00:00+08:00",
      end: "2026-12-01T12:00:00+08:00",
      venue: "Campus",
      url: "https://example.com/event",
      sourceLabel: "Public source",
      verifiedAt: "2026-11-18",
      recipients: ["private@example.com"],
    },
  ];
  await page
    .getByLabel("Load existing event file", { exact: true })
    .setInputFiles({
      name: "events.json",
      mimeType: "application/json",
      buffer: Buffer.from(JSON.stringify(input)),
    });
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download events.json" }).click();
  const file = await download;
  expect(file.suggestedFilename()).toBe("events.json");
  await expect(page.locator(".tool-status")).toContainText("Nothing was published to OneSIT.");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  const exported = JSON.parse(await fs.readFile((await file.path())!, "utf8"));
  expect(exported[0].recipients).toBeUndefined();
  expect(exported[0].title).toBe("Test event");
});
test("supplied newsletter is read entirely locally", async ({ page, baseURL }) => {
  const directory = process.env.ONESIT_PRIVATE_MSG_DIR;
  test.skip(
    !directory,
    "Private newsletter test runs only when explicitly configured locally.",
  );
  const names = await fs.readdir(directory!);
  const file = names.find(
    (n) => n.startsWith("[For Information]") && n.endsWith(".msg"),
  )!;
  const external: string[] = [];
  page.on("request", (request) => {
    if (
      !request.url().startsWith(new URL(baseURL!).origin) &&
      !request.url().startsWith("blob:")
    )
      external.push(request.url());
  });
  await page.goto("/tools/newsletter");
  await page
    .getByLabel("Open .msg newsletter", { exact: true })
    .setInputFiles(path.join(directory!, file));
  await expect(
    page.getByText("Newsletter opened on this device.", { exact: false }),
  ).toBeVisible({ timeout: 60000 });
  await expect(page.locator(".email-text")).toContainText(
    "SINGAPORE COMIC CON",
  );
  await expect(page.getByRole("alert")).toHaveCount(0);
  expect(external).toEqual([]);
});
