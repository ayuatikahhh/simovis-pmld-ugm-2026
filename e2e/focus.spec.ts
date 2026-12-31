import { test, expect } from "@playwright/test";

/**
 * Semua field (Input, Select) harus memakai state fokus yang sama persis dengan design system:
 * ring 4px #56008429 + border #5600840F, tanpa outline bawaan browser.
 */
test("fokus Input dan Select identik (ring 4px, tanpa outline)", async ({ page, isMobile }) => {
  test.skip(isMobile, "fokus keyboard diverifikasi di desktop");
  await page.goto("/design-system/");
  await page.addStyleTag({ content: "*{transition:none!important;animation:none!important}" });
  await page.getByRole("button", { name: "Tambah Kamera" }).click();
  const dialog = page.getByRole("dialog");

  // Input: fokus lewat keyboard (Tab dari tab-list → Nama Kamera)
  await dialog.getByLabel("Nama Kamera").focus();
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Tab");
  const input = await dialog.getByLabel("Nama Kamera").evaluate((el) => {
    const f = el.closest("div.flex.w-full.items-center") as HTMLElement;
    const s = getComputedStyle(f);
    return { shadow: s.boxShadow, border: s.borderTopColor };
  });

  // Select: fokus lewat keyboard
  const combo = dialog.getByRole("combobox", { name: "Lokasi Kamera" });
  await combo.focus();
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Tab");
  const select = await combo.evaluate((el) => {
    const s = getComputedStyle(el);
    return { shadow: s.boxShadow, border: s.borderTopColor, outline: s.outlineStyle };
  });

  expect(select.shadow).toBe(input.shadow);
  expect(select.border).toBe(input.border);
  expect(select.outline).toBe("none");
  expect(select.shadow).toContain("4px");

  // Select terbuka (klik) = state aktif yang sama
  await combo.click();
  const open = await combo.evaluate((el) => getComputedStyle(el).boxShadow);
  expect(open).toBe(input.shadow);
});
