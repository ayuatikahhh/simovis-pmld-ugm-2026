"use client";

import { Eye } from "lucide-react";
import { useMemo, useState } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { EvidenceModal } from "@/components/violations/EvidenceModal";
import { Button } from "@/components/ui/Button";
import { DataTable } from "@/components/ui/DataTable";
import type { Column } from "@/components/ui/DataTable";
import { DateRangePicker } from "@/components/ui/DateRangePicker";
import type { DateRange } from "@/components/ui/DateRangePicker";
import { EmptyState } from "@/components/ui/EmptyState";
import { SearchInput } from "@/components/ui/SearchInput";
import { Select } from "@/components/ui/Select";
import { cameraStore, locationStore, violationStore } from "@/data/hooks";
import type { Violation } from "@/data/types";
import { formatDate, inRange } from "@/lib/date";
import { sortNewestFirst } from "@/lib/violation";

const ALL = "all";

type Row = Violation & { location: string; camera: string };

export default function PelanggaranPage() {
  const violations = violationStore.use();
  const locations = locationStore.use();
  const cameras = cameraStore.use();

  const [query, setQuery] = useState("");
  const [range, setRange] = useState<DateRange>({ from: null, to: null });
  const [locationId, setLocationId] = useState(ALL);
  const [cameraId, setCameraId] = useState(ALL);
  const [evidence, setEvidence] = useState<Row | null>(null);

  // Nama terkini (bila kamera/lokasi diganti nama), jatuh ke salinan saat kejadian
  const rows: Row[] = useMemo(() => {
    const loc = new Map(locations.map((l) => [l.id, l.name]));
    const cam = new Map(cameras.map((c) => [c.id, c.name]));
    return violations.map((v) => ({
      ...v,
      location: loc.get(v.locationId) ?? v.locationName,
      camera: cam.get(v.cameraId) ?? v.cameraName,
    }));
  }, [violations, locations, cameras]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return sortNewestFirst(
      rows.filter((r) => {
        if (locationId !== ALL && r.locationId !== locationId) return false;
        if (cameraId !== ALL && r.cameraId !== cameraId) return false;
        if (!inRange(r.date, range.from, range.to)) return false;
        if (!q) return true;
        return [r.code, r.location, r.camera, r.note].some((s) => s.toLowerCase().includes(q));
      }),
    );
  }, [rows, query, range, locationId, cameraId]);

  const cameraOptions = useMemo(
    () => [
      { value: ALL, label: "Semua Kamera" },
      ...cameras.filter((c) => c.locationId === locationId).map((c) => ({ value: c.id, label: c.name })),
    ],
    [cameras, locationId],
  );

  const columns: Column<Row>[] = [
    { key: "id", header: "ID", cell: (r) => r.code, width: "w-[110px]", mobile: "title" },
    { key: "location", header: "Lokasi", cell: (r) => r.location },
    { key: "camera", header: "Nama Kamera", cell: (r) => r.camera },
    { key: "time", header: "Waktu", cell: (r) => `${r.time} WIB`, width: "w-[130px]" },
    { key: "date", header: "Tanggal", cell: (r) => formatDate(r.date), width: "w-[130px]" },
    {
      key: "note",
      header: "Catatan Pelanggaran",
      cell: (r) => (
        <span title={r.note} className="block truncate md:max-w-[190px]">
          {r.note}
        </span>
      ),
    },
    {
      key: "doc",
      header: "Dokumentasi",
      align: "center",
      width: "w-[150px]",
      mobile: "actions",
      cell: (r) => (
        <Button
          variant="secondary"
          size="xs"
          icon={<Eye strokeWidth={1.75} aria-hidden />}
          aria-label={`Lihat dokumentasi ${r.code}`}
          onClick={() => setEvidence(r)}
        >
          Lihat
        </Button>
      ),
    },
  ];

  const latest = sortNewestFirst(violations)[0]?.date;

  return (
    <>
      <PageHeader
        title="Daftar Pelanggaran APD"
        description="Daftar log pelanggaran keselamatan kerja yang terdeteksi secara otomatis oleh sistem kamera pemantau"
      />

      <div className="mb-8 grid gap-3 sm:grid-cols-2 lg:flex lg:items-center lg:gap-4">
        <SearchInput
          placeholder="Cari lokasi, kamera, atau jenis pelanggaran..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          containerClassName="sm:col-span-2 lg:flex-1"
        />
        <DateRangePicker className="lg:w-[200px]" value={range} onChange={setRange} defaultMonth={latest} />
        <div className="lg:w-[180px]">
          <Select
            variant="filter"
            aria-label="Filter lokasi"
            value={locationId}
            onChange={(v) => {
              setLocationId(v);
              setCameraId(ALL);
            }}
            options={[{ value: ALL, label: "Semua Lokasi" }, ...locations.map((l) => ({ value: l.id, label: l.name }))]}
          />
        </div>
        <div className="sm:col-span-2 lg:w-[180px]">
          <Select
            variant="filter"
            aria-label="Filter kamera"
            disabled={locationId === ALL}
            value={cameraId}
            onChange={setCameraId}
            options={cameraOptions}
          />
        </div>
      </div>

      <DataTable
        caption="Riwayat pelanggaran"
        columns={columns}
        rows={filtered}
        rowKey={(r) => r.id}
        empty={
          violations.length === 0 ? (
            <EmptyState
              title="Belum Ada Data Pelanggaran"
              description="Saat ini belum ada rekaman pelanggaran APD yang terdeteksi oleh sistem pemantau kamera"
            />
          ) : (
            <EmptyState title="Pelanggaran Tidak Ditemukan" description="Coba ubah kata kunci, rentang tanggal, atau filter." />
          )
        }
      />

      <EvidenceModal
        violation={evidence}
        cameraName={evidence?.camera ?? ""}
        locationName={evidence?.location ?? ""}
        onClose={() => setEvidence(null)}
      />
    </>
  );
}
