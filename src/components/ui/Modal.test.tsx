import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Modal } from "./Modal";

describe("Modal", () => {
  it("tidak merender apa pun saat tertutup", () => {
    render(<Modal open={false} onClose={() => {}} title="Judul">isi</Modal>);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("menampilkan dialog dengan judul & deskripsi yang terhubung (aria)", () => {
    render(
      <Modal open onClose={() => {}} title="Tambah Sumber" description="Pilih sumber video">
        <button>Aksi</button>
      </Modal>,
    );
    const dialog = screen.getByRole("dialog", { name: "Tambah Sumber" });
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(dialog).toHaveAccessibleDescription("Pilih sumber video");
  });

  it("menutup dengan Escape dan klik latar", async () => {
    const onClose = vi.fn();
    const { container } = render(
      <Modal open onClose={onClose} title="Judul">
        <button>Aksi</button>
      </Modal>,
    );
    await userEvent.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalledTimes(1);
    const backdrop = document.body.querySelector('[aria-hidden="true"]') as HTMLElement;
    await userEvent.click(backdrop);
    expect(onClose).toHaveBeenCalledTimes(2);
    expect(container).toBeEmptyDOMElement();
  });

  it("mengunci scroll body selama terbuka dan memulihkannya", () => {
    const { rerender } = render(<Modal open onClose={() => {}} title="J">x</Modal>);
    expect(document.body.style.overflow).toBe("hidden");
    rerender(<Modal open={false} onClose={() => {}} title="J">x</Modal>);
    expect(document.body.style.overflow).toBe("");
  });

  it("melepas dialog dari DOM setelah transisi keluar", async () => {
    vi.useFakeTimers();
    const { rerender } = render(<Modal open onClose={() => {}} title="J">x</Modal>);
    rerender(<Modal open={false} onClose={() => {}} title="J">x</Modal>);
    await act(async () => {
      vi.advanceTimersByTime(300);
    });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    vi.useRealTimers();
  });
});
