import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { validateUser } from "@/components/users/UserFormModal";
import { userStore } from "@/data/hooks";
import UserPage from "./page";

const table = () => screen.getByRole("table", { name: "Daftar pengguna" });
const bodyRows = () => within(table()).getAllByRole("row").slice(1);
const ok = { name: "Budi", username: "budi_1", role: "Admin", password: "rahasia123", confirm: "rahasia123" };

describe("validateUser", () => {
  const existing = [{ id: "1", username: "dzakiya" }];
  it("lolos untuk data benar", () => expect(validateUser(ok, existing)).toEqual({}));
  it("memeriksa nama, username, peran", () => {
    const e = validateUser({ ...ok, name: " ", username: "a", role: "" }, existing);
    expect(e.name).toMatch(/wajib/);
    expect(e.username).toMatch(/3–30/);
    expect(e.role).toMatch(/Pilih/);
    expect(validateUser({ ...ok, username: "bu di" }, existing).username).toMatch(/Hanya huruf/);
    expect(validateUser({ ...ok, username: "DZAKIYA" }, existing).username).toMatch(/sudah digunakan/);
    expect(validateUser({ ...ok, username: "DZAKIYA" }, existing, "1").username).toBeUndefined();
  });
  it("password: wajib saat tambah, min 8, harus cocok", () => {
    expect(validateUser({ ...ok, password: "", confirm: "" }, existing).password).toMatch(/wajib/);
    expect(validateUser({ ...ok, password: "pendek", confirm: "pendek" }, existing).password).toMatch(/minimal 8/);
    expect(validateUser({ ...ok, confirm: "beda" }, existing).confirm).toMatch(/tidak sama/);
  });
  it("saat mengubah, password boleh kosong tetapi bila diisi harus valid", () => {
    expect(validateUser({ ...ok, password: "", confirm: "" }, existing, "1")).toEqual({});
    expect(validateUser({ ...ok, password: "baru12345", confirm: "" }, existing, "1").confirm).toMatch(/wajib/);
  });
});

describe("Halaman Manajemen Pengguna", () => {
  it("menampilkan 3 pengguna sesuai Figma", () => {
    render(<UserPage />);
    const rows = bodyRows();
    expect(rows).toHaveLength(3);
    expect(within(rows[0]).getAllByRole("cell").map((c) => c.textContent?.trim())).toEqual([
      "Dzakiya Hakima Adila",
      "dzakiyahakimaadila",
      "Super Admin",
      "UbahHapus",
    ]);
  });

  it("mencari berdasarkan nama, username, atau peran", async () => {
    render(<UserPage />);
    const search = screen.getByRole("searchbox");
    await userEvent.type(search, "nafla");
    expect(bodyRows()).toHaveLength(1);
    await userEvent.clear(search);
    await userEvent.type(search, "super");
    expect(bodyRows()).toHaveLength(1);
    await userEvent.clear(search);
    await userEvent.type(search, "admin");
    expect(bodyRows()).toHaveLength(3);
  });

  it("menambah pengguna: semua validasi lalu muncul di tabel", async () => {
    render(<UserPage />);
    await userEvent.click(screen.getByRole("button", { name: "Tambah Pengguna" }));
    const dialog = await screen.findByRole("dialog", { name: "Tambah Pengguna" });
    expect(within(dialog).getByText("Tambahkan akun pengguna baru Simovis")).toBeInTheDocument();

    await userEvent.click(within(dialog).getByRole("button", { name: "Tambah" }));
    expect(within(dialog).getByText("Nama lengkap wajib diisi")).toBeInTheDocument();
    expect(within(dialog).getByText("Username wajib diisi")).toBeInTheDocument();
    expect(within(dialog).getByText("Pilih peran pengguna")).toBeInTheDocument();
    expect(within(dialog).getByText("Password wajib diisi")).toBeInTheDocument();

    await userEvent.type(within(dialog).getByLabelText("Nama Lengkap"), "Budi Santoso");
    await userEvent.type(within(dialog).getByLabelText("Username"), "budisantoso");
    await userEvent.click(within(dialog).getByRole("combobox", { name: "Peran" }));
    await userEvent.click(screen.getByRole("option", { name: "Admin" }));
    await userEvent.type(within(dialog).getByLabelText("Password", { exact: true }), "rahasia123");
    await userEvent.type(within(dialog).getByLabelText("Konfirmasi Password", { exact: true }), "rahasia123");
    await userEvent.click(within(dialog).getByRole("button", { name: "Tambah" }));

    expect(userStore.get()).toHaveLength(4);
    expect(userStore.get()[3]).toMatchObject({ name: "Budi Santoso", username: "budisantoso", role: "Admin" });
    expect(JSON.stringify(userStore.get())).not.toContain("rahasia123"); // password tidak disimpan
    expect(within(table()).getByText("Budi Santoso")).toBeInTheDocument();
  });

  it("mengubah pengguna: terisi awal, password boleh kosong", async () => {
    render(<UserPage />);
    await userEvent.click(within(table()).getByRole("button", { name: "Ubah Salwa Diyah Nafla" }));
    const dialog = await screen.findByRole("dialog", { name: "Ubah Pengguna" });
    expect(within(dialog).getByLabelText("Nama Lengkap")).toHaveValue("Salwa Diyah Nafla");
    expect(within(dialog).getByLabelText("Username")).toHaveValue("naflaaa2");
    expect(within(dialog).getByRole("combobox", { name: "Peran" })).toHaveTextContent("Admin");
    const name = within(dialog).getByLabelText("Nama Lengkap");
    await userEvent.clear(name);
    await userEvent.type(name, "Salwa D. Nafla");
    await userEvent.click(within(dialog).getByRole("button", { name: "Simpan Perubahan" }));
    expect(userStore.get()[1].name).toBe("Salwa D. Nafla");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("menghapus pengguna: konfirmasi sesuai Figma", async () => {
    render(<UserPage />);
    await userEvent.click(within(table()).getByRole("button", { name: "Hapus Khairani Nuraddawiyah" }));
    const dialog = await screen.findByRole("dialog", { name: "Hapus Pengguna khainnerjoy" });
    expect(within(dialog).getByText("Akun khainnerjoy tidak akan dapat lagi mengakses dashboard Simovis")).toBeInTheDocument();
    await userEvent.click(within(dialog).getByRole("button", { name: "Hapus" }));
    expect(userStore.get()).toHaveLength(2);
    expect(bodyRows()).toHaveLength(2);
  });

  it("tidak bisa menghapus Super Admin terakhir", async () => {
    render(<UserPage />);
    await userEvent.click(within(table()).getByRole("button", { name: "Hapus Dzakiya Hakima Adila" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(userStore.get()).toHaveLength(3);
  });

  it("tanpa pengguna: keadaan kosong sesuai Figma", () => {
    userStore.set([]);
    render(<UserPage />);
    expect(screen.getAllByText("Belum Ada Pengguna Lain").length).toBeGreaterThan(0);
    expect(screen.getByRole("columnheader", { name: "Nama Pengguna" })).toBeInTheDocument();
  });
});
