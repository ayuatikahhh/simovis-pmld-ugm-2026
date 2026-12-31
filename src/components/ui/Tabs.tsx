"use client";

import clsx from "clsx";
import { useId, useRef } from "react";
import type { KeyboardEvent } from "react";

export type TabItem = { value: string; label: string };

type TabsProps = {
  items: TabItem[];
  value: string;
  onChange: (value: string) => void;
  className?: string;
  "aria-label"?: string;
};

/** Kontrol segmen dengan indikator yang bergeser halus (gaya iOS). */
export function Tabs({ items, value, onChange, className, "aria-label": ariaLabel }: TabsProps) {
  const id = useId();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const index = Math.max(
    items.findIndex((i) => i.value === value),
    0,
  );

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const next = (index + (e.key === "ArrowRight" ? 1 : -1) + items.length) % items.length;
    onChange(items[next].value);
    refs.current[next]?.focus();
  };

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      onKeyDown={onKeyDown}
      className={clsx("relative flex w-full rounded-full bg-gray-100 p-2", className)}
    >
      <span
        aria-hidden
        className="pointer-events-none absolute top-2 bottom-2 left-2 rounded-full bg-secondary transition-transform duration-300 ease-out-soft"
        style={{
          width: `calc((100% - 1rem) / ${items.length})`,
          transform: `translateX(${index * 100}%)`,
        }}
      />
      {items.map((item, i) => {
        const selected = i === index;
        return (
          <button
            key={item.value}
            ref={(el) => {
              refs.current[i] = el;
            }}
            id={`${id}-${item.value}`}
            role="tab"
            type="button"
            aria-selected={selected}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(item.value)}
            className={clsx(
              "relative z-10 h-8 flex-1 rounded-full px-3 text-[13px] leading-4 font-medium tracking-[0.1px] transition-colors duration-200",
              selected ? "text-on-secondary" : "text-ink-2 hover:text-ink",
            )}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
