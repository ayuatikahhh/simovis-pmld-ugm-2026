"use client";

import clsx from "clsx";
import { Check, ChevronDown } from "lucide-react";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent, ReactNode } from "react";
import { createPortal } from "react-dom";
import { fieldClasses, fieldState } from "./Input";

export type SelectOption = { value: string; label: string };

type SelectProps = {
  options: SelectOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  label?: string;
  icon?: ReactNode;
  error?: string;
  disabled?: boolean;
  className?: string;
  /** Tampilan ringkas tanpa label, untuk toolbar filter (tinggi 44px) */
  variant?: "field" | "filter";
  "aria-label"?: string;
};

export function Select({
  options,
  value,
  onChange,
  placeholder = "Pilih...",
  label,
  icon,
  error,
  disabled,
  className,
  variant = "field",
  "aria-label": ariaLabel,
}: SelectProps) {
  const id = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<CSSProperties>({});
  const selectedIndex = options.findIndex((o) => o.value === value);
  const [active, setActive] = useState(Math.max(selectedIndex, 0));
  const selected = options[selectedIndex];

  const close = useCallback(() => setOpen(false), []);

  /** Buka daftar; posisi dihitung dari tombol (bisa membuka ke atas bila ruang bawah sempit). */
  const openList = useCallback(() => {
    const rect = buttonRef.current?.getBoundingClientRect();
    if (rect) {
      const below = window.innerHeight - rect.bottom - 16;
      const above = rect.top - 16;
      const wanted = Math.min(320, options.length * 36 + 12);
      const up = below < Math.min(wanted, 180) && above > below;
      setPos({
        position: "fixed",
        left: rect.left,
        width: rect.width,
        maxHeight: Math.max(120, Math.min(320, up ? above : below)),
        ...(up ? { bottom: window.innerHeight - rect.top + 8 } : { top: rect.bottom + 8 }),
      });
    }
    setActive(Math.max(selectedIndex, 0));
    setOpen(true);
  }, [options.length, selectedIndex]);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      const target = e.target as Node;
      if (!rootRef.current?.contains(target) && !listRef.current?.contains(target)) close();
    };
    // Posisi tetap (fixed): tutup bila halaman bergeser/ukuran berubah di luar daftar
    const onMove = (e: Event) => {
      if (e.target instanceof Node && listRef.current?.contains(e.target)) return;
      close();
    };
    document.addEventListener("pointerdown", onPointer);
    window.addEventListener("resize", onMove);
    window.addEventListener("scroll", onMove, true);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("resize", onMove);
      window.removeEventListener("scroll", onMove, true);
    };
  }, [open, close]);

  const choose = (index: number) => {
    const opt = options[index];
    if (!opt) return;
    onChange(opt.value);
    close();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;
    switch (e.key) {
      case "ArrowDown":
      case "ArrowUp": {
        e.preventDefault();
        if (!open) {
          openList();
          return;
        }
        setActive((i) => (e.key === "ArrowDown" ? Math.min(i + 1, options.length - 1) : Math.max(i - 1, 0)));
        return;
      }
      case "Home":
        if (open) {
          e.preventDefault();
          setActive(0);
        }
        return;
      case "End":
        if (open) {
          e.preventDefault();
          setActive(options.length - 1);
        }
        return;
      case "Enter":
      case " ":
        e.preventDefault();
        if (open) choose(active);
        else openList();
        return;
      case "Escape":
        if (open) {
          e.preventDefault();
          e.stopPropagation(); // jangan ikut menutup modal induk
          close();
        }
        return;
      case "Tab":
        close();
    }
  };

  const isFilter = variant === "filter";

  return (
    <div className={clsx("flex w-full flex-col gap-2", className)} ref={rootRef}>
      {label && (
        <span
          id={`${id}-label`}
          className={clsx("text-[13px] leading-4 font-medium tracking-[0.1px]", disabled ? "text-ink-3" : "text-ink")}
        >
          {label}
        </span>
      )}
      <div className="relative">
        <button
          ref={buttonRef}
          type="button"
          role="combobox"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={`${id}-list`}
          aria-labelledby={label ? `${id}-label` : undefined}
          aria-label={label ? undefined : ariaLabel ?? placeholder}
          aria-invalid={error ? true : undefined}
          disabled={disabled}
          onClick={() => (open ? close() : openList())}
          onKeyDown={onKeyDown}
          className={clsx(
            isFilter
              ? "flex h-11 w-full items-center justify-between gap-2 rounded-md border border-transparent bg-surface px-4 py-1 shadow-xs transition-[border-color,box-shadow] duration-200 ease-out-soft focus-visible:border-primary-container focus-visible:shadow-[0_1px_2px_0_rgb(12_17_21/0.05),0_0_0_4px_#56008429] aria-expanded:border-primary-container aria-expanded:shadow-[0_1px_2px_0_rgb(12_17_21/0.05),0_0_0_4px_#56008429]"
              : clsx(
                  fieldClasses,
                  fieldState(!!error, disabled),
                  // state "terbuka" = aktif: ring yang sama dengan fokus Input
                  !error && !disabled && "aria-expanded:border-primary-container aria-expanded:shadow-[0_1px_2px_0_rgb(12_17_21/0.05),0_0_0_4px_#56008429]",
                ),
            "text-left text-sm tracking-[0.25px] outline-none",
          )}
        >
          <span className={clsx("flex min-w-0 flex-1 items-center gap-2", !isFilter && "h-7")}>
            {icon && <span className="flex size-5 shrink-0 items-center justify-center text-ink-2">{icon}</span>}
            <span className={clsx("truncate", selected && !disabled ? "text-ink" : "text-ink-3")}>
              {selected ? selected.label : placeholder}
            </span>
          </span>
          <ChevronDown
            size={isFilter ? 20 : 16}
            strokeWidth={1.5}
            aria-hidden
            className={clsx("shrink-0 text-ink-2 transition-transform duration-200 ease-out-soft", open && "rotate-180")}
          />
        </button>

        {open &&
          createPortal(
            <ul
              ref={listRef}
              id={`${id}-list`}
              role="listbox"
              style={pos}
              className="z-[70] animate-modal-in overflow-auto rounded-md border border-outline bg-surface p-1.5 shadow-modal"
            >
              {options.map((opt, i) => (
                <li
                  key={opt.value}
                  role="option"
                  aria-selected={opt.value === value}
                  onPointerEnter={() => setActive(i)}
                  onClick={() => choose(i)}
                  className={clsx(
                    "flex cursor-pointer items-center justify-between gap-2 rounded-xs px-3 py-2 text-sm text-ink transition-colors duration-150",
                    i === active && "bg-surface-container",
                    opt.value === value && "font-medium text-primary",
                  )}
                >
                  <span className="truncate">{opt.label}</span>
                  {opt.value === value && <Check size={16} strokeWidth={2} aria-hidden />}
                </li>
              ))}
            </ul>,
            document.body,
          )}
      </div>
      {error && <p className="text-[10px] leading-[13px] text-danger">{error}</p>}
    </div>
  );
}
