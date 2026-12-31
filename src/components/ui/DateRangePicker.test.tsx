import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { DateRangePicker } from "./DateRangePicker";
import type { DateRange } from "./DateRangePicker";

function Harness({ onChange }: { onChange?: (r: DateRange) => void }) {
  const [v, setV] = useState<DateRange>({ from: null, to: null });
  return (
    <DateRangePicker
      defaultMonth="2026-09-01"
      value={v}
      onChange={(r) => {
        setV(r);
        onChange?.(r);
      }}
    />
  );
}

describe("DateRangePicker", () => {
  it("menampilkan placeholder dan membuka kalender di bulan awal", async () => {
    render(<Harness />);
    const trigger = screen.getByRole("button", { name: /Rentang Tanggal/ });
    await userEvent.click(trigger);
    expect(screen.getByText("September 2026")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "17 September 2026" })).toBeInTheDocument();
  });

  it("memilih rentang: klik awal lalu akhir, menutup kalender", async () => {
    const onChange = vi.fn();
    render(<Harness onChange={onChange} />);
    await userEvent.click(screen.getByRole("button", { name: /Rentang Tanggal/ }));
    await userEvent.click(screen.getByRole("button", { name: "15 September 2026" }));
    expect(onChange).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: "17 September 2026" }));
    expect(onChange).toHaveBeenCalledWith({ from: "2026-09-15", to: "2026-09-17" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /15 – 17 Sep 2026/ })).toBeInTheDocument();
  });

  it("urutan terbalik dirapikan (akhir sebelum awal)", async () => {
    const onChange = vi.fn();
    render(<Harness onChange={onChange} />);
    await userEvent.click(screen.getByRole("button", { name: /Rentang Tanggal/ }));
    await userEvent.click(screen.getByRole("button", { name: "20 September 2026" }));
    await userEvent.click(screen.getByRole("button", { name: "10 September 2026" }));
    expect(onChange).toHaveBeenCalledWith({ from: "2026-09-10", to: "2026-09-20" });
  });

  it("klik tanggal yang sama dua kali = satu hari", async () => {
    const onChange = vi.fn();
    render(<Harness onChange={onChange} />);
    await userEvent.click(screen.getByRole("button", { name: /Rentang Tanggal/ }));
    await userEvent.click(screen.getByRole("button", { name: "17 September 2026" }));
    await userEvent.click(screen.getByRole("button", { name: "17 September 2026" }));
    expect(onChange).toHaveBeenCalledWith({ from: "2026-09-17", to: "2026-09-17" });
  });

  it("navigasi bulan dan atur ulang", async () => {
    const onChange = vi.fn();
    render(<Harness onChange={onChange} />);
    await userEvent.click(screen.getByRole("button", { name: /Rentang Tanggal/ }));
    await userEvent.click(screen.getByRole("button", { name: "Bulan berikutnya" }));
    expect(screen.getByText("Oktober 2026")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Bulan sebelumnya" }));
    await userEvent.click(screen.getByRole("button", { name: "Bulan sebelumnya" }));
    expect(screen.getByText("Agustus 2026")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "1 Agustus 2026" }));
    await userEvent.click(screen.getByRole("button", { name: "Atur ulang" }));
    expect(onChange).toHaveBeenCalledWith({ from: null, to: null });
  });

  it("Escape menutup kalender", async () => {
    render(<Harness />);
    await userEvent.click(screen.getByRole("button", { name: /Rentang Tanggal/ }));
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
