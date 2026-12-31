import { validateCamera } from "./AddCameraModal";

const file = (name: string) => new File(["x"], name, { type: "video/mp4" });
const base = { source: "cctv" as const, name: "CAM-15", locationId: "loc-fk", url: "rtsp://192.168.1.100:554/stream", file: null };

describe("validateCamera", () => {
  it("lolos untuk data CCTV yang benar", () => {
    expect(validateCamera(base, [])).toEqual({});
  });
  it("menerima IP:port saja dan http(s)", () => {
    expect(validateCamera({ ...base, url: "192.168.1.100:554" }, [])).toEqual({});
    expect(validateCamera({ ...base, url: "http://cam.local/stream" }, [])).toEqual({});
  });
  it("menolak nama kosong, terlalu panjang, dan duplikat (tak peka huruf besar)", () => {
    expect(validateCamera({ ...base, name: " " }, []).name).toMatch(/wajib/);
    expect(validateCamera({ ...base, name: "x".repeat(41) }, []).name).toMatch(/maksimal/);
    expect(validateCamera({ ...base, name: "cam-01" }, [{ name: "CAM-01" }]).name).toMatch(/sudah digunakan/);
  });
  it("menolak lokasi kosong dan URL tidak valid", () => {
    expect(validateCamera({ ...base, locationId: "" }, []).location).toBeDefined();
    expect(validateCamera({ ...base, url: "" }, []).url).toMatch(/wajib/);
    expect(validateCamera({ ...base, url: "bukan url" }, []).url).toMatch(/Format/);
  });
  it("tab upload: wajib berkas MP4/AVI/MKV", () => {
    const up = { ...base, source: "upload" as const, url: "" };
    expect(validateCamera(up, []).file).toMatch(/Pilih/);
    expect(validateCamera({ ...up, file: file("a.mov") }, []).file).toMatch(/MP4, AVI, atau MKV/);
    expect(validateCamera({ ...up, file: file("A.MKV") }, [])).toEqual({});
  });
});
