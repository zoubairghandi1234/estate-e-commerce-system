import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({ page, totalPages, total, perPage, onChange, label }) {
  if (totalPages <= 1 && !label) return null;
  const from = total === 0 ? 0 : (page - 1) * perPage + 1;
  const to = Math.min(page * perPage, total);
  const pages = [];
  const start = Math.max(1, Math.min(page - 1, totalPages - 2));
  for (let index = start; index <= Math.min(totalPages, start + 2); index += 1) {
    pages.push(index);
  }

  return (
    <nav
      className="flex flex-col items-center justify-between gap-3 rounded-md border border-outline-variant bg-surface px-5 py-3.5 sm:flex-row"
      aria-label="Pagination"
    >
      <span className="font-body text-body-md tabular-nums text-on-surface-variant">
        {label || `Affichage ${from}–${to} sur ${total} résultats`}
      </span>
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        <button
          type="button"
          onClick={() => onChange(page - 1)}
          disabled={page <= 1}
          className="inline-flex items-center gap-1 rounded border border-outline-variant px-3 py-1.5 font-label text-label-md text-on-surface-variant transition-colors hover:bg-surface-container-low disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft size={14} aria-hidden="true" />
          <span className="hidden sm:inline">Précédent</span>
        </button>
        {pages.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => onChange(item)}
            aria-current={item === page ? 'page' : undefined}
            className={`min-w-[32px] rounded px-3 py-1.5 font-label text-label-md tabular-nums transition-colors ${
              item === page
                ? 'bg-primary text-on-primary'
                : 'border border-outline-variant text-on-surface hover:bg-surface-container-low'
            }`}
          >
            {item}
          </button>
        ))}
        <button
          type="button"
          onClick={() => onChange(page + 1)}
          disabled={page >= totalPages}
          className="inline-flex items-center gap-1 rounded border border-outline-variant px-3 py-1.5 font-label text-label-md text-on-surface transition-colors hover:bg-surface-container-low disabled:cursor-not-allowed disabled:opacity-40"
        >
          <span className="hidden sm:inline">Suivant</span>
          <ChevronRight size={14} aria-hidden="true" />
        </button>
      </div>
    </nav>
  );
}
