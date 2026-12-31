"use client";

import { ArrowLeft, Eye } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState } from "react";
import { AnalysisSummary } from "@/components/monitoring/AnalysisSummary";
import { ViolationBreakdown } from "@/components/monitoring/ViolationBreakdown";
import { VideoPlayer } from "@/components/monitoring/VideoPlayer";
import { EvidenceModal } from "@/components/violations/EvidenceModal";
import { Button } from "@/components/ui/Button";
import { DataTable } from "@/components/ui/DataTable";
import type { Column } from "@/components/ui/DataTable";
import { DateRangePicker } from "@/components/ui/DateRangePicker";
import type { DateRange } from "@/components/ui/DateRangePicker";
import { EmptyState } from "@/components/ui/EmptyState";
import { Modal } from "@/components/ui/Modal";
import { cameraStore, cameraSummary, locationStore, violationStore } from "@/data/hooks";
import type { Violation } from "@/data/types";
import { useNow } from "@/lib/clock";
import { formatDate, formatRange, formatToday, inRange } from "@/lib/date";
import { breakdownByType, sortNewestFirst } from "@/lib/violation";

function Analysis() {
  const id = useSearchParams().get("id");
  const cameras = cameraStore.use();
  const locations = locationStore.use();
  const violations = violationStore.use();
  const now = useNow(60_000);

  const [range, setRange] = useState<DateRange>({ from: null, to: null });
  const [expanded, setExpanded] = useState(false);
  const [evidence, setEvidence] = useState<Violation | null>(null);

  const camera = cameras.find((c) => c.id === id);
  const locationName = locations.find((l) => l.id === camera?.locationId)?.name ?? "—";

  const rows = useMemo(
    () =>
      sortNewestFirst(
        violations.filter((v) => v.cameraId === id && inRange(v.date, range.from, range.to)),
      ),
    [violations, id, range],
  );

  if (!camera) {
    return (
      <div className="flex flex-col items-start gap-6">
        <Button href="/monitoring/" variant="secondary" icon={<ArrowLeft strokeWidth={1.75} aria-hidden />}>
          Kembali
        </Button>
        <div className="w-full rounded-md bg-surface">
          <EmptyState
            title="Kamera Tidak Ditemukan"
            description="Kamera ini mungkin sudah dihapus. Kembali ke Monitoring untuk memilih kamera lain."
          />
        </div>
      </div>
    );
  }

  const summary = cameraSummary(camera);

  const columns: Column<Violation>[] = [
    { key: "id", header: "ID", cell: (v) => v.code, width: "w-[140px]", mobile: "title" },
    { key: "time", header: "Waktu", cell: (v) => `${v.time} WIB`, width: "w-[200px]" },
    { key: "date", header: "Tanggal", cell: (v) => formatDate(v.date), width: "w-[200px]" },
    {
      key: "note",
      header: "Catatan Pelanggaran",
      cell: (v) => (
        <span title={v.note} className="block truncate md:max-w-[180px]">
          {v.note}
        </span>
      ),
    },
    {
      key: "doc",
      header: "Dokumentasi",
      align: "center",
      width: "w-[212px]",
      mobile: "actions",
      cell: (v) => (
        <Button
          variant="secondary"
          size="xs"
          icon={<Eye strokeWidth={1.75} aria-hidden />}
          aria-label={`Lihat dokumentasi ${v.code}`}
          onClick={() => setEvidence(v)}
        >
          Lihat
        </Button>
      ),
    },
  ];

  return (
    <>
      <div className="mb-8 flex flex-col items-start gap-4 lg:mb-[43px]">
        <Button href="/monitoring/" variant="secondary" icon={<ArrowLeft strokeWidth={1.75} aria-hidden />}>
          Kembali
        </Button>
        <div className="flex flex-col gap-2">
          <h1 className="text-2xl leading-8 font-semibold text-ink sm:text-[32px] sm:leading-10">
            {camera.name} {locationName}
          </h1>
          <p className="max-w-[576px] text-sm leading-5 tracking-[0.25px] text-ink-2 sm:text-base sm:leading-6 sm:tracking-[0.5px]">
            Verifikasi keselamatan dan kelengkapan proteksi kerja secara objektif di seluruh titik operasional.
          </p>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_376px]">
        <VideoPlayer camera={camera} onToggleExpand={() => setExpanded(true)} />
        <AnalysisSummary
          dateLabel={now ? formatToday(now) : ""}
          detected={summary.detected}
          compliant={summary.compliant}
          violations={summary.violations}
        />
      </div>

      <div className="mt-6">
        <ViolationBreakdown
          items={breakdownByType(rows)}
          scope={range.from ? formatRange(range.from, range.to) : "semua tanggal"}
        />
      </div>

      <div className="mt-8 flex justify-end lg:mt-10">
        <DateRangePicker
          className="w-full sm:w-[250px]"
          value={range}
          onChange={setRange}
          defaultMonth={violations.find((v) => v.cameraId === id)?.date}
        />
      </div>

      <DataTable
        className="mt-6 lg:mt-[38px]"
        caption={`Pelanggaran ${camera.name}`}
        columns={columns}
        rows={rows}
        rowKey={(v) => v.id}
        empty={
          <EmptyState
            title="Belum Ada Data Pelanggaran"
            description={
              range.from
                ? "Tidak ada pelanggaran pada rentang tanggal ini."
                : "Saat ini belum ada rekaman pelanggaran APD yang terdeteksi oleh sistem pemantau kamera"
            }
          />
        }
      />

      <Modal open={expanded} onClose={() => setExpanded(false)} width="xl" bare ariaLabel={`Video ${camera.name} diperbesar`}>
        <VideoPlayer camera={camera} expanded onToggleExpand={() => setExpanded(false)} className="shadow-modal" />
      </Modal>

      <EvidenceModal
        violation={evidence}
        cameraName={camera.name}
        locationName={locationName}
        onClose={() => setEvidence(null)}
      />
    </>
  );
}

export default function AnalysisPage() {
  return (
    <Suspense fallback={null}>
      <Analysis />
    </Suspense>
  );
}
