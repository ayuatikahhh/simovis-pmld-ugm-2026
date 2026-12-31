"use client";

import clsx from "clsx";
import { useCallback, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Header } from "./Header";
import { Sidebar } from "./Sidebar";

type AppShellProps = {
  children: ReactNode;
  user: { name: string; role: string; avatarSrc?: string };
  onLogout: () => void;
};

const DRAWER_MS = 300;

/**
 * Kerangka dashboard: sidebar tetap di desktop (>=1024px),
 * drawer geser di tablet/mobile.
 */
export function AppShell({ children, user, onLogout }: AppShellProps) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [shown, setShown] = useState(false);

  const openDrawer = useCallback(() => {
    setMounted(true);
    requestAnimationFrame(() => setShown(true));
    setOpen(true);
  }, []);

  const closeDrawer = useCallback(() => {
    setShown(false);
    setOpen(false);
    setTimeout(() => setMounted(false), DRAWER_MS);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeDrawer();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, closeDrawer]);

  return (
    <div className="min-h-dvh bg-surface-container">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[260px] lg:block">
        <Sidebar onLogout={onLogout} />
      </aside>

      {mounted && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu navigasi">
          <div
            aria-hidden
            onClick={closeDrawer}
            className={clsx(
              "absolute inset-0 bg-[#262626a6] backdrop-blur-[2px] transition-opacity duration-300 ease-out-soft",
              shown ? "opacity-100" : "opacity-0",
            )}
          />
          <div
            className={clsx(
              "absolute inset-y-0 left-0 shadow-modal transition-transform duration-300 ease-out-soft",
              shown ? "translate-x-0" : "-translate-x-full",
            )}
          >
            <Sidebar onLogout={onLogout} onNavigate={closeDrawer} />
          </div>
        </div>
      )}

      <div className="lg:pl-[260px]">
        <Header name={user.name} role={user.role} avatarSrc={user.avatarSrc} onMenuClick={openDrawer} />
        <main className="px-4 pt-6 pb-12 sm:px-8 lg:px-9 lg:pt-9">{children}</main>
      </div>
    </div>
  );
}
