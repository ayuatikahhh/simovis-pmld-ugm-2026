"use client";

import { Button } from "./Button";
import { Modal } from "./Modal";

type ConfirmDialogProps = {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
};

/** Dialog konfirmasi hapus (Figma › "Hapus Pengguna …"). */
export function ConfirmDialog({ open, title, description, confirmLabel = "Hapus", onConfirm, onCancel }: ConfirmDialogProps) {
  return (
    <Modal open={open} onClose={onCancel} title={title} description={description} compact>
      <div className="flex justify-end gap-4">
        <Button variant="borderless" onClick={onCancel}>
          Batal
        </Button>
        <Button variant="destructive" onClick={onConfirm}>
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}
