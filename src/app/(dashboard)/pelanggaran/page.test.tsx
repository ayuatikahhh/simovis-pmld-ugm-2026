import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { violationStore } from "@/data/hooks";
import PelanggaranPage from "./page";

const table = () => screen.getByRole("table", { name: "Riwayat pelanggaran" });
const bodyRows = () => within(table()).getAllByRole("row").slice(1);
const ids = () => bodyRows().map((r) => within(r).getAllByRole("cell")[0].textContent);

describe("Halaman Riwayat Pelanggaran", () => {
  it("menampilkan seluruh riwayat, terbaru di atas", () => {
    render(<PelanggaranPage />);
    expect(bodyRows()).toHaveLength(24);
    expect(ids()[0]).toBe("#800"); // 17 Sep 2026 14:28:16
    const last = bodyRows().at(-1)!;
    expect(within(last).getAllByRole("cell")[4]).toHaveTextContent("13 Sep 2026");
  });

  it("kolom sesuai Figma", () => {
    render(<PelanggaranPage />);
    const headers = within(table()).getAllByRole("columnheader").map((h) => h.textContent);
    expect(headers).toEqual(["ID", "Lokasi", "Nama Kamera", "Waktu", "Tanggal", "Catatan Pelanggaran", "Dokumentasi"]);
  });

  it("mencari berdasarkan lokasi, kamera, atau jenis pelanggaran", async () => {
    render(<PelanggaranPage />);
    const search = screen.getByRole("searchbox");
    await userEvent.type(search, "kacamata");
    expect(bodyRows()).toHaveLength(2);
    await userEvent.clear(search);
    await userEvent.type(search, "gudang");
    expect(bodyRows().length).toBeGreaterThan(0);
    bodyRows().forEach((r) => expect(within(r).getAllByRole("cell")[1]).toHaveTextContent("Gudang Bahan Baku"));
    await userEvent.clear(search);
    await userEvent.type(search, "xyz-tidak-ada");
    expect(screen.getAllByText("Pelanggaran Tidak Ditemukan").length).toBeGreaterThan(0);
  });

  it("filter lokasi lalu kamera (bertingkat); kamera nonaktif sebelum lokasi dipilih", async () => {
    render(<PelanggaranPage />);
    const cam = screen.getByRole("combobox", { name: "Filter kamera" });
    expect(cam).toBeDisabled();

    await userEvent.click(screen.getByRole("combobox", { name: "Filter lokasi" }));
    await userEvent.click(screen.getByRole("option", { name: "Fakultas Kedokteran" }));
    // CAM-02 (7) + CAM-08 (1)
    expect(bodyRows()).toHaveLength(8);
    expect(cam).toBeEnabled();

    await userEvent.click(cam);
    expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual(["Semua Kamera", "CAM-02", "CAM-08"]);
    await userEvent.click(screen.getByRole("option", { name: "CAM-08" }));
    expect(bodyRows()).toHaveLength(1);

    // mengganti lokasi mengatur ulang kamera
    await userEvent.click(screen.getByRole("combobox", { name: "Filter lokasi" }));
    await userEvent.click(screen.getByRole("option", { name: "Semua Lokasi" }));
    expect(bodyRows()).toHaveLength(24);
    expect(screen.getByRole("combobox", { name: "Filter kamera" })).toBeDisabled();
  });

  it("filter rentang tanggal", async () => {
    render(<PelanggaranPage />);
    await userEvent.click(screen.getByRole("button", { name: /Rentang Tanggal/ }));
    await userEvent.click(screen.getByRole("button", { name: "15 September 2026" }));
    await userEvent.click(screen.getByRole("button", { name: "16 September 2026" }));
    // 16 Sep: 5 baris, 15 Sep: 3 baris
    expect(bodyRows()).toHaveLength(8);
    bodyRows().forEach((r) => expect(within(r).getAllByRole("cell")[4].textContent).toMatch(/1[56] Sep 2026/));
  });

  it("Lihat membuka dokumentasi dengan kamera & lokasi yang benar", async () => {
    render(<PelanggaranPage />);
    await userEvent.click(within(table()).getByRole("button", { name: "Lihat dokumentasi #810" }));
    const dialog = await screen.findByRole("dialog", { name: "Dokumentasi Pelanggaran #810" });
    expect(within(dialog).getByText("CAM-05 · Ruang Konstruksi")).toBeInTheDocument();
    expect(within(dialog).getByText("Tanpa Helm")).toBeInTheDocument();
    await userEvent.click(within(dialog).getByRole("button", { name: "Tutup" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("tanpa data: keadaan kosong sesuai Figma", () => {
    violationStore.set([]);
    render(<PelanggaranPage />);
    expect(screen.getAllByText("Belum Ada Data Pelanggaran").length).toBeGreaterThan(0);
    expect(screen.getByRole("columnheader", { name: "Dokumentasi" })).toBeInTheDocument();
  });
});
