import { test, expect } from "@playwright/test";

test("halaman design system termuat", async ({ page }) => {
  await page.goto("/design-system/");
  await expect(page.getByRole("heading", { name: "Design System" })).toBeVisible();
});

test("dialog tambah kamera: buka, pilih lokasi, tutup dengan Esc", async ({ page }) => {
  await page.goto("/design-system/");
  await page.getByRole("button", { name: "Tambah Kamera" }).click();
  const dialog = page.getByRole("dialog", { name: "Tambah Sumber Pemantauan" });
  await expect(dialog).toBeVisible();

  await dialog.getByRole("combobox", { name: "Lokasi Kamera" }).click();
  await page.getByRole("option", { name: "Ruang Ujian OSCE" }).click();
  await expect(dialog.getByRole("combobox")).toContainText("Ruang Ujian OSCE");

  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
});
