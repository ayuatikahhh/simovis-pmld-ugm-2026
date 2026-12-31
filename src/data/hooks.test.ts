import {
  addCamera,
  addLocation,
  addUser,
  cameraStore,
  cameraSummary,
  locationStore,
  nextCameraName,
  removeCamera,
  removeLocation,
  removeUser,
  updateLocation,
  updateUser,
  userStore,
} from "./hooks";

describe("data demo", () => {
  it("data awal: 7 lokasi × 2 kamera, 3 pengguna", () => {
    expect(locationStore.get()).toHaveLength(7);
    expect(cameraStore.get()).toHaveLength(14);
    expect(userStore.get()).toHaveLength(3);
    for (const loc of locationStore.get()) {
      expect(cameraStore.get().filter((c) => c.locationId === loc.id)).toHaveLength(2);
    }
  });

  it("tiga kamera pertama sama dengan desain Figma", () => {
    const [a, b, c] = cameraStore.get();
    expect([a.name, b.name, c.name]).toEqual(["CAM-01", "CAM-02", "CAM-03"]);
    expect(b.live).toBe(true);
    expect(a.live).toBe(false);
  });

  it("menambah & menghapus kamera", () => {
    const loc = locationStore.get()[0].id;
    const cam = addCamera({ name: "  CAM-15 ", locationId: loc, source: "cctv", url: "rtsp://1.2.3.4/x" });
    expect(cam.name).toBe("CAM-15");
    expect(cam.live).toBe(true);
    expect(cameraStore.get()).toHaveLength(15);
    removeCamera(cam.id);
    expect(cameraStore.get()).toHaveLength(14);
  });

  it("kamera dari upload tidak berstatus live", () => {
    const cam = addCamera({ name: "X", locationId: "loc-fk", source: "upload", fileName: "a.mp4" });
    expect(cam.live).toBe(false);
  });

  it("nextCameraName melanjutkan nomor terbesar", () => {
    expect(nextCameraName(cameraStore.get())).toBe("CAM-15");
    expect(nextCameraName([])).toBe("CAM-01");
  });

  it("menambah, mengubah, menghapus lokasi (kamera ikut terhapus)", () => {
    const loc = addLocation("  Lab Baru ");
    expect(loc.name).toBe("Lab Baru");
    updateLocation(loc.id, "Lab Baru 2");
    expect(locationStore.get().find((l) => l.id === loc.id)?.name).toBe("Lab Baru 2");
    addCamera({ name: "CAM-X", locationId: loc.id, source: "upload", fileName: "a.mp4" });
    removeLocation(loc.id);
    expect(locationStore.get().some((l) => l.id === loc.id)).toBe(false);
    expect(cameraStore.get().some((c) => c.locationId === loc.id)).toBe(false);
  });

  it("menambah, mengubah, menghapus pengguna", () => {
    const u = addUser({ name: " Budi ", username: " budi ", role: "Admin" });
    expect(u).toMatchObject({ name: "Budi", username: "budi" });
    updateUser(u.id, { name: "Budi S", username: "budis", role: "Super Admin" });
    expect(userStore.get().find((x) => x.id === u.id)).toMatchObject({ name: "Budi S", role: "Super Admin" });
    removeUser(u.id);
    expect(userStore.get().some((x) => x.id === u.id)).toBe(false);
  });

  it("ringkasan CAM-02 sama dengan Figma (100 / 20 / 80) dan selalu konsisten", () => {
    expect(cameraSummary({ name: "CAM-02" })).toEqual({ detected: 100, compliant: 20, violations: 80 });
    for (let n = 1; n <= 30; n++) {
      const s = cameraSummary({ name: `CAM-${n}` });
      expect(s.compliant + s.violations).toBe(s.detected);
      expect(s.compliant).toBeGreaterThanOrEqual(0);
    }
  });
});
