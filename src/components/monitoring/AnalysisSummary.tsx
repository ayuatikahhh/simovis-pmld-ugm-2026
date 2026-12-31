"use client";

import { ShieldCheck, TriangleAlert } from "lucide-react";
import { useEffect, useState } from "react";
import type { PointerEvent } from "react";
import { useCountUp } from "@/lib/useCountUp";

type AnalysisSummaryProps = {
  dateLabel: string;
  detected: number;
  compliant: number;
  violations: number;
};

const R = 80; // jari-jari tengah cincin (lebar 12 → tepi luar 86, dalam 74)
const C = 2 * Math.PI * R;
const BLUE = "#5ba3fc";
const RED = "#dd0000";

type Tip = { x: number; y: number; text: string };

/**
 * Kartu "Rangkuman Analisis": donut persentase pelanggaran dengan animasi isi,
 * angka yang naik halus, legenda warna, dan tooltip saat hover.
 */
export function AnalysisSummary({ dateLabel, detected, compliant, violations }: AnalysisSummaryProps) {
  const pct = detected > 0 ? Math.round((violations / detected) * 100) : 0;
  const arc = (pct / 100) * C;

  const [drawn, setDrawn] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setDrawn(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const shownPct = useCountUp(pct);
  const shownDetected = useCountUp(detected);
  const shownCompliant = useCountUp(compliant);
  const shownViolations = useCountUp(violations);

  const [tip, setTip] = useState<Tip | null>(null);
  const showTip = (e: PointerEvent<SVGCircleElement>, text: string) => {
    const box = e.currentTarget.ownerSVGElement?.parentElement?.getBoundingClientRect();
    if (!box) return;
    setTip({ x: e.clientX - box.left, y: e.clientY - box.top, text });
  };

  return (
    <section aria-labelledby="ringkasan" className="flex flex-col justify-between gap-6 rounded-md bg-surface py-6">
      <div className="flex flex-col items-center gap-1.5 px-6 text-center">
        <h2 id="ringkasan" className="text-base leading-6 font-semibold text-[#0a0a0a]">
          Rangkuman Analisis
        </h2>
        <p className="min-h-5 text-sm leading-5 text-[#737373]">{dateLabel}</p>
      </div>

      <div className="flex justify-center px-6">
        <div
          className="relative size-[192px]"
          role="img"
          aria-label={`${pct} persen pelanggaran: ${violations} dari ${detected} pekerja`}
          onPointerLeave={() => setTip(null)}
        >
          <svg viewBox="-93 -93 186 186" className="size-full">
            {/* dasar: pekerja patuh */}
            <circle
              data-testid="arc-compliant"
              r={R}
              fill="none"
              stroke={BLUE}
              strokeOpacity={0.6}
              strokeWidth={12}
              onPointerMove={(e) => showTip(e, `${compliant} pekerja patuh · ${100 - pct}%`)}
            />
            {/* busur pelanggaran, mulai dari jam 3 berlawanan arah jarum jam */}
            <g transform="scale(1,-1)">
              <circle
                data-testid="arc-violation"
                r={R}
                fill="none"
                stroke={RED}
                strokeWidth={12}
                strokeLinecap={pct > 0 && pct < 100 ? "round" : "butt"}
                strokeDasharray={`${drawn ? arc : 0} ${C}`}
                className="transition-[stroke-dasharray] duration-1000 ease-out-soft"
                onPointerMove={(e) => showTip(e, `${violations} pekerja melanggar · ${pct}%`)}
              />
            </g>
          </svg>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
            <p className="text-[30px] leading-9 font-bold text-[#0a0a0a] tabular-nums">{shownPct}%</p>
            <p className="text-xs leading-4 text-[#737373]">Pelanggaran</p>
          </div>
          {tip && (
            <div
              role="tooltip"
              className="pointer-events-none absolute z-30 -translate-x-1/2 -translate-y-[135%] animate-fade-in rounded-xs bg-ink px-2.5 py-1.5 text-xs leading-4 whitespace-nowrap text-white shadow-modal"
              style={{ left: tip.x, top: tip.y }}
            >
              {tip.text}
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-col items-center gap-4 px-6">
        <p className="text-sm leading-5 font-medium text-[#0a0a0a] tabular-nums">
          {shownDetected} Pekerja terdeteksi hari ini
        </p>
        <ul className="grid w-full grid-cols-2 gap-3" aria-label="Legenda">
          <li className="flex items-center justify-center gap-2 text-sm leading-5 text-[#737373]">
            <span className="flex size-6 items-center justify-center rounded-xs" style={{ backgroundColor: `${BLUE}26` }}>
              <ShieldCheck size={14} strokeWidth={2} style={{ color: BLUE }} aria-hidden />
            </span>
            <span className="tabular-nums">{shownCompliant} Patuh</span>
          </li>
          <li className="flex items-center justify-center gap-2 text-sm leading-5 text-[#737373]">
            <span className="flex size-6 items-center justify-center rounded-xs" style={{ backgroundColor: `${RED}1a` }}>
              <TriangleAlert size={14} strokeWidth={2} style={{ color: RED }} aria-hidden />
            </span>
            <span className="tabular-nums">{shownViolations} Pelanggaran</span>
          </li>
        </ul>
      </div>
    </section>
  );
}
