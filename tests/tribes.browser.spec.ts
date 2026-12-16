import { test, expect } from "@playwright/test";

const directory = "/find-your-tribe";

test("returning from a shared club restores the selected result, search and open groups", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(directory);
  const search = page.getByRole("searchbox");
  await search.fill("bowling");
  const result = page.locator(".tribe-list a").last();
  await result.click();
  await expect(page.locator("h1")).toContainText("Bowling");
  await page.goBack();
  await expect(search).toHaveValue("bowling");
  await expect(result).toBeFocused();
  await search.fill("");
  const groups = page.locator("details").filter({ hasText: "Sports Clubs" });
  await groups.locator("summary").click();
  const club = groups.locator('a[href$="/futsal"]');
  await club.scrollIntoViewIfNeeded();
  const y = await page.evaluate(() => scrollY);
  await club.click();
  await page.getByRole("link", { name: "Find Your Tribe", exact: true }).click();
  await expect(club).toBeFocused();
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(y);
});

test("Services places inactive cards last and opens the directory on demand", async ({
  page,
}) => {
  const requests: string[] = [];
  page.on("request", (request) => requests.push(request.url()));
  await page.goto("/services");
  await expect(page.locator(".service-grid h3")).toHaveText([
    "IN4SIT",
    "xSiTe",
    "RBS",
    "Campus Map",
    "Student Intranet",
    "Academic Calendar",
    "ReadyTalent",
    "Punggol Transport",
    "Useful Links",
    "Find Your Tribe",
    "Support & Financial Aid",
    "Campus Facilities",
  ]);
  await expect(page.locator(".service-soon a, .service-soon button")).toHaveCount(0);
  await page.getByRole("searchbox").fill("CCA");
  expect(requests.some((url) => /Tribes-|\/tribes\//.test(url))).toBe(false);
  await page.getByRole("link", { name: /^Find Your Tribe/ }).click();
  await expect(page).toHaveURL(new RegExp(directory + "$"));
  await expect(page.locator(".tribe-card")).toHaveCount(3);
  await expect(page.locator(".tribe-columns summary")).toHaveCount(10);
  await expect(page.locator(".tribe-list a")).toHaveCount(163);
  await page.locator("summary").filter({ hasText: "Leadership" }).press("Enter");
  await page.locator(".tribe-list").getByRole("link", { name: "SIT Vanguard" }).click();
  await expect(page.locator("h1")).toHaveText("SIT Vanguard");
  await expect(page.locator(".tribe-exco")).toHaveCount(0);
  await expect(page.locator(".tribe-links a")).toHaveText(["@sit.vanguard", "Linktree"]);
  await expect(page.getByRole("link", { name: "Linktree" })).toHaveAttribute(
    "href",
    "https://linktr.ee/sit.vanguard",
  );
  await expect(page.locator(".tribe-logo")).toHaveAttribute(
    "href",
    "https://www.instagram.com/sit.vanguard/",
  );
  await page.locator(".back-link").click();
  await expect(page.locator("h1")).toHaveText("Find Your Tribe");
  expect(requests.some((url) => url.startsWith("https:") || url.includes("/tribes/cdm-"))).toBe(
    false,
  );
});

test("club achievements show the correct teams and competitions on a narrow screen", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  const results = page.getByRole("region", { name: "Recent achievements" });
  await page.goto(directory + "/touch-rugby");
  await expect(results.locator("dt")).toHaveText([
    "SUniG 2026", "TSG Inter-Tertiary Touch Invitationals 2026",
  ]);
  await expect(results.locator("dd")).toHaveText([/women’s team won bronze/, /men’s team won silver/]);
  await expect(results).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await page.goto(directory + "/rugby");
  await expect(results.locator("dd")).toHaveText("SIT won the Men’s Plate.");
  await page.goto(directory + "/dikir-barat");
  await expect(results).toContainText("Best Potential Awok Awok");
  await page.goto(directory + "/running");
  await expect(page.locator("h1")).toContainText("Running");
  await expect(results).toHaveCount(0);
});

test("Vanguard replaces the post with the room and four event photos in order", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto(directory + "/vanguard");
  await expect(page.getByRole("heading", { name: "AY26/27 Vanguard Programme" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Roles and responsibilities" })).toBeVisible();
  await expect(page.locator("ol.tribe-roles li")).toHaveText([
    "Represent the student voice and bridge staff perspectives with student feedback.",
    "Build a unified community through fronting key SIT traditions with the Office of SITizen Experience.",
    "Represent SIT externally as SITizen Ambassadors.",
    "Develop student leaders and identify potential Vanguards.",
  ]);
  await expect(page.locator(".tribe-activity, .tribe-exco")).toHaveCount(0);
  await expect(page.locator(".tribe-room img")).toHaveAttribute(
    "src",
    "/tribes/vanguard-room.webp",
  );
  await expect(page.locator(".tribe-room figcaption")).toHaveText(
    "Our home away from home, the Vanguard room! You might catch some of us hanging out here a little too often...",
  );
  const photos = page.locator(".tribe-photos a");
  await expect(photos.locator("figcaption")).toHaveText([
    "Odyssey ’26",
    "New Leaders’ Briefing (NLB)",
    "SAms Orientation",
    "PDD Opening Festival",
  ]);
  for (const [i, image] of [
    "odyssey-2026",
    "new-leaders-briefing-2026",
    "sams-orientation",
    "pdd-opening-festival",
  ].entries()) {
    const link = photos.nth(i);
    await expect(link).toHaveAttribute("href", "/tribes/" + image + ".webp");
    const preview = link.locator("img");
    await expect(preview).toHaveAttribute("src", "/tribes/" + image + "-small.webp");
    await preview.scrollIntoViewIfNeeded();
    await preview.evaluate((img: HTMLImageElement) => img.decode());
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  const [popup] = await Promise.all([page.waitForEvent("popup"), photos.last().press("Enter")]);
  await expect(popup).toHaveURL(/\/tribes\/pdd-opening-festival\.webp$/);
  await popup.locator("img").evaluate((img: HTMLImageElement) => img.decode());
  await popup.close();
  for (const [width, columns] of [
    [390, 1],
    [768, 1],
    [1024, 2],
    [1440, 4],
  ]) {
    await page.setViewportSize({ width, height: 960 });
    const tops = await photos
      .locator("figcaption")
      .evaluateAll((captions) =>
        captions.map((caption) => caption.getBoundingClientRect().top),
      );
    for (let i = 1; i < tops.length; i++) {
      if (i % columns === 0) expect(tops[i]).toBeGreaterThan(tops[i - 1]);
      else expect(Math.abs(tops[i] - tops[i - 1])).toBeLessThan(2);
    }
  }
});

test("directory search respects sports groups, handles and programme clusters", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto(directory);
  const search = page.getByRole("searchbox");
  await search.fill("badminton");
  await expect(page.locator(".tribe-result h3")).toHaveText(["Varsity Teams", "Sports Clubs"]);
  await expect(page.locator(".tribe-result a")).toHaveCount(2);
  await search.fill("nothing matches this");
  await page.getByRole("button", { name: "Clear search" }).click();
  await page.locator("summary").filter({ hasText: "Student Management Committees" }).click();
  await expect(page.locator(".tribe-list h4:visible")).toHaveCount(5);
  await search.fill("@SIT_CDM");
  await expect(page.locator(".tribe-list h4")).toHaveText("Business, Communication and Design");
  await page.locator(".tribe-list a").click();
  await expect(page.locator("#exco")).toHaveText("AY25/26 EXCO");
  await expect(page.locator("#exco + ul")).toHaveCount(1);
  await expect(page.locator(".tribe-exco li")).toHaveCount(10);
  await expect(page.locator(".tribe-links a")).toHaveText(["@sit_cdm"]);
  await expect(page.locator(".tribe-exco li").first().locator("a")).toHaveAttribute(
    "href",
    "https://www.instagram.com/sit_cdm/p/DTzpgxfE5xx/",
  );
  await expect(page.locator(".tribe-logo")).toHaveAttribute(
    "href",
    "https://www.instagram.com/sit_cdm/",
  );
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test("IEEE profile shows its own links and individual slides from the committee post", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(directory);
  await page.getByRole("link", { name: /Student Industry Chapters IEEE/ }).click();
  await expect(page.locator("h1")).toHaveText("IEEE SIT Student Branch");
  await expect(page.locator(".tribe-logo")).toHaveAttribute(
    "href",
    "https://www.instagram.com/ieee.sit/",
  );
  await expect(page.getByRole("link", { name: "Telegram" })).toHaveAttribute(
    "href",
    "https://t.me/+oBAa17YpcXMzNjU1",
  );
  await expect(page.locator(".tribe-links a")).toHaveText(["@ieee.sit", "Telegram"]);
  await page.reload();
  await expect(page.locator("#exco")).toHaveText("AY25/26 EXCO");
  await expect(page.locator("#exco + ul")).toHaveCount(1);
  await expect(page.locator(".tribe-exco li")).toHaveCount(5);
  await expect(page.locator(".tribe-exco li").last().locator("a")).toHaveAttribute(
    "href",
    /img_index=5$/,
  );
  await expect(page.locator(".tribe-exco li").last()).toContainText(
    "Electronics and Data Engineering",
  );
  await expect(
    page.locator("main a[target=_blank]:not([rel='noopener noreferrer'])"),
  ).toHaveCount(0);
});

test("all listings link to local profiles and shared teams keep both categories", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto(directory);
  await expect(page.locator(".tribe-list a[href^='/find-your-tribe/']")).toHaveCount(163);
  const search = page.getByRole("searchbox");
  await search.fill("bowling");
  await expect(page.locator(".tribe-list a")).toHaveCount(2);
  await page.locator(".tribe-list a").last().click();
  await expect(page).toHaveURL(/\/find-your-tribe\/bowling$/);
  await expect(page.locator(".tribe-type")).toHaveText("Varsity Teams · Sports Clubs");
  await expect(page.locator(".tribe-logo")).toHaveAttribute("href", "https://www.instagram.com/sitbowlingclub/");
  await expect(page.locator("#exco + ul li")).toHaveCount(7);
  await expect(page.locator(".tribe-exco li").first()).toContainText("Physiotherapy");
  await page.reload();
  await expect(page.locator(".tribe-exco li")).toHaveCount(7);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test("shared committee covers and the correct term for Dikir Barat", async ({ page }) => {
  await page.goto(directory + "/reading");
  await expect(page.locator(".tribe-exco img")).toHaveCount(1);
  await expect(page.locator(".tribe-exco h3")).toHaveText(["Jeevan", "Naeema", "Jernin", "Zi Siang"]);
  await page.goto(directory + "/dikir-barat");
  await expect(page.locator(".tribe-links a")).toHaveText(["@sitdikirbarat", "Telegram", "Linktree", "Registration form"]);
  await expect(page.locator(".tribe-exco li")).toHaveCount(6);
  await expect(page.locator(".tribe-exco li").first()).toContainText("Muhammad Nafis Bin Idris");
  await expect(page.locator(".tribe-exco")).not.toContainText("Khairul Hakim");
});

test("the two engineering committees keep their own officers, logos and sources", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto(directory + "/mechanical-engineering-smc");
  await expect(page.locator(".tribe-logo")).toHaveAttribute("href", "https://www.instagram.com/sit.uofg.mec/");
  await expect(page.getByRole("link", { name: "LinkedIn" })).toHaveAttribute("href", "https://www.linkedin.com/company/sitmecsmc");
  await expect(page.locator(".tribe-exco img")).toHaveCount(3);
  await expect(page.locator(".tribe-exco h4")).toHaveCount(16);
  await expect(page.locator(".tribe-exco h4").first()).toHaveText("Ashvin");
  await page.goto(directory + "/infrastructure-system-engineering-smc");
  await expect(page.locator(".tribe-logo")).toHaveAttribute("href", "https://www.instagram.com/sit.mec.smc/");
  await expect(page.locator(".tribe-exco h3")).toHaveText(["Bhuvana", "Fareen", "Kaye", "Jun Hong"]);
});

test("Cyberh4ts uses the club’s term and five named officers, while unverified rosters stay hidden", async ({ page }) => {
  await page.goto(directory + "/cyberh4ts");
  await expect(page.locator("#exco")).toHaveText("Term 26/27 EXCO");
  const team = page.locator(".tribe-exco");
  await expect(team.locator("a")).toHaveAttribute("href", "https://www.instagram.com/sit.cyberh4ts/p/DTRVKz7ErXH/");
  await expect(team.locator("img")).toHaveAttribute("src", "/tribes/posts/DTRVKz7ErXH.webp");
  await expect(team.locator("h3")).toHaveText(["Rithvik", "Ezra", "Winson", "Isaac", "Ivy"]);
  await expect(team.locator("strong")).toHaveText([
    "President", "Vice-President", "Secretary", "Tech Lead", "Publicity Head",
  ]);
  await page.goto(directory + "/volleyball");
  await expect(page.locator("h1")).toContainText("Volleyball");
  await expect(page.locator(".tribe-exco")).toHaveCount(0);
});

test("team sheets identify captains without assigning committee positions", async ({ page }) => {
  await page.goto(directory + "/tchoukball");
  await expect(page.locator("#exco")).toHaveText("AY25/26 Team Captains");
  await expect(page.locator(".tribe-exco h4")).toHaveText(["Jake", "Kai Wen", "Kermine", "Sheryl", "Mavis"]);
  await page.goto(directory + "/mens-football");
  await expect(page.locator(".tribe-exco")).toContainText("Captain, SUniG 2025");
  await expect(page.locator(".tribe-exco")).not.toContainText("EXCO");
});

test("Golf and Kickboxing link each officer to their own EXCO introduction", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 844 });
  for (const [slug, handle, count] of [
    ["golf", "sitgolfclub", 7],
    ["kickboxing", "sit.kickboxing", 4],
  ] as const) {
    await page.goto(directory + "/" + slug);
    await expect(page.locator("#exco")).toHaveText("AY25/26 EXCO");
    const officers = page.locator(".tribe-exco li a");
    await expect(officers).toHaveCount(count);
    for (const officer of await officers.all()) {
      const cover = await officer.locator("img").getAttribute("src");
      const code = cover?.match(/\/posts\/([\w-]+)\.webp$/)?.[1];
      expect(code).toBeTruthy();
      await expect(officer).toHaveAttribute("href", `https://www.instagram.com/${handle}/p/${code}/`);
    }
  }
});
