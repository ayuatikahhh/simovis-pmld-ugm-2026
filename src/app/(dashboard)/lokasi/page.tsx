"use client";

import { Pencil, Plus, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { LocationFormModal } from "@/components/locations/LocationFormModal";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { DataTable } from "@/components/ui/DataTable";
import type { Column } from "@/components/ui/DataTable";
import { EmptyState } from "@/components/ui/EmptyState";
import { SearchInput } from "@/components/ui/SearchInput";
import { useToast } from "@/components/ui/Toast";
import { cameraStore, locationStore, removeLocation } from "@/data/hooks";
import type { Location } from "@/data/types";

export default function LokasiPage() {
  const locations = locationStore.use();
  const cameras = cameraStore.use();
  const toast = useToast();

  const [query, setQuery] = useState("");
  const [form, setForm] = useState<{ open: boolean; location: Location | null }>({ open: false, location: null });
  const [toDelete, setToDelete] = useState<Location | null>(null);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return locations
      .map((l) => ({ ...l, cameraNames: cameras.filter((c) => c.locationId === l.id).map((c) => c.name) }))
      .filter((l) => !q || l.name.toLowerCase().includes(q) || l.cameraNames.some((n) => n.toLowerCase().includes(q)));
  }, [locations, cameras, query]);

  type Row = (typeof rows)[number];

  const columns: Column<Row>[] = [
    { key: "name", header: "Nama Lokasi", cell: (l) => l.name, mobile: "title" },
    { key: "count", header: "Jumlah Kamera", cell: (l) => l.cameraNames.length, align: "center", width: "w-[200px]" },
    {
      key: "actions",
      header: "Aksi",
      align: "center",
      width: "w-[212px]",
      mobile: "actions",
      cell: (l) => (
        <span className="inline-flex items-center gap-2">
          <Button
            variant="secondary"
            size="xs"
            icon={<Pencil strokeWidth={1.75} aria-hidden />}
            aria-label={`Ubah ${l.name}`}
            onClick={() => setForm({ open: true, location: l })}
          >
            Ubah
          </Button>
          <Button
            variant="destructive"
            size="xs"
            icon={<Trash2 strokeWidth={1.75} aria-hidden />}
            aria-label={`Hapus ${l.name}`}
            onClick={() => setToDelete(l)}
          >
            Hapus
          </Button>
        </span>
      ),
    },
  ];

  const confirmDelete = () => {
    if (!toDelete) return;
    removeLocation(toDelete.id);
    toast.show(`${toDelete.name} berhasil dihapus`);
    setToDelete(null);
  };

  return (
    <>
      <PageHeader
        title="Manajemen Lokasi"
        description="Tambah dan perbarui daftar area kerja di seluruh titik operasional untuk penempatan kamera pengawas."
      />

      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <SearchInput
          placeholder="Cari berdasarkan lokasi atau kamera..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          containerClassName="sm:max-w-[616px]"
        />
        <Button icon={<Plus strokeWidth={1.75} aria-hidden />} onClick={() => setForm({ open: true, location: null })}>
          Tambah Lokasi
        </Button>
      </div>

      <DataTable
        caption="Daftar lokasi"
        columns={columns}
        rows={rows}
        rowKey={(l) => l.id}
        empty={
          locations.length === 0 ? (
            <EmptyState
              title="Belum Ada Lokasi Terdaftar"
              description="Tambahkan area kerja pertama Anda untuk mulai menghubungkan kamera CCTV dan memantau APD"
            />
          ) : (
            <EmptyState title="Lokasi Tidak Ditemukan" description="Coba kata kunci lokasi atau nama kamera yang lain." />
          )
        }
      />

      <LocationFormModal
        open={form.open}
        location={form.location}
        locations={locations}
        onClose={() => setForm((f) => ({ ...f, open: false }))}
      />
      <ConfirmDialog
        open={toDelete !== null}
        title={`Hapus ${toDelete?.name ?? ""}`}
        description="Semua kamera yang terhubung ke lokasi ini akan diputus. Tindakan ini tidak dapat dibatalkan."
        confirmLabel="Hapus Lokasi"
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </>
  );
}
