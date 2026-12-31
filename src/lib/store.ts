"use client";

import { useSyncExternalStore } from "react";

/**
 * Store kecil berbasis localStorage untuk data demo (tanpa backend).
 * - Aman SSR/hydration: server selalu memakai data awal (seed).
 * - Fallback memori bila localStorage diblokir.
 * - Snapshot di-cache per string mentah agar referensinya stabil.
 */
const registry: Array<{ reset: () => void }> = [];

export function createStore<T>(key: string, seed: T) {
  const fullKey = `simovis_data_v1_${key}`;
  const listeners = new Set<() => void>();
  let raw: string | null | undefined;
  let value: T = seed;
  let memory: string | null = null;

  const emit = () => listeners.forEach((l) => l());

  function read(): T {
    let stored: string | null;
    try {
      stored = window.localStorage.getItem(fullKey) ?? memory;
    } catch {
      stored = memory;
    }
    if (stored !== raw) {
      raw = stored;
      try {
        value = stored ? (JSON.parse(stored) as T) : seed;
      } catch {
        value = seed;
      }
    }
    return value;
  }

  function subscribe(cb: () => void) {
    listeners.add(cb);
    window.addEventListener("storage", cb);
    return () => {
      listeners.delete(cb);
      window.removeEventListener("storage", cb);
    };
  }

  function set(updater: T | ((prev: T) => T)) {
    const next = typeof updater === "function" ? (updater as (p: T) => T)(read()) : updater;
    const serialized = JSON.stringify(next);
    memory = serialized;
    try {
      window.localStorage.setItem(fullKey, serialized);
    } catch {
      /* diblokir: tetap tersimpan di memori */
    }
    emit();
  }

  function reset() {
    memory = null;
    try {
      window.localStorage.removeItem(fullKey);
    } catch {
      /* abaikan */
    }
    emit();
  }

  registry.push({ reset });

  return {
    /** Hook React: mengembalikan seed saat server/hydration. */
    use: () => useSyncExternalStore(subscribe, read, () => seed),
    get: read,
    set,
    reset,
  };
}

/** Kembalikan semua data demo ke kondisi awal. */
export function resetDemoData() {
  registry.forEach((s) => s.reset());
}
