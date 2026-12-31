import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { Select } from "./Select";

const options = [
  { value: "a", label: "Fakultas Kedokteran" },
  { value: "b", label: "Ruang Ujian OSCE" },
  { value: "c", label: "Gudang Bahan Baku" },
];

function Harness({ onChange }: { onChange?: (v: string) => void }) {
  const [v, setV] = useState("");
  return (
    <Select
      label="Lokasi"
      placeholder="Pilih area kerja..."
      options={options}
      value={v}
      onChange={(x) => {
        setV(x);
        onChange?.(x);
      }}
    />
  );
}

describe("Select", () => {
  it("menampilkan placeholder lalu membuka daftar", async () => {
    render(<Harness />);
    expect(screen.getByRole("combobox", { name: "Lokasi" })).toHaveTextContent("Pilih area kerja...");
    await userEvent.click(screen.getByRole("combobox"));
    expect(screen.getAllByRole("option")).toHaveLength(3);
  });

  it("memilih opsi dengan klik dan menutup daftar", async () => {
    const onChange = vi.fn();
    render(<Harness onChange={onChange} />);
    await userEvent.click(screen.getByRole("combobox"));
    await userEvent.click(screen.getByRole("option", { name: "Ruang Ujian OSCE" }));
    expect(onChange).toHaveBeenCalledWith("b");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    expect(screen.getByRole("combobox")).toHaveTextContent("Ruang Ujian OSCE");
  });

  it("bisa dioperasikan dengan keyboard", async () => {
    const onChange = vi.fn();
    render(<Harness onChange={onChange} />);
    screen.getByRole("combobox").focus();
    await userEvent.keyboard("{ArrowDown}{ArrowDown}{Enter}");
    expect(onChange).toHaveBeenCalledWith("b");
  });

  it("Escape menutup daftar tanpa memilih", async () => {
    const onChange = vi.fn();
    render(<Harness onChange={onChange} />);
    await userEvent.click(screen.getByRole("combobox"));
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    expect(onChange).not.toHaveBeenCalled();
  });
});

describe("Select di dalam Modal", () => {
  it("Escape menutup daftar saja, bukan modal induk", async () => {
    const { Modal } = await import("./Modal");
    const onClose = vi.fn();
    render(
      <Modal open onClose={onClose} title="Uji">
        <Harness />
      </Modal>,
    );
    await userEvent.click(screen.getByRole("combobox"));
    expect(screen.getByRole("listbox")).toBeInTheDocument();
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("daftar dirender di body (tidak terpotong overflow modal)", async () => {
    const { Modal } = await import("./Modal");
    render(
      <Modal open onClose={() => {}} title="Uji">
        <Harness />
      </Modal>,
    );
    await userEvent.click(screen.getByRole("combobox"));
    const list = screen.getByRole("listbox");
    expect(list.parentElement).toBe(document.body);
    expect(screen.getByRole("dialog")).not.toContainElement(list);
  });
});
