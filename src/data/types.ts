export type Location = { id: string; name: string };

export type Camera = {
  id: string;
  /** Nama tampil, mis. "CAM-01" */
  name: string;
  locationId: string;
  source: "cctv" | "upload";
  /** URL RTSP/IP (sumber cctv) */
  url?: string;
  /** Nama berkas (sumber upload) */
  fileName?: string;
  image: string;
  live: boolean;
};

export type Role = "Super Admin" | "Admin";

export type User = { id: string; name: string; username: string; role: Role };

export type Violation = {
  id: string;
  /** Kode tampil, mis. "#800" */
  code: string;
  cameraId: string;
  locationId: string;
  /** Salinan nama saat kejadian (tetap tampil walau kamera/lokasi dihapus) */
  cameraName: string;
  locationName: string;
  /** ISO yyyy-mm-dd */
  date: string;
  /** HH:mm:ss */
  time: string;
  note: string;
};
