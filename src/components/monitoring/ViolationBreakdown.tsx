"use client";

import { Ear, Glasses, Hand, HardHat } from "lucide-react";
import { useEffect, useState } from "react";
import type { LucideIcon } from "lucide-react";
import { Tooltip } from "@/components/ui/Tooltip";
import type { ViolationType } from "@/lib/violation";

const ICONS: Record<ViolationType["key"], LucideIcon> = {
  helm: HardHat,
  sarung: Hand,
  kacamata: Glasses,
  telinga: Ear,
};

type ViolationBreakdownProps = { items: ViolationType[]; scope: string };

/** Rincian pelanggaran per jenis APD: bar yang mengisi halus saat tampil, tooltip saat hover/fokus. */
export function ViolationBreakdown({ items, scope }: ViolationBreakdownProps) {
  const [filled, setFilled] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setFilled(true));
    return () => cancelAnimationFrame(id);
  }, []);
  const total = items.reduce((s, i) => s + i.count, 0);

  return (
    <section aria-labelledby="jenis" className="rounded-md bg-surface p-6">
      <div className="mb-5 flex flex-col gap-1">
        <h2 id="jenis" className="text-base leading-6 font-semibold text-[#0a0a0a]">
          Jenis Pelanggaran
        </h2>
        <p className="text-sm leading-5 text-[#737373]">
          {total > 0 ? `${total} pelanggaran tercatat · ${scope}` : `Belum ada pelanggaran tercatat · ${scope}`}
        </p>
      </div>

      <ul className="grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item) => {
          const Icon = ICONS[item.key];
          return (
            <li key={item.key}>
              <Tooltip
                content={`${item.label}: ${item.count} kejadian (${item.percent}%)`}
                className="flex flex-col gap-2.5"
              >
                <span className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 text-sm leading-5 text-[#0a0a0a]">
                    <span className="flex size-7 items-center justify-center rounded-xs bg-danger-container text-danger">
                      <Icon size={16} strokeWidth={1.75} aria-hidden />
                    </span>
                    {item.label}
                  </span>
                  <span className="text-sm leading-5 font-medium text-[#0a0a0a] tabular-nums">{item.percent}%</span>
                </span>
                <span
                  role="meter"
                  aria-label={item.label}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={item.percent}
                  className="block h-2 overflow-hidden rounded-full bg-surface-container-high"
                >
                  <span
                    className="block h-full origin-left rounded-full bg-danger transition-transform duration-700 ease-out-soft"
                    style={{ transform: `scaleX(${filled ? item.percent / 100 : 0})` }}
                  />
                </span>
              </Tooltip>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
