import { History, MapPin, UserRound, Video } from "lucide-react";
import type { LucideIcon } from "lucide-react";

export type NavItem = { href: string; label: string; icon: LucideIcon };

export const NAV_ITEMS: NavItem[] = [
  { href: "/monitoring/", label: "Monitoring", icon: Video },
  { href: "/lokasi/", label: "Manajemen Lokasi", icon: MapPin },
  { href: "/user/", label: "Manajemen User", icon: UserRound },
  { href: "/pelanggaran/", label: "Riwayat Pelanggaran", icon: History },
];

/** Cocokkan rute aktif, termasuk sub-halaman (mis. /monitoring/detail/). */
export function isActive(pathname: string | null, href: string) {
  if (!pathname) return false;
  const norm = (p: string) => (p.endsWith("/") ? p : `${p}/`);
  return norm(pathname).startsWith(norm(href));
}
