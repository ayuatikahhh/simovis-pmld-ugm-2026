import { Trash2 } from "lucide-react";
import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { LiveBadge } from "@/components/ui/LiveBadge";
import type { Camera } from "@/data/types";

type CameraCardProps = {
  camera: Camera;
  locationName: string;
  onDelete: (camera: Camera) => void;
  /** Urutan kemunculan untuk animasi bertahap */
  index?: number;
};

/** Kartu kamera (Figma › Card Camera): foto 168px, nama + lokasi, tombol hapus & Lihat Analisis. */
export function CameraCard({ camera, locationName, onDelete, index = 0 }: CameraCardProps) {
  return (
    <article
      aria-label={`${camera.name} — ${locationName}`}
      className="group flex animate-rise-in flex-col overflow-hidden rounded-md bg-surface pb-8 transition-transform duration-300 ease-out-soft hover:-translate-y-0.5"
      style={{ animationDelay: `${Math.min(index, 8) * 45}ms` }}
    >
      <div className="relative h-[168px] w-full overflow-hidden">
        <Image
          src={camera.image}
          alt=""
          fill
          unoptimized
          sizes="(min-width: 1280px) 376px, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition-transform duration-500 ease-out-soft group-hover:scale-[1.03]"
        />
        {camera.live && (
          <div className="absolute top-2 left-3">
            <LiveBadge />
          </div>
        )}
      </div>

      <div className="mt-[25px] flex flex-col gap-[22px] px-[26px]">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 flex-col gap-0.5">
            <h3 className="truncate text-sm leading-5 font-medium tracking-[0.1px] text-black">{camera.name}</h3>
            <p className="truncate text-xs leading-4 tracking-[0.4px] text-ink-2">{locationName}</p>
          </div>
          <Button
            variant="destructive"
            size="xs"
            iconOnly
            aria-label={`Hapus ${camera.name}`}
            onClick={() => onDelete(camera)}
            icon={<Trash2 strokeWidth={1.75} aria-hidden />}
          />
        </div>
        <Button
          href={`/monitoring/detail/?id=${encodeURIComponent(camera.id)}`}
          variant="secondary"
          size="sm"
          fullWidth
          aria-label={`Lihat analisis ${camera.name}`}
        >
          Lihat Analisis
        </Button>
      </div>
    </article>
  );
}
