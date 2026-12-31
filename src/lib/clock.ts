"use client";

import { useSyncExternalStore } from "react";

/**
 * Jam bersama yang berdetak tiap `intervalMs`. Mengembalikan `null` saat server/hydration
 * sehingga HTML statis tidak berisi waktu build.
 */
export function useNow(intervalMs = 1000): Date | null {
  const tick = useSyncExternalStore(
    (cb) => {
      const id = setInterval(cb, intervalMs);
      return () => clearInterval(id);
    },
    () => Math.floor(Date.now() / intervalMs),
    () => 0,
  );
  return tick === 0 ? null : new Date(tick * intervalMs);
}
