import { Link, useLocation } from 'react-router-dom';
import Logo from '../common/Logo';

const FULL_NAV = [
  { to: '/acheter', label: 'Acheter un bien' },
  { to: '/louer', label: 'Louer un bien' },
  { to: '/deposer', label: 'Déposer une annonce' },
];

const SPACES = [
  { to: '/client', label: 'Espace Client' },
  { to: '/owner', label: 'Espace Propriétaire' },
  { to: '/admin', label: 'Administration' },
];

export default function PublicFooter() {
  const location = useLocation();
  const isHome = location.pathname === '/';

  if (!isHome) {
    return (
      <footer className="mt-12 border-t border-outline-variant bg-primary text-on-primary">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-8 sm:px-6">
          <Logo tone="dark" />
          <span className="font-body text-label-md text-primary-container">
            © 2026 MAROC IMMO — Tous droits réservés.
          </span>
        </div>
      </footer>
    );
  }

  return (
    <footer className="border-t border-outline-variant bg-primary text-on-primary">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-12 sm:px-6 md:grid-cols-4">
        <div className="flex flex-col gap-3">
          <Logo tone="dark" />
          <p className="font-body text-body-md text-primary-container">
            La référence immobilière moderne au Maroc : achat, location et gestion de biens vérifiés.
          </p>
        </div>
        <div className="flex flex-col gap-2">
          <h3 className="font-title text-title-md text-secondary">Navigation</h3>
          {FULL_NAV.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className="font-body text-body-md text-primary-container transition-colors hover:text-on-primary"
            >
              {link.label}
            </Link>
          ))}
        </div>
        <div className="flex flex-col gap-2">
          <h3 className="font-title text-title-md text-secondary">Espaces Utilisateurs</h3>
          {SPACES.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className="font-body text-body-md text-primary-container transition-colors hover:text-on-primary"
            >
              {link.label}
            </Link>
          ))}
        </div>
        <div className="flex flex-col gap-2">
          <h3 className="font-title text-title-md text-secondary">Contact</h3>
          <p className="font-body text-body-md text-primary-container">Boulevard d’Anfa, Casablanca</p>
          <p className="font-body text-body-md tabular-nums text-primary-container">+212 5 22 48 90 00</p>
          <p className="font-body text-body-md text-primary-container">contact@marocimmo.ma</p>
        </div>
      </div>
      <div className="border-t border-on-primary/15 py-4 text-center font-body text-label-md text-primary-container">
        © 2026 MAROC IMMO. Tous droits réservés.
      </div>
    </footer>
  );
}
