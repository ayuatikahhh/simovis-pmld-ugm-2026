import type { Camera, Location, User, Violation } from "./types";

export const IMAGES = {
  welding: "/images/cam-welding.jpg",
  factory: "/images/cam-factory.jpg",
  workers: "/images/cam-workers.jpg",
} as const;
const IMAGE_CYCLE = [IMAGES.welding, IMAGES.factory, IMAGES.workers];

export const SEED_LOCATIONS: Location[] = [
  { id: "loc-fk", name: "Fakultas Kedokteran" },
  { id: "loc-feb", name: "Fakultas Ekonomika dan Bisnis" },
  { id: "loc-osce", name: "Ruang Ujian OSCE" },
  { id: "loc-fti", name: "Fakultas Teknik Industri" },
  { id: "loc-konstruksi", name: "Ruang Konstruksi" },
  { id: "loc-gudang", name: "Gudang Bahan Baku" },
  { id: "loc-pengawasan", name: "Ruang Pengawasan" },
];

// 14 kamera = 2 per lokasi (sesuai "Jumlah Kamera: 2" di Figma).
// Tiga kartu pertama identik dengan desain: CAM-01 OSCE, CAM-02 FK (Live), CAM-03 FTI.
const CAMERA_LOCATIONS = [
  "loc-osce", // CAM-01
  "loc-fk", // CAM-02
  "loc-fti", // CAM-03
  "loc-feb", // CAM-04
  "loc-konstruksi", // CAM-05
  "loc-gudang", // CAM-06
  "loc-pengawasan", // CAM-07
  "loc-fk", // CAM-08
  "loc-feb", // CAM-09
  "loc-osce", // CAM-10
  "loc-fti", // CAM-11
  "loc-konstruksi", // CAM-12
  "loc-gudang", // CAM-13
  "loc-pengawasan", // CAM-14
];
const LIVE = new Set([2, 5, 9]);

export const SEED_CAMERAS: Camera[] = CAMERA_LOCATIONS.map((locationId, i) => {
  const n = i + 1;
  const num = String(n).padStart(2, "0");
  const live = LIVE.has(n);
  return {
    id: `cam-${num}`,
    name: `CAM-${num}`,
    locationId,
    source: live ? "cctv" : "upload",
    ...(live ? { url: `rtsp://admin:pass@192.168.1.${100 + n}:554/stream` } : { fileName: `rekaman-${num}.mp4` }),
    image: IMAGE_CYCLE[i % 3],
    live,
  };
});

export const SEED_USERS: User[] = [
  { id: "usr-1", name: "Dzakiya Hakima Adila", username: "dzakiyahakimaadila", role: "Super Admin" },
  { id: "usr-2", name: "Salwa Diyah Nafla", username: "naflaaa2", role: "Admin" },
  { id: "usr-3", name: "Khairani Nuraddawiyah", username: "khainnerjoy", role: "Admin" },
];

const LOC_NAME = Object.fromEntries(SEED_LOCATIONS.map((l) => [l.id, l.name]));
const camLoc = (n: number) => CAMERA_LOCATIONS[n - 1];

// [kode, nomor kamera, catatan, tanggal, jam]
type Row = [string, number, string, string, string];
const ROWS: Row[] = [
  ["#800", 2, "Tanpa Sarung Tangan", "2026-09-17", "14:28:16"],
  ["#810", 5, "Tanpa Helm", "2026-09-17", "14:27:52"],
  ["#880", 2, "Tanpa Helm", "2026-09-17", "14:26:40"],
  ["#815", 1, "Tanpa Sarung Tangan dan Helm", "2026-09-17", "14:25:03"],
  ["#900", 2, "Tanpa Sarung Tangan dan Helm", "2026-09-17", "14:24:11"],
  ["#820", 6, "Tanpa Helm", "2026-09-17", "14:22:47"],
  ["#901", 2, "Tanpa Helm", "2026-09-17", "14:20:29"],
  ["#825", 7, "Tanpa Sarung Tangan", "2026-09-17", "14:18:05"],
  ["#922", 2, "Tanpa Sarung Tangan", "2026-09-17", "14:15:36"],
  ["#830", 3, "Tanpa Kacamata Pelindung", "2026-09-17", "14:12:58"],
  ["#903", 2, "Tanpa Helm", "2026-09-17", "14:10:14"],
  ["#835", 4, "Tanpa Helm", "2026-09-17", "13:58:31"],
  ["#956", 2, "Tanpa Helm", "2026-09-17", "13:52:09"],
  ["#840", 8, "Tanpa Sarung Tangan", "2026-09-16", "16:41:22"],
  ["#845", 9, "Tanpa Helm", "2026-09-16", "16:05:47"],
  ["#850", 10, "Tanpa Penutup Telinga", "2026-09-16", "15:33:18"],
  ["#855", 11, "Tanpa Helm", "2026-09-16", "11:20:03"],
  ["#860", 12, "Tanpa Sarung Tangan dan Helm", "2026-09-16", "10:12:44"],
  ["#865", 13, "Tanpa Helm", "2026-09-15", "15:47:30"],
  ["#870", 14, "Tanpa Kacamata Pelindung", "2026-09-15", "14:09:12"],
  ["#875", 1, "Tanpa Helm", "2026-09-15", "09:31:55"],
  ["#885", 5, "Tanpa Sarung Tangan", "2026-09-14", "13:26:08"],
  ["#890", 6, "Tanpa Helm", "2026-09-14", "10:44:21"],
  ["#895", 3, "Tanpa Sarung Tangan", "2026-09-13", "15:02:39"],
];

export const SEED_VIOLATIONS: Violation[] = ROWS.map(([code, n, note, date, time]) => ({
  id: `vio-${code.slice(1)}`,
  code,
  cameraId: `cam-${String(n).padStart(2, "0")}`,
  locationId: camLoc(n),
  cameraName: `CAM-${String(n).padStart(2, "0")}`,
  locationName: LOC_NAME[camLoc(n)],
  date,
  time,
  note,
}));
