export default function StatCard({ label, value, hint, icon: Icon, accent = 'text-on-surface', className = '' }) {
  return (
    <article className={`rounded-md border border-outline-variant bg-surface p-4 ${className}`}>
      {Icon ? (
        <div className="flex items-center justify-between gap-2">
          <p className="font-label text-label-md text-on-surface-variant">{label}</p>
          <Icon size={18} className={accent === 'text-on-surface' ? 'text-secondary' : accent} aria-hidden="true" />
        </div>
      ) : (
        <p className="font-label text-label-md text-on-surface-variant">{label}</p>
      )}
      <p className={`mt-1 font-headline text-headline-md tabular-nums ${accent}`}>{value}</p>
      {hint && <span className="mt-1 block font-label text-label-md text-on-surface-variant">{hint}</span>}
    </article>
  );
}
