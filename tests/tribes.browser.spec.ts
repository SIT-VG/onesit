import { test, expect } from "@playwright/test";

const directory = "/find-your-tribe";

test("weekly cards switch together at Singapore midnight and survive a reload", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 844 });
  await page.clock.install({ time: new Date("2026-12-20T23:58:00+08:00") });
  await page.clock.pauseAt(new Date("2026-12-20T23:59:59+08:00"));
  await page.goto(directory);
  const section = page.getByRole("region", { name: "Featured This Week" });
  const links = section.locator(".tribe-open");
  const cards = () => section.locator(".tribe-card").evaluateAll((items) =>
    items.map((card) => ({
      title: card.querySelector("h3")?.textContent,
      path: card.querySelector(".tribe-open")?.getAttribute("href"),
      image: card.querySelector("img")?.getAttribute("src"),
      account: card.querySelector(".tribe-logo")?.getAttribute("href"),
    })),
  );
  await expect(page.locator("#profiles")).toHaveAttribute("data-week", "2026-12-14");
  await expect(links).toHaveCount(3);
  const before = await cards();
  expect(before.map((card) => card.path)).toEqual([
    directory + "/vanguard", directory + "/ieee", directory + "/cdm",
  ]);
  expect(before.map((card) => card.title)).toEqual([
    "SIT Vanguard", "IEEE SIT Student Branch", "Communication and Digital Media SMC",
  ]);
  await page.clock.fastForward(1000);
  await expect(page.locator("#profiles")).toHaveAttribute("data-week", "2026-12-21");
  const after = await cards();
  expect(after[0]).toEqual(before[0]);
  expect(after[0].path).toBe(directory + "/vanguard");
  for (const i of [1, 2]) {
    expect(after[i].path).not.toBe(before[i].path);
    expect(after[i].account).not.toBe(before[i].account);
    expect(after[i].image).toBe("/tribes/" + after[i].path?.split("/").pop() + ".jpg");
  }
  await page.reload();
  await expect(page.locator("#profiles")).toHaveAttribute("data-week", "2026-12-21");
  expect(await cards()).toEqual(after);
  await page.clock.resume();
  await links.nth(1).click();
  await expect(page.locator("h1")).toHaveText(after[1].title!);
  await expect(page.locator(".tribe-logo")).toHaveAttribute("href", after[1].account!);
  await page.goBack();
  await expect(links.nth(1)).toBeFocused();
  expect(await cards()).toEqual(after);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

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
    "GPA Calculator",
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

test("AY25/26 Vanguard Members shows the six labelled team photos and their Instagram slides", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto(directory + "/vanguard");
  const pillars = page.getByRole("region", { name: "AY25/26 Vanguard Members", exact: true });
  await expect(pillars.getByRole("switch")).toHaveCount(0);
  const teams = pillars.getByRole("article");
  await expect(teams).toHaveCount(6);
  await expect(pillars.getByRole("listitem")).toHaveCount(27);
  await expect(pillars.getByRole("article", { name: "Campus Connection" })).toContainText("HR & Publicity");
  await expect(pillars.getByRole("article", { name: "Student Organisations" }).locator("li")).toHaveCount(9);
  const posts = ["Dhabc8Wn_QG", "DhabR92HzCA", "DhabCtRH7Xm", "DhaZlizH9ml", "DhaYv0on7gd", "DhaYlhqH-AF"];
  for (const [i, post] of posts.entries()) {
    const link = teams.nth(i).getByRole("link");
    await expect(link).toHaveAttribute("href", `https://www.instagram.com/sit.vanguard/p/${post}/?img_index=2`);
    const image = link.locator("img");
    await expect(image).toHaveAttribute("src", `/tribes/posts/${post}-2.webp`);
    await image.scrollIntoViewIfNeeded();
    await image.evaluate((img: HTMLImageElement) => img.decode());
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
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

test("searching by interest opens the right club and restores the query on return", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto(directory);
  const search = page.getByRole("searchbox", { name: /interest/ });
  const result = page.locator(".tribe-result a");
  await search.fill("gaming");
  await expect(result).toHaveText(["Gamers' Guild", "DigiPen SMC"]);
  await result.first().click();
  await expect(page).toHaveURL(directory + "/gamers-guild");
  await page.goBack();
  await expect(search).toHaveValue("gaming");
  await search.fill("photography");
  await expect(result).toHaveText(["Photo and Media"]);
  await result.click();
  await expect(page).toHaveURL(directory + "/photo-and-media");
});

test("interest searches keep the right categories and short programme codes", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(directory);
  const search = page.getByRole("searchbox");
  const results = page.locator(".tribe-result a");
  await search.fill("martial arts");
  await expect(page.locator(".tribe-result h3")).toHaveText(["Varsity Teams", "Sports Clubs"]);
  await expect(results.filter({ hasText: "Karate" })).toHaveCount(2);
  await expect(results.filter({ hasText: "Kickboxing" })).toHaveCount(1);
  await search.fill("ot");
  await expect(results).toHaveText(["Occupational Therapy SMC"]);
  await expect(page.locator(".tribe-result h4")).toHaveText("Health and Social Sciences");
  await search.fill("TKD");
  await expect(results).toHaveText(["Taekwondo", "Taekwondo"]);
  await expect(page).toHaveURL(directory);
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

test("IEEE profile keeps Instagram and individual committee slides without an expired invite", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(directory);
  await page.getByRole("searchbox").fill("@ieee.sit");
  await page.getByRole("link", { name: "IEEE SIT Student Branch" }).click();
  await expect(page.locator("h1")).toHaveText("IEEE SIT Student Branch");
  await expect(page.locator(".tribe-logo")).toHaveAttribute(
    "href",
    "https://www.instagram.com/ieee.sit/",
  );
  await expect(page.locator(".tribe-links a")).toHaveText(["@ieee.sit"]);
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

test("Badminton shows separate club and varsity portraits with direct slide links", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto(directory + "/badminton");
  const groups = page.locator(".tribe-portrait-group");
  await expect(groups.locator("h3")).toHaveText(["Badminton Club", "Varsity Team"]);
  for (const [team, post, names] of [
    [0, "DTHuHCHgJLd", ["Justin", "Celeste", "Kai Min", "Marc", "Lynn", "Nabil"]],
    [1, "DTHuICDgIEb", ["Yu Yang", "Sean Brian", "Mindy", "Wynn"]],
  ] as const) {
    const cards = groups.nth(team).locator("a");
    await expect(cards.locator("h4")).toHaveText([...names]);
    for (const [i, name] of names.entries()) {
      const link = cards.nth(i);
      await expect(link).toHaveAttribute("href", `https://www.instagram.com/sitshuttlers/p/${post}/?img_index=${i + 2}`);
      const photo = link.locator("img");
      await expect(photo).toHaveAttribute("src", `/tribes/posts/${post}-${i + 2}.webp`);
      await photo.scrollIntoViewIfNeeded();
      await expect.poll(() => photo.evaluate((img: HTMLImageElement) => img.naturalWidth), { message: name }).toBe(480);
    }
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test("project artwork links to the original covers and individual cards link to slides", async ({ page }) => {
  await page.goto(directory + "/first-year-experience");
  const team = page.locator(".tribe-exco");
  await expect(team.locator(".tribe-mosaic img")).toHaveCount(9);
  await expect(team.locator(".tribe-portrait-group img")).toHaveCount(53);
  const intro = "https://www.instagram.com/sit.fye/p/Daj8XA-E6az/";
  await expect(team.locator(`.tribe-mosaic a[href="${intro}"] img`)).toHaveAttribute("src", "/tribes/posts/Daj8XA-E6az.webp");
  await expect(team.getByRole("link", { name: /Bhuvana/ })).toHaveAttribute("href", intro + "?img_index=5");
});

test("Reading Club portraits and the correct term for Dikir Barat", async ({ page }) => {
  await page.goto(directory + "/reading");
  await expect(page.locator(".tribe-exco img")).toHaveCount(4);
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
  await expect(page.locator(".tribe-exco img")).toHaveCount(16);
  await expect(page.locator(".tribe-exco h4")).toHaveCount(16);
  await expect(page.locator(".tribe-exco h4").first()).toHaveText("Ashvin");
  await page.goto(directory + "/infrastructure-system-engineering-smc");
  await expect(page.locator(".tribe-logo")).toHaveAttribute("href", "https://www.instagram.com/sit.mec.smc/");
  await expect(page.locator(".tribe-exco h3")).toHaveText(["Bhuvana", "Fareen", "Kaye", "Jun Hong"]);
});

test("Peer Supporters shows full portrait covers with each pair in photo order", async ({ page }) => {
  await page.goto(directory + "/peer-supporters");
  const pairs = page.locator(".tribe-exco li");
  await expect(pairs).toHaveCount(3);
  const covers = [
    ["DTSSriXjybw", ["Caroline", "Bryan"]],
    ["DTSSypHDzM1", ["Klaryce", "Claudia"]],
    ["DTSS20ej0D4", ["Daya", "Timothy"]],
  ] as const;
  for (const [index, [code, names]] of covers.entries()) {
    const pair = pairs.nth(index);
    await expect(pair.locator("h4")).toHaveText([...names]);
    await expect(pair.locator("a")).toHaveAttribute("href", `https://www.instagram.com/sit.peersupporters/p/${code}/`);
    await expect(pair.locator("img")).toHaveAttribute("src", `/tribes/posts/${code}.webp`);
    await expect(pair.locator("img")).toHaveAttribute("height", "600");
  }
  const activity = page.locator(".tribe-activity img");
  await expect(activity).toHaveAttribute("src", "/tribes/posts/DfhG1aYArXV.webp");
  await expect(activity).toHaveAttribute("height", "592");
  for (const width of [320, 390, 720, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    for (const img of await page.locator(".tribe-exco img, .tribe-activity img").all()) {
      await img.scrollIntoViewIfNeeded();
      const size = await img.evaluate(async (node: HTMLImageElement) => {
        await node.decode();
        const box = node.getBoundingClientRect();
        return [node.naturalWidth, node.naturalHeight, Math.round(box.height / box.width * 480)];
      });
      const height = Number(await img.getAttribute("height"));
      expect(size).toEqual([480, height, height]);
    }
    const { content, available } = await page.evaluate(() => ({
      content: document.documentElement.scrollWidth,
      available: document.body.clientWidth,
    }));
    expect(content).toBe(available);
  }
});

test("Cyberh4ts uses the standard AY25/26 heading and keeps all five officers", async ({ page }) => {
  await page.goto(directory + "/cyberh4ts");
  await expect(page.locator("#exco")).toHaveText("AY25/26 EXCO");
  const team = page.locator(".tribe-exco");
  await expect(team.locator("img")).toHaveCount(5);
  for (let slide = 2; slide <= 6; slide++) {
    const link = team.locator("a").nth(slide - 2);
    await expect(link).toHaveAttribute("href", `https://www.instagram.com/sit.cyberh4ts/p/DTRVKz7ErXH/?img_index=${slide}`);
    await expect(link.locator("img")).toHaveAttribute("src", `/tribes/posts/DTRVKz7ErXH-${slide}.webp`);
  }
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
