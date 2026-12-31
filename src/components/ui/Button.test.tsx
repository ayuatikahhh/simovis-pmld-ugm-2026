import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Button } from "./Button";

describe("Button", () => {
  it("memanggil onClick saat diklik", async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Simpan</Button>);
    await userEvent.click(screen.getByRole("button", { name: "Simpan" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("tidak bisa diklik saat disabled", async () => {
    const onClick = vi.fn();
    render(<Button disabled onClick={onClick}>Simpan</Button>);
    await userEvent.click(screen.getByRole("button", { name: "Simpan" }));
    expect(onClick).not.toHaveBeenCalled();
  });

  it("bertipe button secara default (tidak men-submit form)", () => {
    render(<Button>Ok</Button>);
    expect(screen.getByRole("button", { name: "Ok" })).toHaveAttribute("type", "button");
  });

  it("dirender sebagai link bila punya href", () => {
    render(<Button href="/lokasi">Ke Lokasi</Button>);
    expect(screen.getByRole("link", { name: "Ke Lokasi" })).toHaveAttribute("href", "/lokasi");
  });

  it.each([
    ["xs", "h-7"],
    ["sm", "h-8"],
    ["md", "h-11"],
    ["lg", "h-[52px]"],
    ["xl", "h-16"],
  ] as const)("ukuran %s memakai tinggi %s sesuai design system", (size, cls) => {
    render(<Button size={size}>A</Button>);
    expect(screen.getByRole("button")).toHaveClass(cls);
  });

  it("mendukung kelima hierarki design system", () => {
    for (const v of ["primary", "secondary", "destructive", "outline", "borderless"] as const) {
      const { unmount } = render(<Button variant={v}>{v}</Button>);
      expect(screen.getByRole("button", { name: v })).toBeInTheDocument();
      unmount();
    }
  });

  it("outline memakai border 1.33px warna primary", () => {
    render(<Button variant="outline">Outline</Button>);
    expect(screen.getByRole("button")).toHaveClass("border-[1.33px]", "border-primary");
  });
});
