import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { validateLocationName } from "@/components/locations/LocationFormModal";
import { cameraStore, locationStore } from "@/data/hooks";
import LokasiPage from "./page";

const table = () => screen.getByRole("table", { name: "Daftar lokasi" });
const bodyRows = () => within(table()).getAllByRole("row").slice(1);

describe("validateLocationName", () => {
  const existing = [{ id: "a", name: "Gudang" }];
  it("wajib, maksimal 40 karakter, tidak boleh kembar", () => {
    expect(validateLocationName(" ", existing)).toMatch(/wajib/);
    expect(validateLocationName("x".repeat(41), existing)).toMatch(/maksimal 40/);
    expect(validateLocationName("gudang", existing)).toMatch(/sudah digunakan/);
    expect(validateLocationName("Gudang", existing, "a")).toBeUndefined(); // mengubah dirinya sendiri
    expect(validateLocationName("Lab Baru", existing)).toBeUndefined();
  });
});

describe("Halaman Manajemen Lokasi", () => {
  it("menampilkan 7 lokasi dengan jumlah kamera 2 (sesuai Figma)", () => {
    render(<LokasiPage />);
    const rows = bodyRows();
    expect(rows).toHaveLength(7);
    expect(within(rows[0]).getByText("Fakultas Kedokteran")).toBeInTheDocument();
    rows.forEach((r) => expect(within(r).getAllByRole("cell")[1]).toHaveTextContent("2"));
  });

  it("mencari lokasi berdasarkan nama lokasi atau nama kamera", async () => {
    render(<LokasiPage />);
    await userEvent.type(screen.getByRole("searchbox"), "osce");
    expect(bodyRows()).toHaveLength(1);
    await userEvent.clear(screen.getByRole("searchbox"));
    await userEvent.type(screen.getByRole("searchbox"), "cam-05");
    expect(bodyRows()).toHaveLength(1);
    expect(within(bodyRows()[0]).getByText("Ruang Konstruksi")).toBeInTheDocument();
  });

  it("menambah lokasi: validasi lalu muncul di tabel dengan 0 kamera", async () => {
    render(<LokasiPage />);
    await userEvent.click(screen.getByRole("button", { name: "Tambah Lokasi" }));
    const dialog = await screen.findByRole("dialog", { name: "Tambah Lokasi" });
    expect(within(dialog).getByText("Tambahkan Lokasi Kamera Baru")).toBeInTheDocument();
    expect(within(dialog).getByText("Maksimal 40 karakter")).toBeInTheDocument();

    await userEvent.click(within(dialog).getByRole("button", { name: "Tambah" }));
    expect(within(dialog).getByText("Nama lokasi wajib diisi")).toBeInTheDocument();

    await userEvent.type(within(dialog).getByLabelText("Nama Lokasi"), "Ruang Server");
    await userEvent.click(within(dialog).getByRole("button", { name: "Tambah" }));
    expect(locationStore.get()).toHaveLength(8);
    const row = bodyRows().find((r) => within(r).queryByText("Ruang Server"));
    expect(row).toBeDefined();
    expect(within(row!).getAllByRole("cell")[1]).toHaveTextContent("0");
  });

  it("mengubah lokasi: nilai awal terisi, Simpan memperbarui nama", async () => {
    render(<LokasiPage />);
    await userEvent.click(within(table()).getByRole("button", { name: "Ubah Fakultas Kedokteran" }));
    const dialog = await screen.findByRole("dialog", { name: "Ubah Lokasi" });
    const input = within(dialog).getByLabelText("Nama Lokasi");
    expect(input).toHaveValue("Fakultas Kedokteran");
    await userEvent.clear(input);
    await userEvent.type(input, "Fakultas Kedokteran Gigi");
    await userEvent.click(within(dialog).getByRole("button", { name: "Simpan" }));
    expect(locationStore.get()[0].name).toBe("Fakultas Kedokteran Gigi");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(within(table()).getByText("Fakultas Kedokteran Gigi")).toBeInTheDocument();
  });

  it("menolak nama kembar saat mengubah", async () => {
    render(<LokasiPage />);
    await userEvent.click(within(table()).getByRole("button", { name: "Ubah Fakultas Kedokteran" }));
    const dialog = await screen.findByRole("dialog", { name: "Ubah Lokasi" });
    const input = within(dialog).getByLabelText("Nama Lokasi");
    await userEvent.clear(input);
    await userEvent.type(input, "ruang ujian osce");
    await userEvent.click(within(dialog).getByRole("button", { name: "Simpan" }));
    expect(within(dialog).getByText("Nama lokasi sudah digunakan")).toBeInTheDocument();
    expect(locationStore.get()[0].name).toBe("Fakultas Kedokteran");
  });

  it("menghapus lokasi: konfirmasi sesuai Figma, kamera di lokasi itu ikut terhapus", async () => {
    render(<LokasiPage />);
    await userEvent.click(within(table()).getByRole("button", { name: "Hapus Fakultas Kedokteran" }));
    const dialog = await screen.findByRole("dialog", { name: "Hapus Fakultas Kedokteran" });
    expect(within(dialog).getByText(/Semua kamera yang terhubung ke lokasi ini akan diputus/)).toBeInTheDocument();
    await userEvent.click(within(dialog).getByRole("button", { name: "Hapus Lokasi" }));
    expect(locationStore.get()).toHaveLength(6);
    expect(cameraStore.get()).toHaveLength(12);
    expect(bodyRows()).toHaveLength(6);
  });

  it("tanpa lokasi: tampil keadaan kosong dengan header tetap ada", () => {
    locationStore.set([]);
    render(<LokasiPage />);
    expect(screen.getAllByText("Belum Ada Lokasi Terdaftar").length).toBeGreaterThan(0);
    expect(screen.getByRole("columnheader", { name: "Nama Lokasi" })).toBeInTheDocument();
  });
});
