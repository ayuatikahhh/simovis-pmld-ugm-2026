import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { violationStore } from "@/data/hooks";
import AnalysisPage from "./page";

let query = "id=cam-02";
vi.mock("next/navigation", () => ({ useSearchParams: () => new URLSearchParams(query) }));

describe("Halaman Analisis APD", () => {
  beforeEach(() => {
    query = "id=cam-02";
  });

  it("menampilkan judul, ringkasan (80% / 100 / 20 / 80) sesuai Figma", async () => {
    render(<AnalysisPage />);
    expect(await screen.findByRole("heading", { name: "CAM-02 Fakultas Kedokteran" })).toBeInTheDocument();
    // angka naik halus (count-up) lalu berhenti di nilai akhir
    expect(await screen.findByText("80%", {}, { timeout: 3000 })).toBeInTheDocument();
    expect(await screen.findByText("100 Pekerja terdeteksi hari ini", {}, { timeout: 3000 })).toBeInTheDocument();
    expect(await screen.findByText("20 Patuh", {}, { timeout: 3000 })).toBeInTheDocument();
    expect(await screen.findByText("80 Pelanggaran", {}, { timeout: 3000 })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: /80 persen pelanggaran/ })).toBeInTheDocument();
  });

  it("menampilkan 5 kotak deteksi (2 aman, 3 tidak aman) yang berkedip", async () => {
    render(<AnalysisPage />);
    const boxes = await screen.findAllByTestId("bbox");
    expect(boxes).toHaveLength(5);
    expect(boxes.filter((b) => b.dataset.safe === "true")).toHaveLength(2);
    boxes.forEach((b) => expect(b).toHaveClass("animate-bbox"));
  });

  it("tabel menampilkan 7 pelanggaran CAM-02 (ID sesuai Figma)", async () => {
    render(<AnalysisPage />);
    const table = await screen.findByRole("table", { name: "Pelanggaran CAM-02" });
    const ids = within(table)
      .getAllByRole("row")
      .slice(1)
      .map((r) => within(r).getAllByRole("cell")[0].textContent);
    expect(ids).toEqual(["#800", "#880", "#900", "#901", "#922", "#903", "#956"]);
    expect(within(table).getAllByText("17 Sep 2026")).toHaveLength(7);
  });

  it("tombol Pause/Putar mengatur animasi kedip", async () => {
    render(<AnalysisPage />);
    const [box] = await screen.findAllByTestId("bbox");
    expect(box.style.animationPlayState).toBe("running");
    const [pause] = screen.getAllByRole("button", { name: "Jeda" });
    await userEvent.click(pause);
    expect(box.style.animationPlayState).toBe("paused");
  });

  it("filter rentang tanggal: di luar tanggal kejadian → keadaan kosong", async () => {
    render(<AnalysisPage />);
    await userEvent.click(await screen.findByRole("button", { name: /Rentang Tanggal/ }));
    await userEvent.click(screen.getByRole("button", { name: "15 September 2026" }));
    await userEvent.click(screen.getByRole("button", { name: "16 September 2026" }));
    expect(screen.getAllByText("Tidak ada pelanggaran pada rentang tanggal ini.").length).toBeGreaterThan(0);

    await userEvent.click(screen.getByRole("button", { name: /15 – 16 Sep 2026/ }));
    await userEvent.click(screen.getByRole("button", { name: "Atur ulang" }));
    expect(within(screen.getByRole("table")).getAllByRole("row")).toHaveLength(8);
  });

  it("tombol Lihat membuka dokumentasi pelanggaran", async () => {
    render(<AnalysisPage />);
    const table = await screen.findByRole("table");
    await userEvent.click(within(table).getByRole("button", { name: "Lihat dokumentasi #800" }));
    const dialog = await screen.findByRole("dialog", { name: "Dokumentasi Pelanggaran #800" });
    expect(within(dialog).getByText("Tanpa Sarung Tangan")).toBeInTheDocument();
    expect(within(dialog).getByText("#ID800 - Unsafe")).toBeInTheDocument();
    await userEvent.click(within(dialog).getByRole("button", { name: "Tutup" }));
  });

  it("memperbesar video lalu memperkecilnya", async () => {
    render(<AnalysisPage />);
    await userEvent.click((await screen.findAllByRole("button", { name: "Perbesar video" }))[0]);
    const dialog = await screen.findByRole("dialog", { name: "Video CAM-02 diperbesar" });
    await userEvent.click(within(dialog).getByRole("button", { name: "Perkecil video" }));
    await waitFor(() => expect(screen.queryByRole("dialog", { name: "Video CAM-02 diperbesar" })).not.toBeInTheDocument());
  });

  it("tanpa data pelanggaran: tampil keadaan kosong sesuai Figma", async () => {
    violationStore.set([]);
    render(<AnalysisPage />);
    expect((await screen.findAllByText("Belum Ada Data Pelanggaran")).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Saat ini belum ada rekaman pelanggaran APD/).length).toBeGreaterThan(0);
  });

  it("kamera tidak ditemukan", async () => {
    query = "id=tidak-ada";
    render(<AnalysisPage />);
    expect(await screen.findByText("Kamera Tidak Ditemukan")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Kembali" })).toHaveAttribute("href", "/monitoring");
  });

  it("kamera siaran langsung menonaktifkan maju/mundur", async () => {
    render(<AnalysisPage />);
    expect((await screen.findAllByRole("button", { name: "Maju 10 detik" }))[0]).toBeDisabled();
  });

  it("legenda warna untuk Patuh dan Pelanggaran", async () => {
    render(<AnalysisPage />);
    const legend = await screen.findByRole("list", { name: "Legenda" });
    expect(within(legend).getAllByRole("listitem")).toHaveLength(2);
  });

  it("donut: busur pelanggaran terisi (animasi) sebesar persentasenya", async () => {
    render(<AnalysisPage />);
    const arc = await screen.findByTestId("arc-violation");
    await waitFor(() => {
      const [len, gap] = (arc.getAttribute("stroke-dasharray") ?? "0 1").split(" ").map(Number);
      expect(len / gap).toBeCloseTo(0.8, 1);
    });
  });

  it("tooltip donut muncul saat hover pada busur", async () => {
    render(<AnalysisPage />);
    const donut = await screen.findByRole("img", { name: /persen pelanggaran/ });
    expect(within(donut).queryByRole("tooltip")).not.toBeInTheDocument();
    fireEvent.pointerMove(screen.getByTestId("arc-violation"), { clientX: 10, clientY: 10 });
    expect(await within(donut).findByRole("tooltip")).toHaveTextContent("80 pekerja melanggar · 80%");
    fireEvent.pointerMove(screen.getByTestId("arc-compliant"), { clientX: 10, clientY: 10 });
    expect(within(donut).getByRole("tooltip")).toHaveTextContent("20 pekerja patuh · 20%");
    fireEvent.pointerLeave(donut);
    expect(within(donut).queryByRole("tooltip")).not.toBeInTheDocument();
  });

  it("jenis pelanggaran: 4 kategori dengan persentase dari riwayat CAM-02", async () => {
    render(<AnalysisPage />);
    const section = (await screen.findByRole("heading", { name: "Jenis Pelanggaran" })).closest("section")!;
    const meters = within(section).getAllByRole("meter");
    expect(meters).toHaveLength(4);
    // CAM-02: Helm 4 (#880,#901,#903,#956) + #900 → 5; Sarung 3 (#800,#900,#922) → total 8
    const byName = Object.fromEntries(meters.map((m) => [m.getAttribute("aria-label"), m.getAttribute("aria-valuenow")]));
    expect(byName["Tanpa Helm"]).toBe("63");
    expect(byName["Tanpa Sarung Tangan"]).toBe("38");
    expect(byName["Tanpa Kacamata"]).toBe("0");
    expect(within(section).getByText(/8 pelanggaran tercatat · semua tanggal/)).toBeInTheDocument();
    // tooltip tersedia untuk tiap bar
    expect(within(section).getAllByRole("tooltip")).toHaveLength(4);
  });

  it("jenis pelanggaran mengikuti filter rentang tanggal", async () => {
    render(<AnalysisPage />);
    await userEvent.click(await screen.findByRole("button", { name: /Rentang Tanggal/ }));
    await userEvent.click(screen.getByRole("button", { name: "15 September 2026" }));
    await userEvent.click(screen.getByRole("button", { name: "16 September 2026" }));
    expect(await screen.findByText(/Belum ada pelanggaran tercatat · 15 – 16 Sep 2026/)).toBeInTheDocument();
  });
});
