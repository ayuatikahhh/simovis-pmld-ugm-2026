import { test, expect, type Page } from "@playwright/test";

/**
 * Memverifikasi state tombol terhadap Design System Figma
 * (Design System › Buttons, ukuran md). Nilai = token Figma, kecuali ring fokus
 * secondary & destructive yang sengaja diperkuat agar terlihat (lihat Button.tsx).
 */
const SPEC = {
  primary: { default: "#560084", hover: "#3c005b", pressed: "#2f0048", disabled: "#b4a8bb", text: "#fcf6ff", ring: "#56008429" },
  secondary: { default: "#ebe8ed", hover: "#b4a8bb", pressed: "#7f6d8b", disabled: "#f7f6f8", text: "#2f0048", ring: "#56008429" },
  destructive: { default: "#ffcdce70", hover: "#f2c4c5", pressed: "#f2c4c5", disabled: "#ffebeb", text: "#dd0000", ring: "#dd000029" },
  outline: { default: "transparent", hover: "#f9edff", pressed: "#f2daff", disabled: "transparent", text: "#560084", ring: "#56008429" },
  borderless: { default: "transparent", hover: "#f7f5f8", pressed: "#f2eff3", disabled: "transparent", text: "#560084", ring: "#56008429" },
} as const;

/** Ubah warna hex (#rrggbb / #rrggbbaa / transparent) ke "rgb(a)" seperti hasil getComputedStyle. */
function toRgb(hex: string) {
  if (hex === "transparent") return "rgba(0, 0, 0, 0)";
  const h = hex.replace("#", "");
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  if (h.length === 8) {
    const a = parseInt(h.slice(6, 8), 16) / 255;
    return `rgba(${r}, ${g}, ${b}, ${Number(a.toFixed(3))})`;
  }
  return `rgb(${r}, ${g}, ${b})`;
}

const style = (page: Page, id: string, prop: string) =>
  page.getByTestId(id).evaluate((el, p) => getComputedStyle(el).getPropertyValue(p), prop);

// Warna alfa bisa dibulatkan browser; bandingkan 3 digit pertama channel + alfa mendekati.
function expectColor(actual: string, expectedHex: string) {
  const parse = (c: string) => (c.match(/[\d.]+/g) ?? []).map(Number);
  const a = parse(actual);
  const e = parse(toRgb(expectedHex));
  expect(a.slice(0, 3)).toEqual(e.slice(0, 3));
  expect(a[3] ?? 1).toBeCloseTo(e[3] ?? 1, 1);
}

test.describe("State tombol sesuai design system", () => {
  test.beforeEach(async ({ page, isMobile }) => {
    test.skip(isMobile, "hover/focus diverifikasi di desktop");
    await page.goto("/design-system/");
    // matikan transisi agar warna akhir bisa dibaca langsung
    await page.addStyleTag({ content: "*{transition:none!important}" });
  });

  for (const [variant, s] of Object.entries(SPEC)) {
    test(`${variant}: default, hover, pressed, focused, disabled`, async ({ page }) => {
      const id = `btn-${variant}-md`;
      const btn = page.getByTestId(id);
      await btn.scrollIntoViewIfNeeded();

      // default
      expectColor(await style(page, id, "background-color"), s.default);
      expectColor(await style(page, id, "color"), s.text);

      // hover
      await btn.hover();
      expectColor(await style(page, id, "background-color"), s.hover);

      // pressed
      await page.mouse.down();
      expectColor(await style(page, id, "background-color"), s.pressed);
      await page.mouse.up();
      await page.mouse.move(0, 0);

      // focused (keyboard): cincin 4px dengan warna token
      await btn.focus();
      await page.keyboard.press("Shift+Tab");
      await page.keyboard.press("Tab");
      const shadow = await style(page, id, "box-shadow");
      const ringRgb = toRgb(s.ring).replace(/rgba?\(|\)/g, "").split(",").map((x) => x.trim());
      expect(shadow).toContain("4px");
      expect(shadow).toContain(ringRgb[0]);

      // disabled
      const dis = `btn-${variant}-disabled`;
      await expect(page.getByTestId(dis)).toBeDisabled();
      expectColor(await style(page, dis, "background-color"), s.disabled);
    });
  }

  test("tinggi tiap ukuran: xs 28, sm 32, md 44, lg 52, xl 64", async ({ page }) => {
    const heights = { xs: 28, sm: 32, md: 44, lg: 52, xl: 64 };
    for (const [size, h] of Object.entries(heights)) {
      const box = await page.getByTestId(`btn-primary-${size}`).boundingBox();
      expect(Math.round(box!.height)).toBe(h);
    }
  });
});
