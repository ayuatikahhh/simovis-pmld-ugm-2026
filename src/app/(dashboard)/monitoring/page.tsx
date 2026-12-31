"use client";

import { Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { AddCameraModal } from "@/components/monitoring/AddCameraModal";
import { CameraCard } from "@/components/monitoring/CameraCard";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { SearchInput } from "@/components/ui/SearchInput";
import { Select } from "@/components/ui/Select";
import { useToast } from "@/components/ui/Toast";
import { cameraStore, locationStore, removeCamera } from "@/data/hooks";
import type { Camera } from "@/data/types";

const ALL = "all";

export default function MonitoringPage() {
  const cameras = cameraStore.use();
  const locations = locationStore.use();
  const toast = useToast();

  const [query, setQuery] = useState("");
  const [locationId, setLocationId] = useState(ALL);
  const [adding, setAdding] = useState(false);
  const [toDelete, setToDelete] = useState<Camera | null>(null);

  const locationName = useMemo(() => new Map(locations.map((l) => [l.id, l.name])), [locations]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return cameras.filter((c) => {
      if (locationId !== ALL && c.locationId !== locationId) return false;
      if (!q) return true;
      return c.name.toLowerCase().includes(q) || (locationName.get(c.locationId) ?? "").toLowerCase().includes(q);
    });
  }, [cameras, locationId, query, locationName]);

  const confirmDelete = () => {
    if (!toDelete) return;
    removeCamera(toDelete.id);
    toast.show(`${toDelete.name} berhasil dihapus`);
    setToDelete(null);
  };

  return (
    <>
      <PageHeader
        title="Monitoring Kepatuhan APD"
        description="Verifikasi keselamatan dan kelengkapan proteksi kerja secara objektif di seluruh titik operasional."
      />

      <div className="mb-8 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:gap-5">
          <SearchInput
            placeholder="Cari berdasarkan lokasi atau kamera..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            containerClassName="sm:max-w-[616px] sm:flex-1"
          />
          <div className="sm:w-[316px] sm:shrink-0">
            <Select
              variant="filter"
              aria-label="Filter lokasi"
              value={locationId}
              onChange={setLocationId}
              options={[{ value: ALL, label: "Semua Lokasi" }, ...locations.map((l) => ({ value: l.id, label: l.name }))]}
            />
          </div>
        </div>
        <Button icon={<Plus strokeWidth={1.75} aria-hidden />} onClick={() => setAdding(true)} className="max-lg:w-full">
          Tambah Kamera
        </Button>
      </div>

      {visible.length > 0 ? (
        <section aria-label="Daftar kamera" className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((camera, i) => (
            <CameraCard
              key={camera.id}
              camera={camera}
              index={i}
              locationName={locationName.get(camera.locationId) ?? "—"}
              onDelete={setToDelete}
            />
          ))}
        </section>
      ) : (
        <div className="rounded-md bg-surface">
          {cameras.length === 0 ? (
            <EmptyState
              title="Belum Ada Kamera Terdaftar"
              description="Tambahkan kamera CCTV atau unggah video untuk mulai memantau kepatuhan APD."
            />
          ) : (
            <EmptyState title="Kamera Tidak Ditemukan" description="Coba kata kunci atau filter lokasi yang lain." />
          )}
        </div>
      )}

      <AddCameraModal open={adding} onClose={() => setAdding(false)} />
      <ConfirmDialog
        open={toDelete !== null}
        title={`Hapus Kamera ${toDelete?.name ?? ""}`}
        description={`${toDelete?.name ?? "Kamera ini"} di ${toDelete ? (locationName.get(toDelete.locationId) ?? "lokasi ini") : "lokasi ini"} tidak akan lagi dipantau.`}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </>
  );
}
