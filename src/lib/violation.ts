import { DETECTIONS } from "@/data/detections";
import { IMAGES } from "@/data/seed";
import type { Camera, Violation } from "@/data/types";

/** Urut terbaru → terlama (tanggal lalu jam); urutan seed dipertahankan bila waktu sama. */
export function sortNewestFirst<T extends Pick<Violation, "date" | "time">>(rows: T[]): T[] {
  return rows
    .map((r, i) => ({ r, i }))
    .sort((a, b) => (b.r.date + b.r.time).localeCompare(a.r.date + a.r.time) || a.i - b.i)
    .map((x) => x.r);
}

/** Kotak "unsafe" yang dipakai sebagai bukti (deterministik per pelanggaran). */
export function evidenceBox(image: string, code: string) {
  const unsafe = (DETECTIONS[image] ?? DETECTIONS[IMAGES.factory]).filter((b) => !b.safe);
  const n = Number(code.replace(/\D/g, "")) || 0;
  return unsafe[n % unsafe.length];
}

export function evidenceImage(camera?: Pick<Camera, "image">) {
  return camera?.image ?? IMAGES.welding;
}

export type ViolationType = { key: "helm" | "sarung" | "kacamata" | "telinga"; label: string; count: number; percent: number };

const TYPES: { key: ViolationType["key"]; label: string; match: RegExp }[] = [
  { key: "helm", label: "Tanpa Helm", match: /helm/i },
  { key: "sarung", label: "Tanpa Sarung Tangan", match: /sarung/i },
  { key: "kacamata", label: "Tanpa Kacamata", match: /kacamata/i },
  { key: "telinga", label: "Tanpa Penutup Telinga", match: /telinga/i },
];

/**
 * Hitung pelanggaran per jenis APD. Satu catatan gabungan ("Tanpa Sarung Tangan dan Helm")
 * dihitung pada tiap jenis; persen = porsi dari seluruh jenis yang tercatat (total 100%).
 */
export function breakdownByType(rows: Pick<Violation, "note">[]): ViolationType[] {
  const counts = TYPES.map((t) => ({ ...t, count: rows.filter((r) => t.match.test(r.note)).length }));
  const total = counts.reduce((s, t) => s + t.count, 0);
  return counts
    .map(({ key, label, count }) => ({ key, label, count, percent: total ? Math.round((count / total) * 100) : 0 }))
    .sort((a, b) => b.count - a.count);
}
