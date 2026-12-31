"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import type { ReactNode } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { Loader } from "@/components/layout/Loader";
import { DEMO_USER, logout, useAuth } from "@/lib/auth";

/** Semua halaman dashboard dilindungi: belum login → /login/. */
export default function DashboardLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { status } = useAuth();

  useEffect(() => {
    if (status === "anonymous") router.replace("/login/");
  }, [status, router]);

  if (status !== "authenticated") return <Loader />;

  return (
    <AppShell
      user={DEMO_USER}
      onLogout={() => {
        logout();
        router.replace("/login/");
      }}
    >
      {children}
    </AppShell>
  );
}
