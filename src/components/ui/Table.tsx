import clsx from "clsx";
import type { HTMLAttributes, TdHTMLAttributes, ThHTMLAttributes } from "react";

/** Tabel sesuai Figma: header 64px (#EBE8ED), baris 56px, sudut 12px. */
export function Table({ className, children, "aria-label": ariaLabel, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={clsx("overflow-hidden rounded-md bg-surface", className)} {...rest}>
      <div className="overflow-x-auto">
        <table aria-label={ariaLabel} className="w-full border-collapse text-sm tracking-[0.25px] text-[#0a0a0a]">{children}</table>
      </div>
    </div>
  );
}

export function THead({ children }: { children: React.ReactNode }) {
  return <thead className="bg-header-row">{children}</thead>;
}

export function Th({ className, align = "left", ...rest }: ThHTMLAttributes<HTMLTableCellElement> & { align?: "left" | "center" | "right" }) {
  return (
    <th
      scope="col"
      className={clsx(
        "h-16 px-2 text-sm font-medium first:pl-8 last:pr-8",
        align === "left" && "text-left",
        align === "center" && "text-center",
        align === "right" && "text-right",
        className,
      )}
      {...rest}
    />
  );
}

export function Tr({ className, ...rest }: HTMLAttributes<HTMLTableRowElement>) {
  return (
    <tr
      className={clsx(
        "border-b border-outline transition-colors duration-150 last:border-b-0 hover:bg-gray-100",
        className,
      )}
      {...rest}
    />
  );
}

export function Td({ className, align = "left", ...rest }: TdHTMLAttributes<HTMLTableCellElement> & { align?: "left" | "center" | "right" }) {
  return (
    <td
      className={clsx(
        "h-14 px-2 first:pl-8 last:pr-8",
        align === "left" && "text-left",
        align === "center" && "text-center",
        align === "right" && "text-right",
        className,
      )}
      {...rest}
    />
  );
}
