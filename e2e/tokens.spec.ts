import { test, expect } from "@playwright/test";

/** Token shadow Figma: xs 0 1 2 #0C11150D · sm 0 1 2 #0C111514 · md 0 4 6 -1 #0C11151A */
test("shadow field, kartu login, dan modal sesuai token Figma", async ({ page, isMobile }) => {
  test.skip(isMobile, "token sama di semua ukuran; cukup diuji di desktop");
  await page.goto("/login/");
  await page.addStyleTag({ content: "*{transition:none!important;animation:none!important}" });

  const shadowOf = (selector: string) => page.locator(selector).first().evaluate((el) => getComputedStyle(el).boxShadow);

  // shadow-xs pada field input
  const field = await page.getByLabel("Username", { exact: true }).evaluate((el) => {
    const f = el.closest("div.flex.w-full.items-center") as HTMLElement;
    return getComputedStyle(f).boxShadow;
  });
  expect(field).toContain("rgba(12, 17, 21, 0.05) 0px 1px 2px 0px");

  // shadow-sm pada kartu login
  expect(await shadowOf("main div.rounded-2xl")).toContain("rgba(12, 17, 21, 0.08) 0px 1px 2px 0px");

  // shadow-md pada dialog (login → Monitoring → Tambah Kamera)
  await page.getByLabel("Username", { exact: true }).fill("a");
  await page.getByLabel("Password", { exact: true }).fill("b");
  await page.getByRole("button", { name: "Login" }).click();
  await page.getByRole("button", { name: "Tambah Kamera" }).click();
  const dialog = await page.getByRole("dialog").evaluate((el) => getComputedStyle(el).boxShadow);
  expect(dialog).toContain("rgba(12, 17, 21, 0.1) 0px 4px 6px -1px");
});
