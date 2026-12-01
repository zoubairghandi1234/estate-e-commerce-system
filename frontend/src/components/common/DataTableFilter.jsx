export default function DataTableFilter({ value, onChange, options, label = 'Filtrer' }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={label}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          onClick={() => onChange(option.value)}
          aria-pressed={value === option.value}
          className={`rounded border px-3 py-1.5 font-label text-label-md transition-colors ${
            value === option.value
              ? 'border-primary bg-primary text-on-primary'
              : 'border-outline bg-surface text-on-surface-variant hover:bg-surface-container-low'
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
