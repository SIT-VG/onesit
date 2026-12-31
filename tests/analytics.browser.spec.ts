import { expect, test } from "@playwright/test";

test("local previews do not load analytics", async ({ page }) => {
  await page.goto("/about");
  await expect(page.getByText(/We use Vercel Web Analytics/)).toBeVisible();
  await expect(page.locator("script[data-sdkn]")).toHaveCount(0);
});

// Run against a local build made with VERCEL_ENV=production.
test("production counts public paths only", async ({ page, baseURL }) => {
  test.skip(process.env.VERCEL_ENV !== "production");
  const origin = process.env.VITE_SITE_URL || "https://onesit.app";
  const scripts: string[] = [];
  await page.route("**/*", async route => {
    const url = new URL(route.request().url());
    if (url.origin !== origin || url.pathname.startsWith("/api/")) return route.abort();
    if (url.pathname.startsWith("/_vercel/")) {
      scripts.push(url.pathname);
      return route.fulfill({ contentType: "application/javascript", body: "" });
    }
    const response = await route.fetch({ url: new URL(url.pathname, baseURL).href });
    return route.fulfill({ response });
  });
  for (const path of ["/feedback#moderate=synthetic", "/tools/newsletter"]) {
    await page.goto(origin + path);
    await expect(page.locator("main h1")).toBeVisible();
    await expect(page.locator("script[data-sdkn]")).toHaveCount(0);
  }
  await page.goto(origin + "/?q=synthetic#example");
  await expect(page.locator("script[data-sdkn]")).toHaveAttribute("data-disable-auto-track", "1");
  const paths = () => page.evaluate(() => window.vaq
    ?.filter(([type]) => type === "pageview")
    .map(([, data]) => (data as { path: string }).path));
  await expect.poll(paths).toEqual(["/"]);
  await page.locator('main a[href="/feedback"]').click();
  await expect(page).toHaveURL(origin + "/feedback");
  await page.getByRole("navigation", { name: "Main navigation" })
    .getByRole("link", { name: "Services" }).click();
  await expect.poll(paths).toEqual(["/", "/services"]);
  expect(scripts).toEqual(["/_vercel/insights/script.js"]);
});
