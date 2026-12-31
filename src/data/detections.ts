import { IMAGES } from "./seed";

/** Satu kotak deteksi, koordinat dalam piksel bingkai referensi Figma 776×437. */
export type DetectionBox = {
  id: string;
  safe: boolean;
  x: number;
  y: number;
  w: number;
  h: number;
  /** Ukuran font label (px pada bingkai referensi) */
  fs: number;
  /** Tebal garis kotak (px pada bingkai referensi) */
  bw: number;
};

export const REF_W = 776;
export const REF_H = 437;

/** Kotak deteksi per gambar kamera. "factory" sama persis dengan frame Figma (CAM-02). */
export const DETECTIONS: Record<string, DetectionBox[]> = {
  [IMAGES.factory]: [
    { id: "ID889", safe: true, x: 94, y: 130, w: 72, h: 125, fs: 8, bw: 2 },
    { id: "ID902", safe: true, x: 590, y: 155, w: 51, h: 88.5, fs: 5.667, bw: 1.417 },
    { id: "ID901", safe: false, x: 726, y: 237, w: 48.4, h: 95, fs: 4.841, bw: 1.21 },
    { id: "ID903", safe: false, x: 734, y: 215, w: 48.4, h: 95, fs: 4.841, bw: 1.21 },
    { id: "ID800", safe: false, x: 34, y: 46, w: 31.2, h: 61.2, fs: 3.12, bw: 0.78 },
  ],
  // Diukur langsung pada gambar (bingkai 776×437, object-cover): kotak melingkupi helm sampai badan.
  [IMAGES.welding]: [
    { id: "ID810", safe: true, x: 303, y: 0, w: 158, h: 425, fs: 7, bw: 1.8 },
    { id: "ID811", safe: false, x: 452, y: 0, w: 238, h: 425, fs: 7, bw: 1.8 },
  ],
  [IMAGES.workers]: [
    { id: "ID820", safe: true, x: 255, y: 128, w: 190, h: 297, fs: 7, bw: 1.8 },
    { id: "ID821", safe: true, x: 442, y: 55, w: 150, h: 345, fs: 7, bw: 1.8 },
    { id: "ID822", safe: false, x: 598, y: 110, w: 152, h: 325, fs: 7, bw: 1.8 },
  ],
};
