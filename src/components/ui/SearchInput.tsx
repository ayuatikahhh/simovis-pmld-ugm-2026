import clsx from "clsx";
import { Search } from "lucide-react";
import type { InputHTMLAttributes } from "react";

type SearchInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
  containerClassName?: string;
};

/** Search bar — Design System: idle (border #F7F5F8 + shadow) → active (ring 4px #56008429). */
export function SearchInput({ containerClassName, className, "aria-label": ariaLabel, ...rest }: SearchInputProps) {
  return (
    <label
      className={clsx(
        "flex h-11 w-full items-center gap-2 rounded-md border border-surface-container bg-surface px-4 py-1 shadow-xs",
        "transition-[border-color,box-shadow] duration-200 ease-out-soft",
        "focus-within:border-primary-container focus-within:shadow-[0_1px_2px_0_rgb(12_17_21/0.05),0_0_0_4px_#56008429]",
        containerClassName,
      )}
    >
      <Search size={20} strokeWidth={1.5} className="shrink-0 text-ink-2" aria-hidden />
      <input
        type="search"
        aria-label={ariaLabel ?? rest.placeholder}
        className={clsx(
          "h-full min-w-0 flex-1 bg-transparent text-sm tracking-[0.25px] text-ellipsis text-ink caret-primary outline-none placeholder:text-ink-3 focus-visible:outline-none",
          "[&::-webkit-search-cancel-button]:hidden",
          className,
        )}
        {...rest}
      />
    </label>
  );
}
