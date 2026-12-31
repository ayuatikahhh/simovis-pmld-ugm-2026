import { breakdownByType, sortNewestFirst } from "./violation";

describe("sortNewestFirst", () => {
  it("terbaru di atas, urutan seed dipertahankan bila waktu sama", () => {
    const rows = [
      { id: "a", date: "2026-09-16", time: "10:00:00" },
      { id: "b", date: "2026-09-17", time: "09:00:00" },
      { id: "c", date: "2026-09-17", time: "09:00:00" },
      { id: "d", date: "2026-09-17", time: "14:00:00" },
    ];
    expect(sortNewestFirst(rows).map((r) => r.id)).toEqual(["d", "b", "c", "a"]);
  });
});

describe("breakdownByType", () => {
  it("menghitung tiap jenis dan menjumlah persen menjadi 100", () => {
    const res = breakdownByType([
      { note: "Tanpa Helm" },
      { note: "Tanpa Helm" },
      { note: "Tanpa Sarung Tangan" },
      { note: "Tanpa Sarung Tangan dan Helm" },
    ]);
    const get = (k: string) => res.find((r) => r.key === k)!;
    expect(get("helm").count).toBe(3);
    expect(get("sarung").count).toBe(2);
    expect(get("kacamata").count).toBe(0);
    expect(res.reduce((s, r) => s + r.percent, 0)).toBeGreaterThanOrEqual(99);
    expect(res[0].key).toBe("helm"); // urut terbanyak
  });
  it("tanpa data: semua 0%", () => {
    const res = breakdownByType([]);
    expect(res).toHaveLength(4);
    res.forEach((r) => expect(r).toMatchObject({ count: 0, percent: 0 }));
  });
});
