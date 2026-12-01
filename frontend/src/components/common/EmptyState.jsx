import { SearchX } from 'lucide-react';

export default function EmptyState({ icon: Icon = SearchX, title, description, action, compact = false }) {
  return (
    <div className={`flex flex-col items-center justify-center text-center ${compact ? 'px-4 py-10' : 'px-6 py-16'}`}>
      <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary-container text-primary">
        <Icon size={26} aria-hidden="true" />
      </span>
      <h3 className="font-headline text-headline-sm text-on-surface">{title}</h3>
      {description && (
        <p className="mt-1 max-w-md font-body text-body-md text-on-surface-variant">{description}</p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
