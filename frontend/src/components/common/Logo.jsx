import { Link } from 'react-router-dom';
import { Building2 } from 'lucide-react';

export default function Logo({ tone = 'light', admin = false, to = '/', className = '', compact = false }) {
  const isDark = tone === 'dark';
  return (
    <Link to={to} className={`flex items-center gap-2.5 shrink-0 ${className}`} aria-label="MAROC IMMO — Accueil">
      <div
        className={`flex items-center justify-center rounded ${
          isDark ? 'bg-secondary text-on-secondary' : 'bg-primary text-secondary'
        } ${compact ? 'h-8 w-8' : 'h-9 w-9'}`}
      >
        {admin ? <Building2 size={compact ? 16 : 18} aria-hidden="true" /> : <Building2 size={compact ? 16 : 18} aria-hidden="true" />}
      </div>
      <span
        className={`font-headline tracking-tight ${compact ? 'text-headline-sm' : 'text-headline-sm'} ${
          isDark ? 'text-on-primary' : 'text-primary'
        }`}
      >
        MAROC <span className={isDark ? 'text-secondary' : 'text-on-secondary-container'}>{admin ? 'ADMIN' : 'IMMO'}</span>
      </span>
    </Link>
  );
}
