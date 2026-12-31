import { Folder } from "lucide-react";
import type { ReactNode } from "react";

type EmptyStateProps = { title: string; description?: string; icon?: ReactNode };

/** Keadaan kosong (Figma › "Belum Ada Lokasi Terdaftar"). */
export function EmptyState({ title, description, icon }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-3 px-6 py-12 text-center animate-fade-in" role="status">
      <span className="flex size-8 items-center justify-center rounded-xs bg-surface-container text-ink">
        {icon ?? <Folder size={20} strokeWidth={1.5} aria-hidden />}
      </span>
      <div className="flex flex-col gap-1">
        <p className="text-sm leading-5 font-medium tracking-[0.25px] text-ink">{title}</p>
        {description && <p className="max-w-[560px] text-xs leading-4 tracking-[0.4px] text-ink-2">{description}</p>}
      </div>
    </div>
  );
}
