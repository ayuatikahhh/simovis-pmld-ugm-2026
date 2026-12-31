"use client";

import { createStore } from "@/lib/store";
import { SEED_CAMERAS, SEED_LOCATIONS, SEED_USERS, SEED_VIOLATIONS, IMAGES } from "./seed";
import type { Camera, Location, Role, User, Violation } from "./types";

export const locationStore = createStore<Location[]>("locations", SEED_LOCATIONS);
export const cameraStore = createStore<Camera[]>("cameras", SEED_CAMERAS);
export const userStore = createStore<User[]>("users", SEED_USERS);
export const violationStore = createStore<Violation[]>("violations", SEED_VIOLATIONS);

const uid = (prefix: string) => `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
const PLACEHOLDER_IMAGES = [IMAGES.welding, IMAGES.factory, IMAGES.workers];

// ---------- Lokasi ----------
export function addLocation(name: string): Location {
  const loc = { id: uid("loc"), name: name.trim() };
  locationStore.set((prev) => [...prev, loc]);
  return loc;
}
export function updateLocation(id: string, name: string) {
  locationStore.set((prev) => prev.map((l) => (l.id === id ? { ...l, name: name.trim() } : l)));
}
/** Menghapus lokasi ikut menghapus kamera di dalamnya. */
export function removeLocation(id: string) {
  locationStore.set((prev) => prev.filter((l) => l.id !== id));
  cameraStore.set((prev) => prev.filter((c) => c.locationId !== id));
}

// ---------- Kamera ----------
export type NewCamera = {
  name: string;
  locationId: string;
  source: "cctv" | "upload";
  url?: string;
  fileName?: string;
};
export function addCamera(input: NewCamera): Camera {
  const cams = cameraStore.get();
  const camera: Camera = {
    id: uid("cam"),
    name: input.name.trim(),
    locationId: input.locationId,
    source: input.source,
    url: input.url?.trim(),
    fileName: input.fileName,
    image: PLACEHOLDER_IMAGES[cams.length % PLACEHOLDER_IMAGES.length],
    live: input.source === "cctv",
  };
  cameraStore.set((prev) => [...prev, camera]);
  return camera;
}
export function removeCamera(id: string) {
  cameraStore.set((prev) => prev.filter((c) => c.id !== id));
}
/** Saran nama kamera berikutnya, mis. "CAM-15". */
export function nextCameraName(cameras: Camera[]) {
  const max = cameras.reduce((m, c) => {
    const n = /^CAM-(\d+)$/i.exec(c.name)?.[1];
    return n ? Math.max(m, Number(n)) : m;
  }, 0);
  return `CAM-${String(max + 1).padStart(2, "0")}`;
}

// ---------- Pengguna ----------
export function addUser(input: { name: string; username: string; role: Role }): User {
  const user = { id: uid("usr"), name: input.name.trim(), username: input.username.trim(), role: input.role };
  userStore.set((prev) => [...prev, user]);
  return user;
}
export function updateUser(id: string, input: { name: string; username: string; role: Role }) {
  userStore.set((prev) =>
    prev.map((u) => (u.id === id ? { ...u, name: input.name.trim(), username: input.username.trim(), role: input.role } : u)),
  );
}
export function removeUser(id: string) {
  userStore.set((prev) => prev.filter((u) => u.id !== id));
}

// ---------- Ringkasan analisis per kamera (deterministik, data demo) ----------
export function cameraSummary(camera: Pick<Camera, "name">) {
  if (camera.name === "CAM-02") return { detected: 100, compliant: 20, violations: 80 };
  const n = Number(/(\d+)/.exec(camera.name)?.[1] ?? 1);
  const detected = 60 + ((n * 17) % 60);
  const violations = Math.round(detected * (0.2 + (((n * 13) % 45) / 100)));
  return { detected, violations, compliant: detected - violations };
}
