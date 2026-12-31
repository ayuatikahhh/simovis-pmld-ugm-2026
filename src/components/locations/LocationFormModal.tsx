"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { addLocation, updateLocation } from "@/data/hooks";
import type { Location } from "@/data/types";

export const LOCATION_MAX = 40;

export function validateLocationName(name: string, existing: Pick<Location, "id" | "name">[], editingId?: string) {
  const value = name.trim();
  if (!value) return "Nama lokasi wajib diisi";
  if (value.length > LOCATION_MAX) return `Nama lokasi maksimal ${LOCATION_MAX} karakter`;
  if (existing.some((l) => l.id !== editingId && l.name.toLowerCase() === value.toLowerCase())) {
    return "Nama lokasi sudah digunakan";
  }
  return undefined;
}

type Props = {
  open: boolean;
  /** null = mode tambah */
  location: Location | null;
  locations: Location[];
  onClose: () => void;
};

function Form({ location, locations, onClose }: Omit<Props, "open">) {
  const toast = useToast();
  const [name, setName] = useState(location?.name ?? "");
  const [error, setError] = useState<string>();
  const editing = location !== null;

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const found = validateLocationName(name, locations, location?.id);
    setError(found);
    if (found) return;
    if (editing) {
      updateLocation(location.id, name);
      toast.show("Lokasi berhasil diperbarui");
    } else {
      addLocation(name);
      toast.show(`${name.trim()} berhasil ditambahkan`);
    }
    onClose();
  };

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-11">
      <Input
        label="Nama Lokasi"
        name="name"
        placeholder="Fakultas Kedokteran"
        autoComplete="off"
        value={name}
        error={error}
        hint={`Maksimal ${LOCATION_MAX} karakter`}
        onChange={(e) => {
          setName(e.target.value);
          if (error) setError(undefined);
        }}
      />
      <div className="flex justify-end gap-4">
        <Button variant="borderless" onClick={onClose}>
          Batal
        </Button>
        <Button type="submit">{editing ? "Simpan" : "Tambah"}</Button>
      </div>
    </form>
  );
}

export function LocationFormModal({ open, location, locations, onClose }: Props) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      width="sm"
      title={location ? "Ubah Lokasi" : "Tambah Lokasi"}
      description={location ? "Ubah Lokasi Kamera saat ini" : "Tambahkan Lokasi Kamera Baru"}
    >
      {/* key: form diset ulang untuk tiap lokasi yang diubah */}
      <Form key={location?.id ?? "new"} location={location} locations={locations} onClose={onClose} />
    </Modal>
  );
}
