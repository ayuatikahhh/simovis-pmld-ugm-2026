"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { BrandHero } from "@/components/auth/BrandHero";
import { LoginForm } from "@/components/auth/LoginForm";
import { Logo } from "@/components/layout/Logo";
import { useToast } from "@/components/ui/Toast";
import "@/data/hooks"; // mendaftarkan store data demo agar bisa di-reset
import { useAuth } from "@/lib/auth";
import { resetDemoData } from "@/lib/store";

export default function LoginPage() {
  const router = useRouter();
  const { status } = useAuth();
  const toast = useToast();

  // Sudah login → langsung ke dashboard
  useEffect(() => {
    if (status === "authenticated") router.replace("/monitoring/");
  }, [status, router]);

  return (
    <main className="relative isolate min-h-dvh overflow-hidden bg-surface-container-low lg:grid lg:grid-cols-2">
      {/* Cahaya lembut di belakang ilustrasi (Ellipse 6 di Figma) */}
      <div
        aria-hidden
        className="pointer-events-none absolute top-[80%] left-[86.7%] -z-10 hidden aspect-[386/381] w-[25.5%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#e5b4ff] blur-[250px] lg:block"
      />
      <section className="flex min-h-dvh flex-col items-center justify-center gap-8 px-4 py-10 sm:px-8">
        <Logo className="lg:hidden" />
        <div className="relative w-full max-w-[403px] animate-rise-in rounded-2xl border border-outline bg-surface p-6 shadow-sm sm:p-10">
          <div className="flex flex-col gap-11">
            <header className="flex flex-col items-center gap-1 text-center">
              <h1 className="text-2xl leading-8 font-medium text-ink">Login</h1>
              <p className="text-sm leading-5 tracking-[0.25px] text-ink-2">
                Masuk untuk memantau kepatuhan APD di seluruh lini operasional.
              </p>
            </header>
            <LoginForm />
          </div>
          <div className="absolute inset-x-0 top-full mt-6 flex flex-col items-center gap-1 text-center">
            <p className="text-xs leading-4 tracking-[0.4px] text-ink-3">Demo portofolio · isi username &amp; password apa saja</p>
            <button
              type="button"
              onClick={() => {
                resetDemoData();
                toast.show("Data demo dikembalikan ke awal");
              }}
              className="rounded-xs px-1 text-xs leading-4 tracking-[0.4px] text-ink-2 underline underline-offset-2 transition-colors hover:text-primary"
            >
              Reset data demo
            </button>
          </div>
        </div>
      </section>

      <section className="hidden lg:block" aria-label="Tentang Simovis">
        <BrandHero />
      </section>
    </main>
  );
}
