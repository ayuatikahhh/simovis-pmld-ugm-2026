import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AUTH_KEY, getSession } from "@/lib/auth";
import { LoginForm } from "./LoginForm";

const replace = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace }) }));

describe("LoginForm", () => {
  beforeEach(() => replace.mockClear());

  it("menampilkan error bila kolom kosong dan tidak masuk", async () => {
    render(<LoginForm />);
    await userEvent.click(screen.getByRole("button", { name: "Login" }));
    expect(screen.getByText("Username wajib diisi")).toBeInTheDocument();
    expect(screen.getByText("Password wajib diisi")).toBeInTheDocument();
    expect(replace).not.toHaveBeenCalled();
    expect(getSession()).toBeNull();
  });

  it("menerima username & password apa saja lalu menuju Monitoring", async () => {
    render(<LoginForm />);
    await userEvent.type(screen.getByLabelText("Username"), "12345");
    await userEvent.type(screen.getByLabelText("Password"), "apa-saja");
    await userEvent.click(screen.getByRole("button", { name: "Login" }));
    expect(replace).toHaveBeenCalledWith("/monitoring/");
    expect(window.localStorage.getItem(AUTH_KEY)).toContain("12345");
  });

  it("bisa disubmit dengan tombol Enter", async () => {
    render(<LoginForm />);
    await userEvent.type(screen.getByLabelText("Username"), "admin");
    await userEvent.type(screen.getByLabelText("Password"), "x{Enter}");
    expect(replace).toHaveBeenCalledWith("/monitoring/");
  });

  it("error hilang saat pengguna mulai mengetik", async () => {
    render(<LoginForm />);
    await userEvent.click(screen.getByRole("button", { name: "Login" }));
    await userEvent.type(screen.getByLabelText("Username"), "a");
    expect(screen.queryByText("Username wajib diisi")).not.toBeInTheDocument();
    expect(screen.getByText("Password wajib diisi")).toBeInTheDocument();
  });

  it("ikon password mengikuti prototype: mata saat kosong, mata-dicoret saat terisi, mata saat dibuka", async () => {
    render(<LoginForm />);
    const pass = screen.getByLabelText("Password");
    const toggle = () => screen.getByRole("button", { name: /password/i });
    expect(toggle().querySelector("svg")).toHaveClass("lucide-eye");
    await userEvent.type(pass, "rahasia");
    expect(toggle().querySelector("svg")).toHaveClass("lucide-eye-off");
    await userEvent.click(toggle());
    expect(pass).toHaveAttribute("type", "text");
    expect(toggle().querySelector("svg")).toHaveClass("lucide-eye");
  });
});
