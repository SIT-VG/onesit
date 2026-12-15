import { expect, test } from "@playwright/test";

test("support search goes straight to the right topic and favourites retain the whole page", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const requests: string[] = [];
  page.on("request", (request) => requests.push(request.url()));
  await page.goto("/services");
  const search = page.getByRole("searchbox");
  const card = page.getByRole("link", { name: /^Support & Financial Aid/ });
  await search.fill("Support and Financial Aid");
  await expect(card).toHaveAttribute("href", "/support");
  for (const [query, section] of [
    ["mindline", "counselling"],
    ["exam arrangements", "accessibility"],
    ["financial aid", "financial-aid"],
    ["bursary", "financial-aid"],
    ["65928511", "enquiries"],
    ["Estates", "enquiries"],
  ]) {
    await search.fill(query);
    await expect(card).toHaveAttribute("href", "/support#" + section);
  }
  await page.getByRole("button", { name: "Add Support & Financial Aid to favourites" }).click();
  expect(requests.some((url) => /Support-|\/support\//.test(url))).toBe(false);
  await card.click();
  await expect(page).toHaveURL(/\/support#enquiries$/);
  await expect(page.getByRole("heading", { name: "General Enquiries" })).toBeInViewport();
  await expect(page.getByRole("link", { name: /Estates enquiries/ })).toBeInViewport();
  await expect(page.getByRole("link", { name: "Services", exact: true })).toHaveClass(/active/);
  await page.getByRole("link", { name: "Home", exact: true }).click();
  const shortcut = page.getByRole("link", { name: "Support & Financial Aid", exact: true });
  await expect(shortcut).toHaveAttribute("href", "/support");
  await shortcut.click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Support & Financial Aid");
  await page
    .getByRole("navigation", { name: "Support topics" })
    .getByRole("link", { name: "Financial Aid" })
    .click();
  await expect(page.locator("#financial-aid")).toBeInViewport();
  await page.getByRole("link", { name: "All services" }).click();
  await expect(page).toHaveURL(/\/services$/);
  expect(requests.some((url) => url.startsWith("https:"))).toBe(false);
});

test("counselling, accessibility and enquiries provide direct SIT contacts without placing calls", async ({
  page,
}) => {
  await page.goto("/support");
  for (const [name, number] of [
    ["24-hour counselling line", "65922030"],
    ["Registrar’s Office", "65922091"],
    ["Financial aid enquiries", "65921136"],
    ["SIT main line", "65921189"],
    ["Estates enquiries", "65928511"],
  ]) {
    await expect(page.getByRole("link", { name: new RegExp(name) })).toHaveAttribute(
      "href",
      "tel:+65" + number,
    );
  }
  await expect(page.locator(".support-enquiries")).toContainText("IT Helpdesk");
  for (const address of ["SITCounselling", "DI", "Registrar", "FAS", "OSE"]) {
    await expect(
      page.locator(`main a[href="mailto:${address}@SingaporeTech.edu.sg"]:visible`),
    ).toBeVisible();
  }
  const links = await page
    .locator("main a[target=_blank][rel='noopener noreferrer']")
    .evaluateAll((elements) => elements.map((el) => el.getAttribute("href")));
  const sit = "https://www.singaporetech.edu.sg";
  expect(links).toEqual(
    expect.arrayContaining([
      "https://mindline.sg/sit",
      sit + "/life-at-sit/student-wellness",
      sit + "/admissions/financial-aid",
      sit + "/contact-us/office-directory",
      sit + "/admissions/financial-aid/emergency-funds-grants",
      "https://in4sit.singaporetech.edu.sg/",
    ]),
  );
  await expect(page.locator("main input,main form,iframe")).toHaveCount(0);
});

test("the application guide and office details work by keyboard on a small phone", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/support#financial-aid");
  const guide = page.locator(".support-financial-aid details");
  await guide.locator("summary").press("Enter");
  await expect(guide.getByRole("listitem")).toHaveCount(3);
  await expect(guide).toContainText("New Application");
  await expect(guide.getByRole("link", { name: /Document checklist/ })).toBeVisible();
  const offices = page.locator(".support-enquiries details");
  await offices.locator("summary").press("Space");
  await expect(offices.getByRole("link", { name: /Facilities bookings/ })).toHaveAttribute(
    "href",
    "mailto:SIT.EST.Leasing_Enquiry@SingaporeTech.edu.sg",
  );
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
  ).toBe(true);
  expect(
    await page
      .locator("main a:visible,main summary")
      .evaluateAll((items) => items.every((el) => el.getBoundingClientRect().height >= 44)),
  ).toBe(true);
});
