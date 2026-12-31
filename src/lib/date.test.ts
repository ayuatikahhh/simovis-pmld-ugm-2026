import { formatDate, formatDateLong, formatRange, formatToday, formatWib, inRange, monthCells, parseISO, toISO } from "./date";

describe("date utils", () => {
  it("toISO / parseISO bolak-balik", () => {
    expect(toISO(2026, 8, 7)).toBe("2026-09-07");
    expect(parseISO("2026-09-07")).toEqual({ y: 2026, m: 8, d: 7 });
  });

  it("formatDate & formatDateLong dalam bahasa Indonesia", () => {
    expect(formatDate("2026-09-17")).toBe("17 Sep 2026");
    expect(formatDate("2026-05-03")).toBe("3 Mei 2026");
    expect(formatDateLong("2026-08-01")).toBe("1 Agustus 2026");
  });

  it("formatRange ringkas", () => {
    expect(formatRange(null, null)).toBe("");
    expect(formatRange("2026-09-17", null)).toBe("17 Sep 2026");
    expect(formatRange("2026-09-17", "2026-09-17")).toBe("17 Sep 2026");
    expect(formatRange("2026-09-15", "2026-09-17")).toBe("15 – 17 Sep 2026");
    expect(formatRange("2026-08-30", "2026-09-02")).toBe("30 Agu – 2 Sep 2026");
    expect(formatRange("2025-12-30", "2026-01-02")).toBe("30 Des 2025 – 2 Jan 2026");
  });

  it("formatToday", () => {
    expect(formatToday(new Date(2026, 11, 31))).toBe("Kamis, 31 Desember 2026");
  });

  it("formatWib memakai zona Asia/Jakarta (UTC+7)", () => {
    expect(formatWib(new Date("2026-09-17T07:28:16Z"))).toBe("17 Sep 2026 | 14 : 28 : 16 WIB");
  });

  it("inRange inklusif dan boleh terbuka sebelah", () => {
    expect(inRange("2026-09-17", "2026-09-15", "2026-09-17")).toBe(true);
    expect(inRange("2026-09-18", "2026-09-15", "2026-09-17")).toBe(false);
    expect(inRange("2026-09-10", null, "2026-09-17")).toBe(true);
    expect(inRange("2026-09-10", null, null)).toBe(true);
  });

  it("monthCells: Juni 2025 mulai Minggu, 30 hari", () => {
    const cells = monthCells(2025, 5);
    expect(cells.length % 7).toBe(0);
    expect(cells[0]).toBe("2025-06-01");
    expect(cells.filter(Boolean)).toHaveLength(30);
  });

  it("monthCells: September 2026 mulai Selasa (2 sel kosong di awal)", () => {
    const cells = monthCells(2026, 8);
    expect(cells.slice(0, 2)).toEqual([null, null]);
    expect(cells[2]).toBe("2026-09-01");
  });
});
