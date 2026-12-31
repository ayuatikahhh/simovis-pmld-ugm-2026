"use client";

import { Link2, MapPin, Trash2, Video } from "lucide-react";
import { useState } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import type { ButtonSize, ButtonVariant } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { LiveBadge } from "@/components/ui/LiveBadge";
import { Modal } from "@/components/ui/Modal";
import { SearchInput } from "@/components/ui/SearchInput";
import { Select } from "@/components/ui/Select";
import { Table, Td, Th, THead, Tr } from "@/components/ui/Table";
import { Tabs } from "@/components/ui/Tabs";

const VARIANTS: ButtonVariant[] = ["primary", "secondary", "destructive", "outline", "borderless"];
const SIZES: ButtonSize[] = ["xs", "sm", "md", "lg", "xl"];

/** Etalase komponen UI (Design System). Dipakai juga untuk memverifikasi state tombol. */
export default function DesignSystemPage() {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState("cctv");
  const [loc, setLoc] = useState("");

  return (
    <main className="mx-auto min-h-dvh max-w-[1180px] bg-surface-container px-4 py-8 sm:px-8">
      <PageHeader
        title="Design System"
        description="Komponen dasar Simovis: tombol, input, pilihan, tab, tabel, dan dialog."
      />

      <div className="flex flex-wrap items-center gap-3">
        <SearchInput placeholder="Cari berdasarkan lokasi atau kamera..." containerClassName="max-w-[616px]" />
        <Button onClick={() => setOpen(true)}>Tambah Kamera</Button>
        <Button variant="secondary" size="sm">Lihat Analisis</Button>
        <Button variant="borderless">Batal</Button>
        <Button variant="destructive" size="xs" icon={<Trash2 />}>Hapus</Button>
        <LiveBadge />
      </div>

      <Table className="mt-8">
        <THead>
          <tr>
            <Th>Nama Lokasi</Th>
            <Th align="center">Jumlah Kamera</Th>
            <Th align="center">Aksi</Th>
          </tr>
        </THead>
        <tbody>
          <Tr>
            <Td>Fakultas Kedokteran</Td>
            <Td align="center">2</Td>
            <Td align="center">
              <span className="inline-flex gap-2">
                <Button variant="secondary" size="xs">Ubah</Button>
                <Button variant="destructive" size="xs">Hapus</Button>
              </span>
            </Td>
          </Tr>
        </tbody>
      </Table>

      <section aria-labelledby="matrix" className="mt-10">
        <h2 id="matrix" className="mb-4 text-xl font-medium">Tombol</h2>
        <div className="flex flex-col gap-4 overflow-x-auto rounded-md bg-surface p-6 shadow-xs">
          {VARIANTS.map((variant) => (
            <div key={variant} className="flex flex-wrap items-center gap-4">
              <span className="w-24 text-xs text-ink-2">{variant}</span>
              {SIZES.map((size) => (
                <Button key={size} variant={variant} size={size} data-testid={`btn-${variant}-${size}`}>
                  Button CTA
                </Button>
              ))}
              <Button variant={variant} disabled data-testid={`btn-${variant}-disabled`}>
                Disabled
              </Button>
            </div>
          ))}
        </div>
      </section>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Tambah Sumber Pemantauan"
        description="Pilih sumber video untuk mulai mendeteksi kepatuhan APD di area kerja."
      >
        <div className="flex flex-col gap-6">
          <Tabs
            aria-label="Sumber video"
            value={tab}
            onChange={setTab}
            items={[
              { value: "cctv", label: "CCTV atau Kamera" },
              { value: "upload", label: "Upload Video" },
            ]}
          />
          <Input label="Nama Kamera" icon={<Video size={20} strokeWidth={1.5} />} placeholder="CAM-01" />
          <Select
            label="Lokasi Kamera"
            icon={<MapPin size={20} strokeWidth={1.5} />}
            placeholder="Pilih area kerja..."
            value={loc}
            onChange={setLoc}
            options={[
              { value: "fk", label: "Fakultas Kedokteran" },
              { value: "osce", label: "Ruang Ujian OSCE" },
              { value: "ti", label: "Fakultas Teknik Industri" },
            ]}
          />
          <Input
            label="URL RTSP atau IP Kamera"
            icon={<Link2 size={20} strokeWidth={1.5} />}
            placeholder="rtsp://admin:pass@192.168.1.100:554/stream"
          />
          <div className="flex justify-end gap-4">
            <Button variant="borderless" onClick={() => setOpen(false)}>Batal</Button>
            <Button onClick={() => setOpen(false)}>Hubungkan Kamera</Button>
          </div>
        </div>
      </Modal>
    </main>
  );
}
