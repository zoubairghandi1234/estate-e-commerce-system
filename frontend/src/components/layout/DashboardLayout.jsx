import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Menu, Search, X, LogOut, ExternalLink } from 'lucide-react';
import Logo from '../common/Logo';
import Avatar from '../common/Avatar';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

function isItemActive(pathname, item) {
  if (item.exact) return pathname === item.to;
  if (item.exclude && item.exclude.some((excluded) => pathname.startsWith(excluded))) return false;
  return pathname === item.to || pathname.startsWith(`${item.to}/`);
}

export default function DashboardLayout({
  title,
  roleLabel,
  navItems,
  actions,
  admin = false,
  topAction,
  contentClassName = 'max-w-6xl gap-8',
  children,
}) {
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    setDrawerOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    document.body.style.overflow = drawerOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [drawerOpen]);

  const handleLogout = () => {
    logout();
    toast('Vous êtes déconnecté.', 'info');
    navigate('/');
  };

  const roleText =
    user?.role === 'admin'
      ? 'Super Admin'
      : user?.role === 'owner'
        ? user?.jobTitle || 'Propriétaire vérifié'
        : `Client • ${user?.city || 'Casablanca'}`;

  const renderNav = (mobile = false) => (
    <>
      <div className="flex flex-col gap-1" role="navigation" aria-label="Menu du tableau de bord">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isItemActive(location.pathname, item);
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => mobile && setDrawerOpen(false)}
              className={`flex items-center justify-between gap-3 rounded px-3.5 py-2.5 font-label text-label-lg transition-colors ${
                active
                  ? 'bg-secondary text-on-secondary'
                  : 'text-primary-container hover:bg-surface/10 hover:text-on-primary'
              }`}
            >
              <span className="flex min-w-0 items-center gap-3">
                <Icon size={18} className="shrink-0" aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </span>
              {item.badge > 0 && (
                <span
                  className={`rounded-full px-2 py-0.5 font-label text-label-md tabular-nums ${
                    active ? 'bg-primary text-on-primary' : item.badgeClass || 'bg-warning text-on-warning'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </NavLink>
          );
        })}
      </div>
      <div className="mt-auto border-t border-on-primary/15 pt-4">
        <div className="flex flex-col gap-1">
          <Link
            to="/recherche"
            className="flex items-center gap-3 rounded px-3.5 py-2 font-label text-label-md text-primary-container transition-colors hover:bg-surface/10"
          >
            <Search size={16} aria-hidden="true" />
            Explorer les biens
          </Link>
          <Link
            to="/"
            className="flex items-center gap-3 rounded px-3.5 py-2 font-label text-label-md text-primary-container transition-colors hover:bg-surface/10"
          >
            <ExternalLink size={16} aria-hidden="true" />
            Voir le site public
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-3 rounded px-3.5 py-2 text-left font-label text-label-md text-primary-container transition-colors hover:bg-surface/10"
          >
            <LogOut size={16} aria-hidden="true" />
            Déconnexion
          </button>
        </div>
      </div>
    </>
  );

  return (
    <div className="flex min-h-screen bg-background">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col justify-between bg-primary p-6 text-on-primary lg:flex">
        <div className="flex flex-col gap-8">
          <Logo tone="dark" admin={admin} />
          {renderNav()}
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-outline-variant bg-surface px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Ouvrir le menu du tableau de bord"
              className="rounded border border-outline p-2 text-on-surface lg:hidden"
            >
              <Menu size={18} />
            </button>
            <h1 className="truncate font-headline text-headline-sm text-on-surface">{title}</h1>
          </div>
          <div className="flex shrink-0 items-center gap-3 sm:gap-4">
            {actions}
            <div className="flex items-center gap-2.5 border-l border-outline-variant pl-3 sm:pl-4">
              <Avatar src={user?.avatar} name={user?.name} size="md" />
              <div className="hidden sm:block">
                <p className="font-label text-label-md text-on-surface">{user?.name}</p>
                <p className="font-body text-label-md text-on-surface-variant">{roleText}</p>
              </div>
            </div>
          </div>
        </header>

        <main className={`mx-auto flex w-full flex-1 flex-col p-4 sm:p-6 ${contentClassName}`}>
          {children || <Outlet />}
        </main>
      </div>

      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu du tableau de bord">
          <button
            type="button"
            aria-label="Fermer le menu"
            className="absolute inset-0 bg-primary/50"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="relative flex h-full w-[min(300px,84vw)] flex-col overflow-y-auto bg-primary p-6 text-on-primary">
            <div className="mb-8 flex items-center justify-between">
              <Logo tone="dark" admin={admin} />
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Fermer le menu"
                className="rounded-full p-1.5 text-on-primary hover:bg-surface/10"
              >
                <X size={20} />
              </button>
            </div>
            {renderNav(true)}
            <p className="mt-6 font-body text-label-md text-primary-container/70">{roleLabel}</p>
          </div>
        </div>
      )}
    </div>
  );
}
