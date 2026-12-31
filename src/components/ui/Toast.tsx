"use client";

import clsx from "clsx";
import { CircleCheck, CircleAlert } from "lucide-react";
import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";

type ToastKind = "success" | "error";
type ToastItem = { id: number; message: string; kind: ToastKind; leaving: boolean };
type ToastApi = { show: (message: string, kind?: ToastKind) => void };

const ToastContext = createContext<ToastApi>({ show: () => {} });
export const useToast = () => useContext(ToastContext);

const VISIBLE_MS = 3200;
const LEAVE_MS = 220;

/** Notifikasi singkat di bawah layar (umpan balik aksi). */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const nextId = useRef(1);

  const show = useCallback((message: string, kind: ToastKind = "success") => {
    const id = nextId.current++;
    setItems((prev) => [...prev.slice(-2), { id, message, kind, leaving: false }]);
    setTimeout(() => setItems((prev) => prev.map((t) => (t.id === id ? { ...t, leaving: true } : t))), VISIBLE_MS);
    setTimeout(() => setItems((prev) => prev.filter((t) => t.id !== id)), VISIBLE_MS + LEAVE_MS);
  }, []);

  const api = useMemo(() => ({ show }), [show]);

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-6 z-[60] flex flex-col items-center gap-2 px-4"
      >
        {items.map((t) => (
          <div
            key={t.id}
            role="status"
            className={clsx(
              "pointer-events-auto flex max-w-[420px] items-center gap-2 rounded-md bg-ink px-4 py-3 text-sm leading-5 tracking-[0.1px] text-white shadow-modal",
              "transition-[opacity,transform] duration-200 ease-out-soft",
              t.leaving ? "translate-y-2 opacity-0" : "animate-rise-in",
            )}
          >
            {t.kind === "success" ? (
              <CircleCheck size={18} strokeWidth={1.75} className="shrink-0 text-[#7ee2a8]" aria-hidden />
            ) : (
              <CircleAlert size={18} strokeWidth={1.75} className="shrink-0 text-[#ff9d9d]" aria-hidden />
            )}
            {t.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
