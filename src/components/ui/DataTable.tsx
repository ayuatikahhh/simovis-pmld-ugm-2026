import clsx from "clsx";
import type { ReactNode } from "react";
import { Table, Td, Th, THead, Tr } from "./Table";

export type Column<T> = {
  key: string;
  header: string;
  cell: (row: T) => ReactNode;
  align?: "left" | "center" | "right";
  /** Kelas lebar kolom pada tampilan tabel, mis. "w-[200px]" */
  width?: string;
  /** Peran pada tampilan kartu (mobile). Default "field". */
  mobile?: "title" | "field" | "actions";
};

type DataTableProps<T> = {
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  /** Konten saat tidak ada baris (mis. <EmptyState />) */
  empty: ReactNode;
  caption: string;
  className?: string;
};

/**
 * Tabel responsif: tabel penuh di layar ≥768px, daftar kartu di bawahnya.
 * Header tetap tampil saat kosong (sesuai Figma).
 */
export function DataTable<T>({ columns, rows, rowKey, empty, caption, className }: DataTableProps<T>) {
  const title = columns.find((c) => c.mobile === "title") ?? columns[0];
  const actions = columns.filter((c) => c.mobile === "actions");
  const fields = columns.filter((c) => c !== title && c.mobile !== "actions");

  return (
    <div className={className}>
      {/* Desktop / tablet */}
      <Table className="hidden md:block" aria-label={caption}>
        <THead>
          <tr>
            {columns.map((c) => (
              <Th key={c.key} align={c.align} className={c.width}>
                {c.header}
              </Th>
            ))}
          </tr>
        </THead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length}>{empty}</td>
            </tr>
          ) : (
            rows.map((row) => (
              <Tr key={rowKey(row)}>
                {columns.map((c) => (
                  <Td key={c.key} align={c.align} className={c.width}>
                    {c.cell(row)}
                  </Td>
                ))}
              </Tr>
            ))
          )}
        </tbody>
      </Table>

      {/* Mobile: kartu per baris */}
      <div className="rounded-md bg-surface md:hidden" role="list" aria-label={caption}>
        {rows.length === 0 ? (
          empty
        ) : (
          rows.map((row) => (
            <div
              key={rowKey(row)}
              role="listitem"
              className="flex flex-col gap-3 border-b border-outline p-4 last:border-b-0"
            >
              <div className="text-sm leading-5 font-medium tracking-[0.25px] text-[#0a0a0a]">{title.cell(row)}</div>
              {fields.length > 0 && (
                <dl className="flex flex-col gap-1.5">
                  {fields.map((c) => (
                    <div key={c.key} className="flex items-baseline justify-between gap-4 text-sm leading-5">
                      <dt className="shrink-0 text-xs leading-4 tracking-[0.4px] text-ink-2">{c.header}</dt>
                      <dd className={clsx("min-w-0 text-right text-[#0a0a0a]")}>{c.cell(row)}</dd>
                    </div>
                  ))}
                </dl>
              )}
              {actions.length > 0 && (
                <div className="flex flex-wrap items-center justify-end gap-2">{actions.map((c) => <span key={c.key}>{c.cell(row)}</span>)}</div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
