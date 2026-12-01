import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Heart, LogOut, Menu, Search, X } from 'lucide-react';
import Logo from '../common/Logo';
import Avatar from '../common/Avatar';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { LANGUAGE_OPTIONS } from '../../utils/constants';

const NAV_LINKS = [
  { to: '/acheter', label: 'Acheter' },
  { to: '/louer', label: 'Louer' },
  { to: '/deposer', label: 'Déposer une annonce' },
];

export default function PublicNavbar() {
  const { user, logout, homePath } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [language, setLanguage] = useState('FR');

  useEffect(() => {
    setOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  const handleLogout = () => {
    logout();
    toast('Vous êtes déconnecté.', 'info');
    navigate('/');
  };

  const handleLanguage = (option) => {
    if (option === 'FR') {
      setLanguage('FR');
      return;
    }
    toast(`Interface bientôt disponible en ${option === 'AR' ? 'arabe' : 'anglais'}.`, 'info');
  };

  const roleLabel = user?.role === 'admin' ? 'Administration' : user?.role === 'owner' ? 'Espace propriétaire' : 'Espace client';

  return (
    <header className="sticky top-0 z-40 border-b border-outline-variant bg-surface">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Logo />

        <nav className="hidden items-center gap-6 lg:flex" aria-label="Navigation principale">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `font-label text-label-lg transition-colors ${
                  isActive ? 'border-b-2 border-secondary pb-0.5 text-primary' : 'text-on-surface hover:text-primary'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
          <Link
            to="/client/favorites"
            className="inline-flex items-center gap-1.5 font-label text-label-lg text-on-surface transition-colors hover:text-primary"
          >
            <Heart size={18} className="text-on-secondary-container" aria-hidden="true" />
            <span>Favoris</span>
          </Link>
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <div className="hidden items-center overflow-hidden rounded border border-outline-variant sm:flex" aria-label="Langue de l’interface">
            {LANGUAGE_OPTIONS.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => handleLanguage(option)}
                aria-pressed={language === option}
                className={`px-2.5 py-1 font-label text-label-md transition-colors ${
                  language === option
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface text-on-surface-variant hover:bg-surface-container-low'
                }`}
              >
                {option}
              </button>
            ))}
          </div>

          {user ? (
            <>
              <Link
                to={homePath}
                className="hidden items-center gap-2 rounded border border-outline bg-surface px-2.5 py-1.5 transition-colors hover:bg-primary-container sm:flex"
              >
                <Avatar src={user.avatar} name={user.name} size="xs" />
                <span className="hidden text-left md:block">
                  <span className="block font-label text-label-md leading-tight text-on-surface">{user.name.split(' ')[0]}</span>
                  <span className="block font-body text-[11px] leading-tight text-on-surface-variant">{roleLabel}</span>
                </span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                aria-label="Se déconnecter"
                title="Se déconnecter"
                className="hidden rounded border border-outline bg-surface p-2 text-on-surface-variant transition-colors hover:bg-surface-container-low hover:text-error sm:inline-flex"
              >
                <LogOut size={16} />
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="hidden rounded border border-outline bg-surface px-3.5 py-2 font-label text-label-lg text-primary transition-colors hover:bg-primary-container sm:inline-flex"
              >
                Se connecter
              </Link>
              <Link
                to="/register"
                className="hidden rounded bg-primary px-4 py-2 font-label text-label-lg text-on-primary transition-opacity hover:opacity-95 sm:inline-flex"
              >
                Créer un compte
              </Link>
            </>
          )}

          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Ouvrir le menu"
            className="inline-flex items-center justify-center rounded border border-outline p-2 text-on-surface lg:hidden"
          >
            <Menu size={20} />
          </button>
        </div>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu de navigation">
          <button
            type="button"
            aria-label="Fermer le menu"
            className="absolute inset-0 bg-primary/40"
            onClick={() => setOpen(false)}
          />
          <div className="relative ml-auto flex h-full w-[min(320px,88vw)] flex-col bg-surface shadow-xl">
            <div className="flex items-center justify-between border-b border-outline-variant p-4">
              <Logo />
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Fermer le menu"
                className="rounded-full p-1.5 text-on-surface-variant hover:bg-surface-container"
              >
                <X size={20} />
              </button>
            </div>
            <nav className="flex flex-1 flex-col gap-1 overflow-y-auto p-4" aria-label="Navigation mobile">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className="rounded px-3 py-2.5 font-label text-label-lg text-on-surface hover:bg-surface-container-low"
                >
                  {link.label}
                </Link>
              ))}
              <Link
                to="/client/favorites"
                className="flex items-center gap-2 rounded px-3 py-2.5 font-label text-label-lg text-on-surface hover:bg-surface-container-low"
              >
                <Heart size={18} className="text-on-secondary-container" aria-hidden="true" />
                Favoris
              </Link>
              <Link
                to="/recherche"
                className="flex items-center gap-2 rounded px-3 py-2.5 font-label text-label-lg text-on-surface hover:bg-surface-container-low"
              >
                <Search size={18} aria-hidden="true" />
                Toutes les annonces
              </Link>

              <div className="my-3 border-t border-outline-variant" />
              {user ? (
                <>
                  <Link
                    to={homePath}
                    className="flex items-center gap-2 rounded px-3 py-2.5 font-label text-label-lg text-primary hover:bg-primary-container"
                  >
                    <Avatar src={user.avatar} name={user.name} size="sm" />
                    {roleLabel}
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex items-center gap-2 rounded px-3 py-2.5 text-left font-label text-label-lg text-error hover:bg-error-container"
                  >
                    <LogOut size={18} aria-hidden="true" />
                    Déconnexion
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="rounded border border-outline px-3 py-2.5 text-center font-label text-label-lg text-primary hover:bg-primary-container"
                  >
                    Se connecter
                  </Link>
                  <Link
                    to="/register"
                    className="rounded bg-primary px-3 py-2.5 text-center font-label text-label-lg text-on-primary hover:opacity-95"
                  >
                    Créer un compte
                  </Link>
                </>
              )}
            </nav>
            <div className="border-t border-outline-variant p-4">
              <div className="flex items-center overflow-hidden rounded border border-outline-variant">
                {LANGUAGE_OPTIONS.map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => handleLanguage(option)}
                    className={`flex-1 px-2 py-1.5 font-label text-label-md ${
                      language === option ? 'bg-primary text-on-primary' : 'text-on-surface-variant'
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
