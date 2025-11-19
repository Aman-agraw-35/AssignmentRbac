import type { ReactNode } from "react";

type Column<T> = {
  key: keyof T;
  label: string;
  render?: (value: T[keyof T], row: T) => ReactNode;
  className?: string;
};

type Props<T extends Record<string, unknown>> = {
  columns: Column<T>[];
  rows: T[];
  emptyLabel?: string;
};

export default function DataTable<T extends Record<string, unknown>>({
  columns,
  rows,
  emptyLabel = "No records",
}: Props<T>) {
  if (rows.length === 0) {
    return (
      <div className="surface text-center text-muted text-sm">{emptyLabel}</div>
    );
  }
  return (
    <div className="overflow-hidden rounded-3xl border border-[color:rgb(var(--border))]">
      <table className="w-full border-collapse text-sm">
        <thead className="bg-[rgb(var(--border))]/40 text-left text-xs uppercase tracking-wide text-muted">
          <tr>
            {columns.map((column) => (
              <th key={String(column.key)} className="px-4 py-3">
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr
              key={index}
              className="border-t border-[color:rgb(var(--border))]/60 hover:bg-[rgb(var(--border))]/30"
            >
              {columns.map((column) => (
                <td key={String(column.key)} className="px-4 py-4">
                  {column.render
                    ? column.render(row[column.key], row)
                    : (row[column.key] as React.ReactNode)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

