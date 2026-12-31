import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Sidebar } from "./Sidebar";

let mockPath = "/lokasi/";
vi.mock("next/navigation", () => ({ usePathname: () => mockPath }));

describe("Sidebar", () => {
  const blockNavigation = (e: Event) => e.preventDefault(); // jsdom tidak mengimplementasikan navigasi

  beforeEach(() => {
    mockPath = "/lokasi/";
    document.addEventListener("click", blockNavigation);
  });

  afterEach(() => {
    document.removeEventListener("click", blockNavigation);
  });

  it("menampilkan empat menu utama", () => {
    render(<Sidebar onLogout={() => {}} />);
    for (const name of ["Monitoring", "Manajemen Lokasi", "Manajemen User", "Riwayat Pelanggaran"]) {
      expect(screen.getByRole("link", { name })).toBeInTheDocument();
    }
  });

  it("menandai menu aktif sesuai rute", () => {
    render(<Sidebar onLogout={() => {}} />);
    expect(screen.getByRole("link", { name: "Manajemen Lokasi" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Monitoring" })).not.toHaveAttribute("aria-current");
  });

  it("menu Monitoring tetap aktif di halaman detail kamera", () => {
    mockPath = "/monitoring/detail/";
    render(<Sidebar onLogout={() => {}} />);
    expect(screen.getByRole("link", { name: "Monitoring" })).toHaveAttribute("aria-current", "page");
  });

  it("memanggil onLogout dan onNavigate", async () => {
    const onLogout = vi.fn();
    const onNavigate = vi.fn();
    render(<Sidebar onLogout={onLogout} onNavigate={onNavigate} />);
    await userEvent.click(screen.getByRole("button", { name: "Log Out" }));
    expect(onLogout).toHaveBeenCalledTimes(1);
    await userEvent.click(screen.getByRole("link", { name: "Manajemen User" }));
    expect(onNavigate).toHaveBeenCalledTimes(1);
  });
});
