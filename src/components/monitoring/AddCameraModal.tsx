"use client";

import { Link2, MapPin, Video } from "lucide-react";
import { useState } from "react";
import type { FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { FileDropzone } from "@/components/ui/FileDropzone";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";
import { Tabs } from "@/components/ui/Tabs";
import { useToast } from "@/components/ui/Toast";
import { addCamera, cameraStore, locationStore, nextCameraName } from "@/data/hooks";
import type { Camera, Location } from "@/data/types";

type Source = "cctv" | "upload";
type Errors = { name?: string; location?: string; url?: string; file?: string };

const CCTV_PATTERN = /^((rtsp|rtmp|http|https):\/\/\S+|(\d{1,3}\.){3}\d{1,3}(:\d{1,5})?(\/\S*)?)$/i;
const VIDEO_EXT = /\.(mp4|avi|mkv)$/i;

export function validateCamera(
  values: { source: Source; name: string; locationId: string; url: string; file: File | null },
  existing: Pick<Camera, "name">[],
): Errors {
  const errors: Errors = {};
  const name = values.name.trim();
  if (!name) errors.name = "Nama kamera wajib diisi";
  else if (name.length > 40) errors.name = "Nama kamera maksimal 40 karakter";
  else if (existing.some((c) => c.name.toLowerCase() === name.toLowerCase())) errors.name = "Nama kamera sudah digunakan";
  if (!values.locationId) errors.location = "Pilih lokasi kamera";
  if (values.source === "cctv") {
    if (!values.url.trim()) errors.url = "URL RTSP atau IP kamera wajib diisi";
    else if (!CCTV_PATTERN.test(values.url.trim())) errors.url = "Format tidak valid, contoh: rtsp://192.168.1.100:554/stream";
  } else if (!values.file) {
    errors.file = "Pilih berkas video terlebih dahulu";
  } else if (!VIDEO_EXT.test(values.file.name)) {
    errors.file = "Format berkas harus MP4, AVI, atau MKV";
  }
  return errors;
}

function Form({ locations, cameras, onClose }: { locations: Location[]; cameras: Camera[]; onClose: () => void }) {
  const toast = useToast();
  const [source, setSource] = useState<Source>("cctv");
  const [name, setName] = useState("");
  const [locationId, setLocationId] = useState("");
  const [url, setUrl] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<Errors>({});

  const clear = (key: keyof Errors) => setErrors((p) => (p[key] ? { ...p, [key]: undefined } : p));

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const found = validateCamera({ source, name, locationId, url, file }, cameras);
    setErrors(found);
    if (Object.values(found).some(Boolean)) return;
    const camera = addCamera({
      name,
      locationId,
      source,
      url: source === "cctv" ? url : undefined,
      fileName: source === "upload" ? file?.name : undefined,
    });
    toast.show(`${camera.name} berhasil ditambahkan`);
    onClose();
  };

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-11">
      <div className="flex flex-col gap-6">
        <Tabs
          aria-label="Sumber video"
          value={source}
          onChange={(v) => {
            setSource(v as Source);
            setErrors({});
          }}
          items={[
            { value: "cctv", label: "CCTV atau Kamera" },
            { value: "upload", label: "Upload Video" },
          ]}
        />
        <div className="flex flex-col gap-8">
          <Input
            label="Nama Kamera"
            name="name"
            placeholder={nextCameraName(cameras)}
            icon={<Video size={20} strokeWidth={1.5} />}
            value={name}
            error={errors.name}
            onChange={(e) => {
              setName(e.target.value);
              clear("name");
            }}
          />
          <Select
            label="Lokasi Kamera"
            placeholder="Pilih area kerja..."
            icon={<MapPin size={20} strokeWidth={1.5} />}
            options={locations.map((l) => ({ value: l.id, label: l.name }))}
            value={locationId}
            error={errors.location}
            onChange={(v) => {
              setLocationId(v);
              clear("location");
            }}
          />
          {source === "cctv" ? (
            <Input
              label="URL RTSP atau IP Kamera"
              name="url"
              placeholder="rtsp://admin:pass@192.168.1.100:554/stream"
              icon={<Link2 size={20} strokeWidth={1.5} />}
              autoCapitalize="none"
              spellCheck={false}
              value={url}
              error={errors.url}
              onChange={(e) => {
                setUrl(e.target.value);
                clear("url");
              }}
            />
          ) : (
            <FileDropzone
              label="Upload Video"
              file={file}
              error={errors.file}
              onFile={(f) => {
                setFile(f);
                clear("file");
              }}
            />
          )}
        </div>
      </div>
      <div className="flex justify-end gap-4">
        <Button variant="borderless" onClick={onClose}>
          Batal
        </Button>
        <Button type="submit">{source === "cctv" ? "Hubungkan Kamera" : "Unggah"}</Button>
      </div>
    </form>
  );
}

export function AddCameraModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const locations = locationStore.use();
  const cameras = cameraStore.use();
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Tambah Sumber Pemantauan"
      description="Pilih sumber video untuk mulai mendeteksi kepatuhan APD di area kerja."
    >
      <Form locations={locations} cameras={cameras} onClose={onClose} />
    </Modal>
  );
}
