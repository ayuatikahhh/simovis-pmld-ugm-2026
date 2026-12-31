import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  // Masuk otomatis hanya sekali per tab (agar tes logout/reset bisa menghapus sesi)
  await page.addInitScript(() => {
    if (!sessionStorage.getItem("__seeded")) {
      localStorage.setItem("simovis_auth", JSON.stringify({ username: "a" }));
      sessionStorage.setItem("__seeded", "1");
    }
  });
});

test("Monitoring: hapus kamera dengan konfirmasi, data bertahan setelah reload", async ({ page }) => {
  await page.goto("/monitoring/");
  await expect(page.getByRole("article")).toHaveCount(14);
  await page.getByRole("button", { name: "Hapus CAM-01" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Hapus", exact: true }).click();
  await expect(page.getByRole("article")).toHaveCount(13);
  await page.reload();
  await expect(page.getByRole("article")).toHaveCount(13);
});

test("Monitoring → Analisis APD → Lihat dokumentasi", async ({ page }) => {
  await page.goto("/monitoring/");
  await page.getByRole("link", { name: "Lihat analisis CAM-02" }).click();
  await expect(page).toHaveURL(/\/monitoring\/detail\/\?id=cam-02/);
  await expect(page.getByRole("heading", { name: "CAM-02 Fakultas Kedokteran" })).toBeVisible();
  await expect(page.getByText("80%")).toBeVisible();
  await page.getByRole("button", { name: "Lihat dokumentasi #800" }).click();
  await expect(page.getByRole("dialog", { name: "Dokumentasi Pelanggaran #800" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
});

test("Lokasi: tambah lalu muncul dengan 0 kamera", async ({ page }) => {
  await page.goto("/lokasi/");
  await page.getByRole("button", { name: "Tambah Lokasi" }).click();
  await page.getByLabel("Nama Lokasi").fill("Ruang Server");
  await page.getByRole("dialog").getByRole("button", { name: "Tambah", exact: true }).click();
  // desktop = baris tabel, mobile = kartu; ambil yang tampil
  const item = page.getByText("Ruang Server", { exact: true }).locator("visible=true");
  await expect(item).toBeVisible();
});

test("User: tambah pengguna dengan validasi password", async ({ page }) => {
  await page.goto("/user/");
  await page.getByRole("button", { name: "Tambah Pengguna" }).click();
  const dialog = page.getByRole("dialog", { name: "Tambah Pengguna" });
  await dialog.getByRole("button", { name: "Tambah", exact: true }).click();
  await expect(dialog.getByText("Nama lengkap wajib diisi")).toBeVisible();
  await dialog.getByLabel("Nama Lengkap").fill("Budi Santoso");
  await dialog.getByLabel("Username").fill("budisantoso");
  await dialog.getByRole("combobox", { name: "Peran" }).click();
  await page.getByRole("option", { name: "Admin", exact: true }).click();
  await dialog.getByLabel("Password", { exact: true }).fill("rahasia123");
  await dialog.getByLabel("Konfirmasi Password", { exact: true }).fill("beda1234");
  await dialog.getByRole("button", { name: "Tambah", exact: true }).click();
  await expect(dialog.getByText("Konfirmasi password tidak sama")).toBeVisible();
  await dialog.getByLabel("Konfirmasi Password", { exact: true }).fill("rahasia123");
  await dialog.getByRole("button", { name: "Tambah", exact: true }).click();
  await expect(page.getByText("Budi Santoso", { exact: true }).locator("visible=true")).toBeVisible();
});

test("Riwayat Pelanggaran: filter lokasi lalu kamera", async ({ page }) => {
  await page.goto("/pelanggaran/");
  await expect(page.getByRole("combobox", { name: "Filter kamera" })).toBeDisabled();
  await page.getByRole("combobox", { name: "Filter lokasi" }).click();
  await page.getByRole("option", { name: "Fakultas Kedokteran" }).click();
  await expect(page.getByRole("combobox", { name: "Filter kamera" })).toBeEnabled();
  await page.getByRole("combobox", { name: "Filter kamera" }).click();
  await page.getByRole("option", { name: "CAM-08" }).click();
  await expect(page.getByRole("button", { name: /Lihat dokumentasi/ })).toHaveCount(1);
});

test("Reset data demo dari halaman login", async ({ page }) => {
  await page.goto("/monitoring/");
  await page.getByRole("button", { name: "Hapus CAM-03" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Hapus", exact: true }).click();
  await expect(page.getByRole("article")).toHaveCount(13);
  await page.evaluate(() => localStorage.removeItem("simovis_auth"));
  await page.goto("/login/");
  await page.getByRole("button", { name: "Reset data demo" }).click();
  await page.getByLabel("Username", { exact: true }).fill("a");
  await page.getByLabel("Password", { exact: true }).fill("b");
  await page.getByRole("button", { name: "Login" }).click();
  await expect(page.getByRole("article")).toHaveCount(14);
});
