import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { cameraStore } from "@/data/hooks";
import MonitoringPage from "./page";

describe("Halaman Monitoring", () => {
  it("menampilkan 14 kamera, 3 pertama sesuai Figma", () => {
    render(<MonitoringPage />);
    const cards = screen.getAllByRole("article");
    expect(cards).toHaveLength(14);
    expect(cards[0]).toHaveAccessibleName("CAM-01 — Ruang Ujian OSCE");
    expect(cards[1]).toHaveAccessibleName("CAM-02 — Fakultas Kedokteran");
    expect(cards[2]).toHaveAccessibleName("CAM-03 — Fakultas Teknik Industri");
    expect(within(cards[1]).getByText("Live")).toBeInTheDocument();
    expect(within(cards[0]).queryByText("Live")).not.toBeInTheDocument();
  });

  it("mencari berdasarkan nama kamera atau lokasi", async () => {
    render(<MonitoringPage />);
    const search = screen.getByRole("searchbox");
    await userEvent.type(search, "osce");
    expect(screen.getAllByRole("article")).toHaveLength(2);
    await userEvent.clear(search);
    await userEvent.type(search, "cam-03");
    expect(screen.getAllByRole("article")).toHaveLength(1);
    await userEvent.clear(search);
    await userEvent.type(search, "tidak-ada");
    expect(screen.queryAllByRole("article")).toHaveLength(0);
    expect(screen.getByText("Kamera Tidak Ditemukan")).toBeInTheDocument();
  });

  it("memfilter berdasarkan lokasi", async () => {
    render(<MonitoringPage />);
    await userEvent.click(screen.getByRole("combobox", { name: "Filter lokasi" }));
    await userEvent.click(screen.getByRole("option", { name: "Gudang Bahan Baku" }));
    const cards = screen.getAllByRole("article");
    expect(cards).toHaveLength(2);
    cards.forEach((c) => expect(c).toHaveAccessibleName(/Gudang Bahan Baku/));
  });

  it("tombol Lihat Analisis menuju halaman detail kamera", () => {
    render(<MonitoringPage />);
    expect(screen.getByRole("link", { name: "Lihat analisis CAM-02" })).toHaveAttribute("href", "/monitoring/detail?id=cam-02");
  });

  it("menghapus kamera: perlu konfirmasi, Batal tidak menghapus", async () => {
    render(<MonitoringPage />);
    await userEvent.click(screen.getByRole("button", { name: "Hapus CAM-01" }));
    const dialog = await screen.findByRole("dialog", { name: "Hapus Kamera CAM-01" });
    await userEvent.click(within(dialog).getByRole("button", { name: "Batal" }));
    expect(cameraStore.get()).toHaveLength(14);

    await userEvent.click(screen.getByRole("button", { name: "Hapus CAM-01" }));
    const dialog2 = await screen.findByRole("dialog", { name: "Hapus Kamera CAM-01" });
    await userEvent.click(within(dialog2).getByRole("button", { name: "Hapus" }));
    expect(cameraStore.get()).toHaveLength(13);
    expect(screen.queryByRole("article", { name: /CAM-01 —/ })).not.toBeInTheDocument();
  });

  it("menambah kamera CCTV lewat modal", async () => {
    render(<MonitoringPage />);
    await userEvent.click(screen.getByRole("button", { name: "Tambah Kamera" }));
    const dialog = await screen.findByRole("dialog", { name: "Tambah Sumber Pemantauan" });

    // validasi
    await userEvent.click(within(dialog).getByRole("button", { name: "Hubungkan Kamera" }));
    expect(within(dialog).getByText("Nama kamera wajib diisi")).toBeInTheDocument();
    expect(within(dialog).getByText("Pilih lokasi kamera")).toBeInTheDocument();
    expect(within(dialog).getByText("URL RTSP atau IP kamera wajib diisi")).toBeInTheDocument();

    await userEvent.type(within(dialog).getByLabelText("Nama Kamera"), "CAM-15");
    await userEvent.click(within(dialog).getByRole("combobox", { name: "Lokasi Kamera" }));
    await userEvent.click(screen.getByRole("option", { name: "Ruang Pengawasan" }));
    await userEvent.type(within(dialog).getByLabelText("URL RTSP atau IP Kamera"), "rtsp://10.0.0.5:554/live");
    await userEvent.click(within(dialog).getByRole("button", { name: "Hubungkan Kamera" }));

    const cams = cameraStore.get();
    expect(cams).toHaveLength(15);
    expect(cams[14]).toMatchObject({ name: "CAM-15", locationId: "loc-pengawasan", source: "cctv", live: true });
    expect(await screen.findByRole("article", { name: "CAM-15 — Ruang Pengawasan" })).toBeInTheDocument();
  });

  it("tab Upload Video menampilkan dropzone dan tombol Unggah", async () => {
    render(<MonitoringPage />);
    await userEvent.click(screen.getByRole("button", { name: "Tambah Kamera" }));
    const dialog = await screen.findByRole("dialog");
    await userEvent.click(within(dialog).getByRole("tab", { name: "Upload Video" }));
    expect(within(dialog).getByText(/klik untuk memilih/)).toBeInTheDocument();
    expect(within(dialog).getByText("Format yang didukung: MP4, AVI, MKV")).toBeInTheDocument();
    await userEvent.click(within(dialog).getByRole("button", { name: "Unggah" }));
    expect(within(dialog).getByText("Pilih berkas video terlebih dahulu")).toBeInTheDocument();
  });
});
