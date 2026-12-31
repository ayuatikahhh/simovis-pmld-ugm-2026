import clsx from "clsx";
import { useId } from "react";
import type { ReactNode } from "react";

type TooltipProps = { content: ReactNode; children: ReactNode; className?: string };

/** Tooltip ringan: muncul saat hover atau fokus keyboard (elemen dibuat dapat difokus). */
export function Tooltip({ content, children, className }: TooltipProps) {
  const id = useId();
  return (
    <span tabIndex={0} aria-describedby={id} className={clsx("group/tip relative block rounded-xs outline-none focus-visible:outline-2 focus-visible:outline-offset-2", className)}>
      {children}
      <span
        id={id}
        role="tooltip"
        className={clsx(
          "pointer-events-none absolute bottom-full left-1/2 z-30 mb-2 -translate-x-1/2 translate-y-1 rounded-xs bg-ink px-2.5 py-1.5 text-xs leading-4 whitespace-nowrap text-white shadow-modal",
          "opacity-0 transition-[opacity,transform] duration-150 ease-out-soft",
          "group-hover/tip:translate-y-0 group-hover/tip:opacity-100 group-focus-visible/tip:translate-y-0 group-focus-visible/tip:opacity-100",
        )}
      >
        {content}
      </span>
    </span>
  );
}
