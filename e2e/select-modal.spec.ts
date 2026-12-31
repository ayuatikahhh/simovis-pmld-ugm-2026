import { test, expect } from "@playwright/test";

test("daftar lokasi di modal tidak terpotong dan semua opsi bisa dipilih", async ({ page, isMobile }) => {
  await page.addInitScript(() => localStorage.setItem("simovis_auth", JSON.stringify({ username: "a" })));
  await page.goto("/monitoring/");
  await page.getByRole("button", { name: "Tambah Kamera" }).click();
  const dialog = page.getByRole("dialog", { name: "Tambah Sumber Pemantauan" });
  await dialog.getByRole("combobox", { name: "Lokasi Kamera" }).click();

  const last = page.getByRole("option", { name: "Ruang Pengawasan" });
  await expect(last).toBeVisible();
  // Desktop: seluruh daftar muat. Mobile: ruang sempit → daftar menggulir di dalamnya, tetap bisa dipilih.
  if (!isMobile) await expect(last).toBeInViewport({ ratio: 1 });
  await last.click();
  await expect(dialog.getByRole("combobox", { name: "Lokasi Kamera" })).toContainText("Ruang Pengawasan");
});

test("Escape pada daftar terbuka menutup daftar saja", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("simovis_auth", JSON.stringify({ username: "a" })));
  await page.goto("/monitoring/");
  await page.getByRole("button", { name: "Tambah Kamera" }).click();
  const dialog = page.getByRole("dialog", { name: "Tambah Sumber Pemantauan" });
  await dialog.getByRole("combobox", { name: "Lokasi Kamera" }).click();
  await expect(page.getByRole("listbox")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("listbox")).toBeHidden();
  await expect(dialog).toBeVisible();
});
