import EmptyState from './EmptyState';

/**
 * Table shell used across dashboards. Columns are rendered with flexible
 * render functions while preserving the Stitch table styling (hairline
 * dividers, uppercase labels, hover rows and horizontal scroll on mobile).
 */
export default function DataTable({
  columns,
  rows,
  getRowKey = (row) => row.id,
  title,
  description,
  headerActions,
  emptyTitle = 'Aucun résultat',
  emptyDescription = 'Les éléments correspondants apparaîtront ici.',
  emptyAction,
  emptyIcon,
  rowClassName,
  loading = false,
  footer,
}) {
  return (
    <section className="overflow-hidden rounded-md border border-outline-variant bg-surface shadow-sm">
      {(title || headerActions) && (
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-outline-variant p-5">
          <div>
            {title && <h2 className="font-headline text-headline-sm text-on-surface">{title}</h2>}
            {description && <p className="mt-1 font-body text-body-md text-on-surface-variant">{description}</p>}
          </div>
          {headerActions}
        </div>
      )}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead className="border-b border-outline-variant bg-surface-container-low">
            <tr>
              {columns.map((column) => (
                <th key={column.key} scope="col" className={`table-head-cell ${column.headerClassName || ''}`}>
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant">
            {loading &&
              Array.from({ length: 4 }).map((_, index) => (
                <tr key={`skeleton-${index}`}>
                  {columns.map((column) => (
                    <td key={column.key} className="px-5 py-4">
                      <div className="h-4 w-full max-w-[140px] animate-pulse rounded bg-surface-container" />
                    </td>
                  ))}
                </tr>
              ))}
            {!loading && rows.length === 0 && (
              <tr>
                <td colSpan={columns.length} className="px-5 py-4">
                  <EmptyState compact icon={emptyIcon} title={emptyTitle} description={emptyDescription} action={emptyAction} />
                </td>
              </tr>
            )}
            {!loading &&
              rows.map((row) => (
                <tr
                  key={getRowKey(row)}
                  className={`transition-colors hover:bg-surface-container-low ${rowClassName ? rowClassName(row) : ''}`}
                >
                  {columns.map((column) => (
                    <td key={column.key} className={`table-cell ${column.className || ''}`}>
                      {column.render ? column.render(row) : row[column.key]}
                    </td>
                  ))}
                </tr>
              ))}
          </tbody>
        </table>
      </div>
      {footer && <div className="border-t border-outline-variant px-5 py-3">{footer}</div>}
    </section>
  );
}
