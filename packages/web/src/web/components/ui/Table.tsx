interface Column<T> {
  key: string;
  header: string;
  render?: (row: T) => React.ReactNode;
}

interface TableProps<T> {
  columns: Column<T>[];
  data: T[];
  loading?: boolean;
  emptyText?: string;
}

export default function Table<T extends Record<string, any>>({ columns, data, loading, emptyText = "Nenhum registro encontrado" }: TableProps<T>) {
  return (
    <div className="rounded-xl border overflow-hidden" style={{ borderColor: "var(--border)" }}>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr style={{ background: "#F9FAFB", borderBottom: "1px solid var(--border)" }}>
              {columns.map(col => (
                <th key={col.key} className="px-4 py-3 text-left font-semibold text-xs uppercase tracking-wide"
                  style={{ color: "var(--text-muted)" }}>
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={columns.length} className="px-4 py-8 text-center" style={{ color: "var(--text-muted)" }}>
                  <div className="flex items-center justify-center gap-2">
                    <span className="w-4 h-4 border-2 border-green-600 border-t-transparent rounded-full animate-spin" />
                    Carregando...
                  </div>
                </td>
              </tr>
            ) : data.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-4 py-8 text-center text-sm" style={{ color: "var(--text-muted)" }}>
                  {emptyText}
                </td>
              </tr>
            ) : data.map((row, i) => (
              <tr key={i} className="border-t hover:bg-gray-50 transition-colors"
                style={{ borderColor: "var(--border)" }}>
                {columns.map(col => (
                  <td key={col.key} className="px-4 py-3" style={{ color: "var(--text)" }}>
                    {col.render ? col.render(row) : row[col.key] ?? "—"}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
