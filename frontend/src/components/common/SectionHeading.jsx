import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function SectionHeading({ title, description, action, actionLabel = 'Voir toutes les annonces', className = '' }) {
  return (
    <div className={`mb-8 flex flex-wrap items-end justify-between gap-4 ${className}`}>
      <div>
        <h2 className="font-headline text-headline-lg text-on-surface">{title}</h2>
        {description && <p className="mt-1 font-body text-body-md text-on-surface-variant">{description}</p>}
      </div>
      {action && (
        <Link
          to={action}
          className="inline-flex items-center gap-1.5 font-label text-label-lg text-primary hover:underline"
        >
          <span>{actionLabel}</span>
          <ArrowRight size={18} aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}
