import { Link, useLocation } from 'react-router-dom';
import {
  CalendarDays,
  Heart,
  History,
  LayoutDashboard,
  Mail,
  Search,
  Settings,
  User,
} from 'lucide-react';
import DashboardLayout from '../components/layout/DashboardLayout';

const TITLES = {
  '/client': 'Espace Client',
  '/client/favorites': 'Mes Favoris',
  '/client/inquiries': 'Mes Demandes',
  '/client/visits': 'Demandes de visite',
  '/client/recent': 'Consultés récemment',
  '/client/profile': 'Mon profil',
  '/client/settings': 'Paramètres',
};

const NAV_ITEMS = [
  { to: '/client', label: 'Aperçu', icon: LayoutDashboard, exact: true },
  { to: '/client/favorites', label: 'Mes favoris', icon: Heart },
  { to: '/client/inquiries', label: 'Mes demandes', icon: Mail },
  { to: '/client/visits', label: 'Demandes de visite', icon: CalendarDays },
  { to: '/client/recent', label: 'Consultés récemment', icon: History },
  { to: '/client/profile', label: 'Mon profil', icon: User },
  { to: '/client/settings', label: 'Paramètres', icon: Settings },
];

export default function ClientLayout() {
  const location = useLocation();
  const title = TITLES[location.pathname] || 'Espace Client';
  const actions = (
    <Link
      to="/recherche"
      className="hidden items-center gap-1.5 rounded bg-primary px-3.5 py-1.5 font-label text-label-md text-on-primary transition-opacity hover:opacity-95 sm:inline-flex"
    >
      <Search size={16} aria-hidden="true" />
      <span>Nouvelle recherche</span>
    </Link>
  );

  return (
    <DashboardLayout
      title={title}
      roleLabel="Espace Client"
      navItems={NAV_ITEMS}
      actions={actions}
      contentClassName="max-w-6xl gap-8"
    />
  );
}
