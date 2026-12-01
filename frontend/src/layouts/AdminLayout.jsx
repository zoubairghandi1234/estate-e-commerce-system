import { Link, useLocation } from 'react-router-dom';
import {
  Building2,
  LayoutGrid,
  ClipboardCheck,
  Flag,
  LayoutDashboard,
  Mail,
  MapPin,
  Settings,
  UserCheck,
  UserRound,
  Users,
} from 'lucide-react';
import DashboardLayout from '../components/layout/DashboardLayout';
import { useData } from '../context/DataContext';

const TITLES = {
  '/admin': "Vue d'ensemble Plateforme",
  '/admin/properties/pending': 'Modération & Validation des Annonces',
  '/admin/properties': 'Gestion Globale — Biens',
  '/admin/users': 'Gestion des utilisateurs',
  '/admin/owners': 'Gestion des propriétaires',
  '/admin/clients': 'Gestion des clients',
  '/admin/categories': 'Catégories & Villes',
  '/admin/cities': 'Villes du Royaume',
  '/admin/inquiries': 'Demandes clients',
  '/admin/reports': 'Signalements',
  '/admin/settings': 'Paramètres de la plateforme',
};

export default function AdminLayout() {
  const location = useLocation();
  const { properties, reports } = useData();
  const pending = properties.filter((property) => property.status === 'pending').length;
  const openReports = reports.filter((report) => report.status === 'open').length;
  const title = location.pathname.includes('/review')
    ? "Examen de l'annonce"
    : TITLES[location.pathname] || 'Administration';

  const navItems = [
    { to: '/admin', label: 'Tableau de bord', icon: LayoutDashboard, exact: true },
    {
      to: '/admin/properties/pending',
      label: 'Validation',
      icon: ClipboardCheck,
      badge: pending,
      badgeClass: 'bg-warning text-on-warning',
    },
    { to: '/admin/properties', label: 'Tous les biens', icon: Building2, exact: true },
    { to: '/admin/users', label: 'Utilisateurs', icon: Users },
    { to: '/admin/owners', label: 'Propriétaires', icon: UserCheck },
    { to: '/admin/clients', label: 'Clients', icon: UserRound },
    { to: '/admin/categories', label: 'Catégories', icon: LayoutGrid },
    { to: '/admin/cities', label: 'Villes', icon: MapPin },
    { to: '/admin/inquiries', label: 'Demandes', icon: Mail },
    { to: '/admin/reports', label: 'Signalements', icon: Flag, badge: openReports, badgeClass: 'bg-error text-on-error' },
    { to: '/admin/settings', label: 'Paramètres', icon: Settings },
  ];

  const actions = !location.pathname.startsWith('/admin/properties') ? (
    <Link
      to="/admin/properties/pending"
      className="inline-flex items-center gap-1.5 rounded bg-primary px-3.5 py-1.5 font-label text-label-md text-on-primary transition-opacity hover:opacity-95"
    >
      <ClipboardCheck size={16} aria-hidden="true" />
      <span>
        Modérer{pending > 0 ? ` (${pending})` : ''}
      </span>
    </Link>
  ) : null;

  return (
    <DashboardLayout
      title={title}
      roleLabel="Administration"
      navItems={navItems}
      actions={actions}
      admin
      contentClassName="max-w-6xl gap-8"
    />
  );
}
