export default function LoadingState({ label = 'Chargement en cours…', className = '' }) {
  return (
    <div className={`flex flex-col items-center justify-center gap-3 px-6 py-16 ${className}`} role="status">
      <span className="h-8 w-8 animate-spin rounded-full border-2 border-surface-container-high border-t-primary" aria-hidden="true" />
      <span className="font-body text-body-md text-on-surface-variant">{label}</span>
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-6">
      <div className="h-8 w-52 animate-pulse rounded bg-surface-container" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="h-28 animate-pulse rounded-md bg-surface-container" />
        ))}
      </div>
      <div className="h-64 animate-pulse rounded-md bg-surface-container" />
    </div>
  );
}
