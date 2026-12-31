"use client";

import { useSyncExternalStore } from "react";

/**
 * Autentikasi DEMO (tanpa backend): username & password apa pun diterima asal tidak kosong.
 * Sesi hanya berupa penanda di localStorage — tidak ada token/rahasia.
 */
export const AUTH_KEY = "simovis_auth";

/** Persona yang tampil di header (mengikuti desain Figma). */
export const DEMO_USER = {
  name: "Dzakiya Hakima Adila",
  role: "Super Admin",
  avatarSrc: "/images/avatar-admin.jpg",
} as const;

export type CredentialErrors = { username?: string; password?: string };

export function validateCredentials(username: string, password: string): CredentialErrors {
  const errors: CredentialErrors = {};
  if (!username.trim()) errors.username = "Username wajib diisi";
  if (!password) errors.password = "Password wajib diisi";
  return errors;
}

// --- penyimpanan sesi (localStorage + fallback memori bila storage diblokir) ---
let memorySession: string | null = null;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

function readSession(): string | null {
  try {
    return window.localStorage.getItem(AUTH_KEY) ?? memorySession;
  } catch {
    return memorySession;
  }
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
}

export function getSession(): string | null {
  return typeof window === "undefined" ? null : readSession();
}

export function login(username: string) {
  const value = JSON.stringify({ username: username.trim(), at: Date.now() });
  memorySession = value;
  try {
    window.localStorage.setItem(AUTH_KEY, value);
  } catch {
    /* storage diblokir: sesi bertahan di memori selama tab terbuka */
  }
  emit();
}

export function logout() {
  memorySession = null;
  try {
    window.localStorage.removeItem(AUTH_KEY);
  } catch {
    /* abaikan */
  }
  emit();
}

export type AuthStatus = "loading" | "authenticated" | "anonymous";

/** `loading` selama server/hydration agar tidak ada kedipan redirect. */
export function useAuth(): { status: AuthStatus } {
  const session = useSyncExternalStore<string | null | undefined>(subscribe, readSession, () => undefined);
  if (session === undefined) return { status: "loading" };
  return { status: session ? "authenticated" : "anonymous" };
}
