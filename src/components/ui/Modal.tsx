"use client";

import clsx from "clsx";
import { useEffect, useId, useRef, useState } from "react";
import type { ReactNode } from "react";
import { createPortal } from "react-dom";

type ModalProps = {
  open: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  children: ReactNode;
  /** Lebar maksimum panel pada layar >= sm */
  width?: "sm" | "md" | "lg" | "xl";
  className?: string;
  /** Jarak header→isi 32px (dialog konfirmasi) alih-alih 44px */
  compact?: boolean;
  /** Tanpa panel putih/padding (mis. video diperbesar). Wajib beri `ariaLabel`. */
  bare?: boolean;
  ariaLabel?: string;
};

const widths = {
  sm: "sm:max-w-[477px]",
  md: "sm:max-w-[524px]",
  lg: "sm:max-w-[720px]",
  xl: "sm:max-w-[1080px]",
};
const EXIT_MS = 180;

const FOCUSABLE =
  'a[href],button:not([disabled]),textarea,input:not([disabled]),select,[tabindex]:not([tabindex="-1"])';

/**
 * Dialog modal: fade + scale halus di desktop, bottom-sheet di mobile.
 * Menutup dengan Esc, klik latar, atau tombol; fokus terkunci di dalam dialog.
 */
export function Modal({ open, onClose, title, description, children, width = "md", className, compact, bare, ariaLabel }: ModalProps) {
  const titleId = useId();
  const descId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const lastFocused = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);
  const [mounted, setMounted] = useState(open);
  const [entered, setEntered] = useState(false);

  // Pasang ke DOM segera saat dibuka (pola "adjust state during render")
  if (open && !mounted) setMounted(true);
  const shown = open && entered;

  useEffect(() => {
    onCloseRef.current = onClose;
  });

  // Masuk: tunggu 1 frame agar transisi berjalan. Keluar: lepas dari DOM setelah transisi.
  useEffect(() => {
    if (open) {
      const raf = requestAnimationFrame(() => setEntered(true));
      return () => cancelAnimationFrame(raf);
    }
    const t = setTimeout(() => {
      setMounted(false);
      setEntered(false);
    }, EXIT_MS);
    return () => clearTimeout(t);
  }, [open]);

  // Scroll lock, fokus, Esc, focus-trap
  useEffect(() => {
    if (!open || !mounted) return;
    lastFocused.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const panel = panelRef.current;
    const focusables = () => Array.from(panel?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? []);
    (focusables()[0] ?? panel)?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onCloseRef.current();
        return;
      }
      if (e.key !== "Tab") return;
      const items = focusables();
      if (items.length === 0) {
        e.preventDefault();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      lastFocused.current?.focus?.();
    };
  }, [open, mounted]);

  if (!mounted || typeof document === "undefined") return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6">
      <div
        aria-hidden
        onClick={onClose}
        className={clsx(
          "absolute inset-0 bg-[#262626a6] backdrop-blur-[2px] transition-opacity duration-200 ease-out-soft",
          shown ? "opacity-100" : "opacity-0",
        )}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={!title ? ariaLabel : undefined}
        aria-labelledby={title ? titleId : undefined}
        aria-describedby={description ? descId : undefined}
        tabIndex={-1}
        className={clsx(
          "relative max-h-[92dvh] w-full outline-none",
          bare
            ? "max-sm:px-3 max-sm:pb-3"
            : "overflow-y-auto bg-surface shadow-modal rounded-t-[20px] px-6 pt-8 pb-6 sm:rounded-md sm:p-10",
          "transition-[opacity,transform] duration-[280ms] ease-out-soft",
          shown ? "translate-y-0 scale-100 opacity-100" : "translate-y-8 opacity-0 sm:translate-y-1 sm:scale-[0.97]",
          widths[width],
          className,
        )}
      >
        {(title || description) && (
          <header className={clsx("mb-8 flex flex-col items-center gap-1 text-center", !compact && "sm:mb-11")}>
            {title && (
              <h2 id={titleId} className="text-xl leading-7 font-medium text-ink sm:text-2xl sm:leading-8">
                {title}
              </h2>
            )}
            {description && (
              <p id={descId} className="text-sm leading-5 tracking-[0.25px] text-ink-2 sm:text-base sm:leading-6 sm:tracking-[0.5px]">
                {description}
              </p>
            )}
          </header>
        )}
        {children}
      </div>
    </div>,
    document.body,
  );
}
