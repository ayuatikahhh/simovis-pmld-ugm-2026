"use client";

import clsx from "clsx";
import { LogOut } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { isActive, NAV_ITEMS } from "@/lib/nav";
import { Logo } from "./Logo";

type SidebarProps = {
  onLogout: () => void;
  /** Dipanggil saat item navigasi dipilih (untuk menutup drawer di mobile) */
  onNavigate?: () => void;
};

export function Sidebar({ onLogout, onNavigate }: SidebarProps) {
  const pathname = usePathname();

  return (
    <div className="flex h-full w-[260px] flex-col bg-surface px-[23px] pt-6 pb-9">
      <Link href="/monitoring/" onClick={onNavigate} className="ml-[3px] w-fit rounded-md">
        <Logo />
      </Link>

      <nav aria-label="Navigasi utama" className="mt-11 flex flex-col gap-2">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const active = isActive(pathname, href);
          return (
            <Link
              key={href}
              href={href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={clsx(
                "flex h-11 items-center gap-2.5 rounded-md border px-[15px] py-1 text-sm leading-5 font-medium tracking-[0.1px] whitespace-nowrap",
                "transition-[background-color,color,transform] duration-200 ease-out-soft active:scale-[0.98]",
                active
                  ? "border-primary-container bg-secondary text-primary"
                  : "border-transparent text-ink hover:bg-surface-container",
              )}
            >
              <Icon size={20} strokeWidth={1.5} aria-hidden className="shrink-0" />
              {label}
            </Link>
          );
        })}
      </nav>

      <button
        type="button"
        onClick={onLogout}
        className="mt-auto flex h-11 items-center justify-center gap-2.5 rounded-md px-4 py-1 text-sm leading-5 font-medium tracking-[0.1px] text-ink transition-[background-color,transform] duration-200 ease-out-soft hover:bg-danger-container active:scale-[0.98]"
      >
        <LogOut size={20} strokeWidth={1.5} aria-hidden className="text-danger" />
        Log Out
      </button>
    </div>
  );
}
