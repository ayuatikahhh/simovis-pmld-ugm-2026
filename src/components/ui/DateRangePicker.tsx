"use client";

import clsx from "clsx";
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { formatDateLong, formatRange, MONTHS_LONG, monthCells, parseISO, WEEKDAYS_SHORT } from "@/lib/date";

export type DateRange = { from: string | null; to: string | null };

type DateRangePickerProps = {
  value: DateRange;
  onChange: (range: DateRange) => void;
  /** Bulan awal yang ditampilkan bila belum ada pilihan (ISO) */
  defaultMonth?: string;
  placeholder?: string;
  className?: string;
};

/**
 * Pemilih rentang tanggal (Figma › Calendar): klik tanggal awal lalu akhir.
 * Pilihan kedua menutup kalender; klik tanggal yang sama dua kali = satu hari.
 */
export function DateRangePicker({
  value,
  onChange,
  defaultMonth,
  placeholder = "Rentang Tanggal",
  className,
}: DateRangePickerProps) {
  const id = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const anchor = value.from ?? defaultMonth ?? new Date().toISOString().slice(0, 10);
  const [view, setView] = useState(() => {
    const { y, m } = parseISO(anchor);
    return { y, m };
  });
  /** Menunggu tanggal akhir setelah tanggal awal dipilih */
  const [pending, setPending] = useState<string | null>(null);
  const [hover, setHover] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const cells = useMemo(() => monthCells(view.y, view.m), [view]);

  const start = pending ?? value.from;
  const end = pending ? (hover && hover >= pending ? hover : pending) : value.to;

  const toggle = () => {
    if (!open) {
      const { y, m } = parseISO(value.from ?? defaultMonth ?? anchor);
      setView({ y, m });
      setPending(null);
    }
    setOpen((o) => !o);
  };

  const shift = (delta: number) =>
    setView(({ y, m }) => {
      const n = m + delta;
      return { y: y + Math.floor(n / 12), m: ((n % 12) + 12) % 12 };
    });

  const pick = (iso: string) => {
    if (!pending) {
      setPending(iso);
      return;
    }
    const [from, to] = iso < pending ? [iso, pending] : [pending, iso];
    onChange({ from, to });
    setPending(null);
    setOpen(false);
    triggerRef.current?.focus();
  };

  const label = value.from ? formatRange(value.from, value.to) : placeholder;

  return (
    <div ref={rootRef} className={clsx("relative", className)}>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={`${id}-cal`}
        onClick={toggle}
        className={clsx(
          "flex h-11 w-full items-center justify-between gap-2 rounded-md border bg-surface px-4 py-1 text-left text-sm tracking-[0.25px] shadow-xs outline-none",
          "transition-[border-color,box-shadow] duration-200 ease-out-soft",
          open
            ? "border-primary-container shadow-[0_1px_2px_0_rgb(12_17_21/0.05),0_0_0_4px_#56008429]"
            : "border-transparent focus-visible:border-primary-container focus-visible:shadow-[0_1px_2px_0_rgb(12_17_21/0.05),0_0_0_4px_#56008429]",
        )}
      >
        <span className="truncate text-ink">{label}</span>
        <Calendar size={20} strokeWidth={1.5} aria-hidden className="shrink-0 text-ink-2" />
      </button>

      {open && (
        <div
          id={`${id}-cal`}
          role="dialog"
          aria-label="Pilih rentang tanggal"
          className="absolute right-0 z-40 mt-2 w-[256px] animate-modal-in rounded-md border border-outline bg-surface p-4 shadow-modal"
        >
          <div className="mb-3 flex items-center justify-between">
            <button
              type="button"
              aria-label="Bulan sebelumnya"
              onClick={() => shift(-1)}
              className="flex size-8 items-center justify-center rounded-xs text-ink transition-colors hover:bg-surface-container"
            >
              <ChevronLeft size={16} strokeWidth={1.75} aria-hidden />
            </button>
            <p aria-live="polite" className="text-sm font-medium text-ink">
              {MONTHS_LONG[view.m]} {view.y}
            </p>
            <button
              type="button"
              aria-label="Bulan berikutnya"
              onClick={() => shift(1)}
              className="flex size-8 items-center justify-center rounded-xs text-ink transition-colors hover:bg-surface-container"
            >
              <ChevronRight size={16} strokeWidth={1.75} aria-hidden />
            </button>
          </div>

          <div className="grid grid-cols-7 text-center text-[11px] leading-8 text-ink-3" aria-hidden>
            {WEEKDAYS_SHORT.map((d) => (
              <span key={d}>{d}</span>
            ))}
          </div>

          <div className="grid grid-cols-7" role="group" aria-label={`${MONTHS_LONG[view.m]} ${view.y}`}>
            {cells.map((iso, i) => {
              if (!iso) return <span key={`e${i}`} className="size-8" />;
              const isStart = iso === start;
              const isEnd = iso === end;
              const between = !!start && !!end && iso > start && iso < end;
              const edge = isStart || isEnd;
              const col = i % 7;
              return (
                <div
                  key={iso}
                  className={clsx(
                    "flex h-8 items-center justify-center",
                    (between || (edge && start !== end)) && "bg-primary-container",
                    isStart && start !== end && "rounded-l-md",
                    isEnd && start !== end && "rounded-r-md",
                    between && col === 0 && "rounded-l-md",
                    between && col === 6 && "rounded-r-md",
                  )}
                >
                  <button
                    type="button"
                    aria-label={formatDateLong(iso)}
                    aria-pressed={edge}
                    onPointerEnter={() => setHover(iso)}
                    onClick={() => pick(iso)}
                    className={clsx(
                      "size-8 rounded-md text-sm transition-colors duration-150",
                      edge ? "bg-primary text-on-primary" : "text-ink hover:bg-secondary",
                    )}
                  >
                    {parseISO(iso).d}
                  </button>
                </div>
              );
            })}
          </div>

          {(value.from || pending) && (
            <button
              type="button"
              onClick={() => {
                onChange({ from: null, to: null });
                setPending(null);
                setOpen(false);
              }}
              className="mt-3 w-full rounded-md py-2 text-[13px] font-medium text-primary transition-colors hover:bg-btn-ghost-hover"
            >
              Atur ulang
            </button>
          )}
        </div>
      )}
    </div>
  );
}
