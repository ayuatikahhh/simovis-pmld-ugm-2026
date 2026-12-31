"use client";

import clsx from "clsx";
import { Maximize2, Minimize2, Pause, Play, SkipBack, SkipForward } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";
import { LiveBadge } from "@/components/ui/LiveBadge";
import { DETECTIONS, REF_H, REF_W } from "@/data/detections";
import type { Camera } from "@/data/types";
import { useNow } from "@/lib/clock";
import { formatWib } from "@/lib/date";

type VideoPlayerProps = {
  camera: Camera;
  expanded?: boolean;
  onToggleExpand: () => void;
  className?: string;
};

const DURATION_S = 60;
const SKIP_S = 10;

function circleButton(disabled?: boolean) {
  return clsx(
    "flex size-[30px] items-center justify-center rounded-full border-[0.8px] border-[#ebe8ed33] bg-[#ffffff29] text-white",
    "transition-[background-color,transform,opacity] duration-200 ease-out-soft",
    "hover:bg-[#ffffff4d] active:scale-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white",
    disabled && "pointer-events-none opacity-60",
  );
}

/**
 * Pemutar simulasi (gambar statis + kotak deteksi berkedip). Tidak ada video sungguhan:
 * kontrol hanya mengatur animasi kedip dan garis waktu demo.
 */
export function VideoPlayer({ camera, expanded = false, onToggleExpand, className }: VideoPlayerProps) {
  const now = useNow(1000);
  const [playing, setPlaying] = useState(true);
  const [elapsed, setElapsed] = useState(0);
  const boxes = DETECTIONS[camera.image] ?? [];
  const isLive = camera.live;

  // Garis waktu simulasi untuk rekaman (bukan siaran langsung)
  useEffect(() => {
    if (isLive || !playing) return;
    const id = setInterval(() => setElapsed((e) => (e + 0.25) % DURATION_S), 250);
    return () => clearInterval(id);
  }, [isLive, playing]);

  const seek = (delta: number) => setElapsed((e) => Math.min(DURATION_S, Math.max(0, e + delta)));
  const progress = isLive ? 1 : elapsed / DURATION_S;

  return (
    <div
      className={clsx("relative overflow-hidden rounded-md bg-ink [container-type:inline-size]", className)}
      style={{ aspectRatio: `${REF_W} / ${REF_H}` }}
      role="group"
      aria-label={`Pemantauan ${camera.name}`}
    >
      <Image
        src={camera.image}
        alt={`Tampilan kamera ${camera.name}`}
        fill
        unoptimized
        priority
        sizes="(min-width: 1280px) 776px, 100vw"
        className="object-cover"
      />

      {/* Kotak deteksi APD (berkedip halus bergantian) */}
      <div className="absolute inset-0" aria-hidden>
        {boxes.map((b, i) => {
          const color = b.safe ? "#5ba3fc" : "#dd0000";
          return (
            <div
              key={b.id}
              data-testid="bbox"
              data-safe={b.safe}
              className="absolute flex animate-bbox flex-col"
              style={{
                left: `${(b.x / REF_W) * 100}%`,
                top: `${(b.y / REF_H) * 100}%`,
                width: `${(b.w / REF_W) * 100}%`,
                height: `${(b.h / REF_H) * 100}%`,
                fontSize: `${(b.fs / REF_W) * 100}cqw`,
                animationDelay: `${i * 0.37}s`,
                animationPlayState: playing ? "running" : "paused",
              }}
            >
              <span
                className="w-max px-[0.5em] py-[0.25em] leading-[1.625] whitespace-nowrap text-white"
                style={{ backgroundColor: color }}
              >
                {`#${b.id} - ${b.safe ? "Safe" : "Unsafe"}`}
              </span>
              <span
                className="min-h-0 flex-1 border-solid"
                style={{
                  borderColor: color,
                  borderWidth: `${(b.bw / REF_W) * 100}cqw`,
                  backgroundColor: b.safe ? "#5ba3fc33" : "#dd00001f",
                }}
              />
            </div>
          );
        })}
      </div>

      {/* Bilah atas: Live + waktu */}
      <div className="absolute inset-x-0 top-0 flex items-center justify-between bg-gradient-to-b from-black/55 to-transparent px-3 pt-3 pb-8 sm:px-5 sm:pt-5">
        {isLive ? (
          <LiveBadge />
        ) : (
          <span className="rounded-xs bg-[#262626cc] px-1.5 py-0.5 text-[11px] leading-[14px] font-medium tracking-[0.5px] text-white">
            Rekaman
          </span>
        )}
        <span className="rounded-[2px] bg-[#262626cc] px-2 py-0.5 text-[10px] leading-[13px] text-white tabular-nums">
          {now ? formatWib(now) : "-- --- ---- | -- : -- : -- WIB"}
        </span>
      </div>

      {/* Bilah kontrol bawah */}
      <div className="absolute inset-x-0 bottom-0 flex flex-col gap-3 bg-gradient-to-t from-black/60 to-transparent pt-9 pb-2">
        <div className="relative h-[1.44px] w-full bg-[#ff3838]/35" aria-hidden>
          <div className="absolute inset-y-0 left-0 bg-[#ff3838]" style={{ width: `${progress * 100}%` }} />
        </div>
        <div className="flex items-center justify-between px-3 sm:px-5">
          <div className="flex items-center gap-3.5">
            <button
              type="button"
              className={circleButton(isLive)}
              aria-label={`Maju ${SKIP_S} detik`}
              disabled={isLive}
              onClick={() => seek(SKIP_S)}
            >
              <SkipForward size={16} strokeWidth={1.75} aria-hidden />
            </button>
            <button
              type="button"
              className={circleButton()}
              aria-label={playing ? "Jeda" : "Putar"}
              aria-pressed={playing}
              onClick={() => setPlaying((p) => !p)}
            >
              {playing ? <Pause size={16} strokeWidth={1.75} aria-hidden /> : <Play size={16} strokeWidth={1.75} aria-hidden />}
            </button>
            <button
              type="button"
              className={circleButton(isLive)}
              aria-label={`Mundur ${SKIP_S} detik`}
              disabled={isLive}
              onClick={() => seek(-SKIP_S)}
            >
              <SkipBack size={16} strokeWidth={1.75} aria-hidden />
            </button>
          </div>
          <button
            type="button"
            className={circleButton()}
            aria-label={expanded ? "Perkecil video" : "Perbesar video"}
            onClick={onToggleExpand}
          >
            {expanded ? (
              <Minimize2 size={16} strokeWidth={1.75} aria-hidden />
            ) : (
              <Maximize2 size={16} strokeWidth={1.75} aria-hidden />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
