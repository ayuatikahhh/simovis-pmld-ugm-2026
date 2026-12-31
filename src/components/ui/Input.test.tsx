import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Input } from "./Input";

describe("Input", () => {
  it("menghubungkan label dengan input", () => {
    render(<Input label="Username" />);
    expect(screen.getByLabelText("Username")).toBeInTheDocument();
  });

  it("menampilkan pesan error dan menandai aria-invalid", () => {
    render(<Input label="Username" error="Wajib diisi" />);
    const input = screen.getByLabelText("Username");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByText("Wajib diisi")).toBeInTheDocument();
    expect(input).toHaveAccessibleDescription("Wajib diisi");
  });

  it("menampilkan/menyembunyikan password", async () => {
    render(<Input label="Password" type="password" />);
    const input = screen.getByLabelText("Password");
    expect(input).toHaveAttribute("type", "password");
    await userEvent.click(screen.getByRole("button", { name: "Tampilkan password" }));
    expect(input).toHaveAttribute("type", "text");
    await userEvent.click(screen.getByRole("button", { name: "Sembunyikan password" }));
    expect(input).toHaveAttribute("type", "password");
  });
});
