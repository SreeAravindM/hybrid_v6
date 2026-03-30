import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const ROWS_PER_PAGE = 8;

interface Column {
  key: string;
  label: string;
  align?: string;
  width?: string;
}

interface PaginatedTableProps<T> {
  data: T[];
  columns: Column[];
  renderRow: (item: T, idx: number) => React.ReactNode;
}

export function PaginatedTable<T>({
  data,
  columns,
  renderRow,
}: PaginatedTableProps<T>) {
  const [page, setPage] = useState(0);
  const totalPages = Math.max(1, Math.ceil(data.length / ROWS_PER_PAGE));
  const pageData = data.slice(page * ROWS_PER_PAGE, (page + 1) * ROWS_PER_PAGE);

  return (
    <div>
      <div className="overflow-auto">
        <table className="w-full text-xs table-fixed">
          <thead>
            <tr className="border-b border-border">
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={`py-2 px-3 text-[10px] uppercase tracking-wide font-medium text-muted-foreground bg-muted/30 ${col.align === "right" ? "text-right" : col.align === "center" ? "text-center" : "text-left"}`}
                  style={col.width ? { width: col.width } : undefined}
                >
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>{pageData.map((item, idx) => renderRow(item, idx))}</tbody>
        </table>
      </div>
      {totalPages > 1 && (
        <div className="flex items-center justify-end gap-2 pt-2 px-2">
          <span className="text-[10px] text-muted-foreground">
            {page * ROWS_PER_PAGE + 1}–{Math.min((page + 1) * ROWS_PER_PAGE, data.length)} of{" "}
            {data.length}
          </span>
          <button
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            disabled={page === 0}
            className="p-0.5 rounded hover:bg-muted disabled:opacity-30"
          >
            <ChevronLeft className="h-3.5 w-3.5 text-muted-foreground" />
          </button>
          <button
            onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
            disabled={page >= totalPages - 1}
            className="p-0.5 rounded hover:bg-muted disabled:opacity-30"
          >
            <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
          </button>
        </div>
      )}
    </div>
  );
}
