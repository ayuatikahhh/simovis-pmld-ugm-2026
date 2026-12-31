import { Menu } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";

type HeaderProps = {
  name: string;
  role: string;
  avatarSrc?: string;
  onMenuClick: () => void;
};

export function Header({ name, role, avatarSrc, onMenuClick }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-surface-container-high bg-surface/90 pr-4 pl-2 backdrop-blur-md sm:pr-8 lg:justify-end lg:bg-surface lg:pr-11 lg:backdrop-blur-none">
      <button
        type="button"
        onClick={onMenuClick}
        aria-label="Buka menu navigasi"
        className="flex size-11 items-center justify-center rounded-md text-ink transition-[background-color,transform] duration-200 ease-out-soft hover:bg-surface-container active:scale-95 lg:hidden"
      >
        <Menu size={24} strokeWidth={1.5} aria-hidden />
      </button>
      <div className="flex items-center gap-2">
        <div className="flex flex-col gap-0.5 text-right">
          <p className="text-sm leading-5 font-medium tracking-[0.1px] text-ink">{name}</p>
          <p className="text-xs leading-4 tracking-[0.4px] text-ink-2">{role}</p>
        </div>
        <Avatar name={name} src={avatarSrc} size={44} />
      </div>
    </header>
  );
}
