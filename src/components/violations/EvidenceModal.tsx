"use client";

import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { cameraStore } from "@/data/hooks";
import { REF_H, REF_W } from "@/data/detections";
import type { Violation } from "@/data/types";
import { formatDate } from "@/lib/date";
import { evidenceBox, evidenceImage } from "@/lib/violation";

type EvidenceModalProps = {
  violation: Violation | null;
  /** Nama kamera & lokasi terkini (jatuh ke salinan di data pelanggaran) */
  cameraName: string;
  locationName: string;
  onClose: () => void;
};

/** Pratinjau bukti pelanggaran (tombol "Lihat" → Dokumentasi). */
export function EvidenceModal({ violation, cameraName, locationName, onClose }: EvidenceModalProps) {
  const cameras = cameraStore.use();
  const camera = violation ? cameras.find((c) => c.id === violation.cameraId) : undefined;
  const image = evidenceImage(camera);
  const box = violation ? evidenceBox(image, violation.code) : null;
  const color = "#dd0000";

  return (
    <Modal
      open={violation !== null}
      onClose={onClose}
      width="lg"
      title={violation ? `Dokumentasi Pelanggaran ${violation.code}` : "Dokumentasi Pelanggaran"}
      description={violation ? `${cameraName} · ${locationName}` : undefined}
    >
      {violation && box && (
        <div className="flex flex-col gap-6">
          <div
            className="relative overflow-hidden rounded-md bg-ink [container-type:inline-size]"
            style={{ aspectRatio: `${REF_W} / ${REF_H}` }}
          >
            <Image src={image} alt={`Bukti ${violation.note} oleh ${cameraName}`} fill unoptimized sizes="720px" className="object-cover" />
            <div
              aria-hidden
              className="absolute flex flex-col"
              style={{
                left: `${(box.x / REF_W) * 100}%`,
                top: `${(box.y / REF_H) * 100}%`,
                width: `${(box.w / REF_W) * 100}%`,
                height: `${(box.h / REF_H) * 100}%`,
                fontSize: `${(Math.max(box.fs, 6) / REF_W) * 100}cqw`,
              }}
            >
              <span className="w-max px-[0.5em] py-[0.25em] leading-[1.625] whitespace-nowrap text-white" style={{ backgroundColor: color }}>
                {`#ID${violation.code.slice(1)} - Unsafe`}
              </span>
              <span
                className="min-h-0 flex-1 border-solid"
                style={{ borderColor: color, borderWidth: `${(Math.max(box.bw, 1.5) / REF_W) * 100}cqw`, backgroundColor: "#dd00001f" }}
              />
            </div>
            <span className="absolute top-3 right-3 rounded-[2px] bg-[#262626cc] px-2 py-0.5 text-[10px] leading-[13px] text-white tabular-nums">
              {formatDate(violation.date)} · {violation.time} WIB
            </span>
          </div>

          <dl className="grid grid-cols-2 gap-x-6 gap-y-4 text-sm leading-5 sm:grid-cols-4">
            {[
              ["ID", violation.code],
              ["Waktu", `${violation.time} WIB`],
              ["Tanggal", formatDate(violation.date)],
              ["Kamera", cameraName],
            ].map(([k, v]) => (
              <div key={k} className="flex flex-col gap-0.5">
                <dt className="text-xs leading-4 tracking-[0.4px] text-ink-2">{k}</dt>
                <dd className="font-medium text-ink">{v}</dd>
              </div>
            ))}
            <div className="col-span-2 flex flex-col gap-1 sm:col-span-4">
              <dt className="text-xs leading-4 tracking-[0.4px] text-ink-2">Catatan Pelanggaran</dt>
              <dd>
                <span className="inline-flex rounded-xs bg-danger-container px-2 py-1 text-[13px] leading-4 font-medium text-danger">
                  {violation.note}
                </span>
              </dd>
            </div>
          </dl>

          <div className="flex justify-end">
            <Button variant="secondary" onClick={onClose}>
              Tutup
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
