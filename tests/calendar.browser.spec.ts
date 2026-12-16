import { expect, test } from "@playwright/test";

const url = "/academic-calendar";

test("the service and its saved shortcut open the local calendar", async ({ page }) => {
  const requests: string[] = [];
  page.on("request", (r) => requests.push(r.url()));
  await page.goto("/services");
  const card = page.getByRole("link", { name: /^Academic Calendar/ });
  await expect(card).toHaveAttribute("href", url);
  await expect(card).not.toHaveAttribute("target", "_blank");
  await page.getByRole("button", { name: "Add Academic Calendar to favourites" }).click();
  expect(requests.some((u) => /AcademicCalendar-|\/calendar\//.test(u))).toBe(false);
  await card.click();
  await expect(page).toHaveURL(/\/academic-calendar$/);
  await expect(page.locator("h1")).toHaveText("Academic Calendar");
  await expect(page.getByRole("link", { name: "Services", exact: true })).toHaveClass(/active/);
  await expect(page.locator("tbody tr:visible")).toHaveCount(18);
  await page.getByRole("link", { name: "Home", exact: true }).click();
  const shortcut = page.getByRole("link", { name: "Academic Calendar", exact: true });
  await expect(shortcut).toHaveAttribute("href", url);
  await shortcut.click();
  await expect(page.getByRole("table")).toBeVisible();
  expect(requests.some((u) => u.startsWith("https:"))).toBe(false);
});

test("all three years include holiday markers and the current week follows Singapore time", async ({
  page,
}) => {
  await page.clock.install({ time: new Date("2027-01-03T23:59:40+08:00") });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(url);
  const select = page.getByLabel("Academic year");
  await expect(select).toHaveValue("2026/27");
  await expect(page.locator("td[aria-current=date]")).toHaveId("ac-2026-1-18");
  await page.clock.fastForward(31000);
  await expect(page.locator("td[aria-current=date]")).toHaveId("ac-2026-2-1");
  await expect(page.locator(".ac-ruler [aria-pressed=true]")).toContainText("Trimester 2");
  for (const [year, marked] of [
    ["2025/26", 11],
    ["2026/27", 11],
    ["2027/28", 9],
  ] as const) {
    await select.selectOption(year);
    await expect(page.locator("tbody td[tabindex]")).toHaveCount(52);
    await expect(page.locator("tbody .ac-holiday")).toHaveCount(marked);
    await expect(page.locator(".ac-ticks span")).toHaveCount(52);
    await expect(page.getByRole("columnheader")).toHaveCount(5);
  }
  await expect(page.locator("#ac-2027-3-1")).toContainText("1 May to 7 May^*");
  await expect(page.locator("#ac-2027-2-9")).toContainText("28 Feb to 5 Mar");
  await expect(page.locator("td[aria-current=date]")).toHaveCount(0);
  await page.getByRole("button", { name: /This week/ }).click();
  await expect(page.locator("#ac-2026-2-1")).toBeFocused();
  await expect(select).toHaveValue("2026/27");
});

test("phones can switch terms, jump to milestones and read month-only traditions", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  await page.getByLabel("Academic year").selectOption("2025/26");
  for (const n of [1, 2, 3]) {
    const button = page.getByRole("button", { name: new RegExp("^Trimester " + n) });
    await button.press("Enter");
    await expect(button).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("tbody tr:visible")).toHaveCount(n === 1 ? 18 : 17);
    await expect(page.getByRole("columnheader")).toHaveCount(3);
    for (const [idx, week] of [7, 14, 15].entries()) {
      await page.locator(".ac-key button").nth(idx).press("Enter");
      const target = page.locator(`#ac-2025-${n}-${week}`);
      await expect(target).toBeFocused();
      await expect(target).toBeInViewport();
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  }
  await page.getByRole("link", { name: "SIT traditions" }).click();
  await expect(page.locator("#traditions")).toBeInViewport();
  await expect(page.locator(".ac-traditions strong")).toHaveText([
    "September",
    "October",
    "January",
    "February",
    "March",
    "August",
  ]);
  await expect(page.locator(".ac-traditions button > span > span")).toHaveCount(17);
  await expect(page.getByRole("button", { name: /September.*SUniG/ })).toBeVisible();
  await expect(page.getByRole("button", { name: /October.*SUniG/ })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await page.getByRole("link", { name: "Back to weeks" }).click();
  await expect(page.locator("h1")).toBeInViewport();
  await expect(page.locator(".ac-ruler button").last()).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: /October.*Convocation/ }).click();
  await expect(page.locator(".ac-ruler [aria-pressed=true]")).toContainText("Trimester 1");
  await expect(page.locator(".ac-weeks [data-marked]")).toHaveCount(5);
  await expect(page.locator(".ac-ticks [data-marked]")).toHaveCount(5);
  await expect(page.locator(".ac-clear")).toBeInViewport();
  await page.locator(".ac-clear").press("Enter");
  await expect(page.locator(".ac-weeks [data-marked]")).toHaveCount(0);
  await expect(page.locator(".ac-ruler button").first()).toBeFocused();
  await page.getByRole("button", { name: /January.*IVP Games/ }).click();
  await expect(page.locator(".ac-ruler [aria-pressed=true]")).toContainText("Trimester 2");
  await expect(page.locator(".ac-weeks [data-marked]")).toHaveCount(4);
});
