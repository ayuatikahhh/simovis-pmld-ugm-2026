import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { cameraStore, locationStore, removeCamera } from "@/data/hooks";
import LoginPage from "./page";

vi.mock("next/navigation", () => ({ useRouter: () => ({ replace: vi.fn() }) }));

describe("Halaman Login", () => {
  it("menampilkan form dan petunjuk demo", () => {
    render(<LoginPage />);
    expect(screen.getByRole("heading", { name: "Login" })).toBeInTheDocument();
    expect(screen.getByText(/isi username & password apa saja/)).toBeInTheDocument();
  });

  it("Reset data demo mengembalikan semua data ke kondisi awal", async () => {
    removeCamera("cam-01");
    locationStore.set([]);
    expect(cameraStore.get()).toHaveLength(13);
    render(<LoginPage />);
    await userEvent.click(screen.getByRole("button", { name: "Reset data demo" }));
    expect(cameraStore.get()).toHaveLength(14);
    expect(locationStore.get()).toHaveLength(7);
  });
});
