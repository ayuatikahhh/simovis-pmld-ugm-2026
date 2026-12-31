import { test, expect } from "@playwright/test";

test.describe("Autentikasi demo", () => {
  test("halaman dashboard dilindungi: belum login diarahkan ke login", async ({ page }) => {
    await page.goto("/monitoring/");
    await expect(page).toHaveURL(/\/login\/$/);
    await expect(page.getByRole("heading", { name: "Login" })).toBeVisible();
  });

  test("halaman utama mengarahkan ke login saat belum masuk", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveURL(/\/login\/$/);
  });

  test("validasi: kolom kosong menampilkan pesan dan tetap di login", async ({ page }) => {
    await page.goto("/login/");
    await page.getByRole("button", { name: "Login" }).click();
    await expect(page.getByText("Username wajib diisi")).toBeVisible();
    await expect(page.getByText("Password wajib diisi")).toBeVisible();
    await expect(page).toHaveURL(/\/login\/$/);
  });

  test("username & password apa saja bisa masuk, sesi bertahan saat reload, lalu logout", async ({ page, isMobile }) => {
    await page.goto("/login/");
    await page.getByLabel("Username", { exact: true }).fill("123456");
    await page.getByLabel("Password", { exact: true }).fill("bebas");
    await page.getByRole("button", { name: "Login" }).click();

    await expect(page).toHaveURL(/\/monitoring\/$/);
    await expect(page.getByRole("heading", { name: "Monitoring Kepatuhan APD" })).toBeVisible();
    await expect(page.getByText("Super Admin")).toBeVisible();

    await page.reload();
    await expect(page.getByRole("heading", { name: "Monitoring Kepatuhan APD" })).toBeVisible();

    // sudah login: membuka /login/ langsung kembali ke dashboard
    await page.goto("/login/");
    await expect(page).toHaveURL(/\/monitoring\/$/);

    if (isMobile) await page.getByRole("button", { name: "Buka menu navigasi" }).click();
    await page.getByRole("button", { name: "Log Out" }).click();
    await expect(page).toHaveURL(/\/login\/$/);

    // setelah logout dashboard kembali terkunci
    await page.goto("/lokasi/");
    await expect(page).toHaveURL(/\/login\/$/);
  });

  test("navigasi sidebar: semua menu bisa dibuka", async ({ page, isMobile }) => {
    await page.goto("/login/");
    await page.getByLabel("Username", { exact: true }).fill("a");
    await page.getByLabel("Password", { exact: true }).fill("b");
    await page.getByRole("button", { name: "Login" }).click();
    await expect(page).toHaveURL(/\/monitoring\/$/);

    const menus = [
      ["Manajemen Lokasi", /\/lokasi\/$/, "Manajemen Lokasi"],
      ["Manajemen User", /\/user\/$/, "Manajemen Pengguna"],
      ["Riwayat Pelanggaran", /\/pelanggaran\/$/, "Daftar Pelanggaran APD"],
      ["Monitoring", /\/monitoring\/$/, "Monitoring Kepatuhan APD"],
    ] as const;
    for (const [name, url, heading] of menus) {
      if (isMobile) await page.getByRole("button", { name: "Buka menu navigasi" }).click();
      await page.getByRole("link", { name }).click();
      await expect(page).toHaveURL(url);
      await expect(page.getByRole("heading", { name: heading })).toBeVisible();
    }
  });

  test("layout login: ilustrasi hanya di desktop, logo di mobile", async ({ page, isMobile }) => {
    await page.goto("/login/");
    const art = page.getByRole("img", { name: /Perlengkapan APD/ });
    if (isMobile) {
      await expect(art).toBeHidden();
      await expect(page.getByRole("img", { name: "Simovis" })).toBeVisible();
    } else {
      await expect(art).toBeVisible();
    }
    await expect(page.getByText("isi username & password apa saja")).toBeVisible();
  });
});
