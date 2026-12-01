import { Link, useLocation } from 'react-router-dom';
import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  FileWarning,
  Home,
  LayoutDashboard,
  MessageSquare,
  Plus,
  Settings,
  User,
} from 'lucide-react';
import DashboardLayout from '../components/layout/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';

const TITLES = {
  '/owner': 'Espace Propriétaire',
  '/owner/properties': 'Mes Annonces Immobilières',
  '/owner/properties/new': 'Publier une nouvelle annonce',
  '/owner/pending': 'Annonces en attente',
  '/owner/published': 'Annonces publiées',
  '/owner/rejected': 'Annonces rejetées',
  '/owner/inquiries': 'Demandes Clients Reçues',
  '/owner/visits': 'Demandes de visite',
  '/owner/profile': 'Mon profil',
  '/owner/settings': 'Paramètres',
};

export default function OwnerLayout() {
  const { user } = useAuth();
  const { properties } = useData();
  const location = useLocation();
  const own = properties.filter((property) => property.ownerId === user?.id);
  const pending = own.filter((property) => property.status === 'pending').length;
  const rejected = own.filter((property) => property.status === 'rejected').length;
  const isWizard = location.pathname === '/owner/properties/new' || location.pathname.endsWith('/edit');
  const title =
    TITLES[location.pathname] ||
    (location.pathname.endsWith('/edit') ? "Modifier l'annonce" : 'Espace Propriétaire');

  const navItems = [
    { to: '/owner', label: 'Aperçu', icon: LayoutDashboard, exact: true },
    { to: '/owner/properties', label: 'Mes annonces', icon: Home, exact: true },
    { to: '/owner/properties/new', label: 'Ajouter un bien', icon: Plus, exact: true },
    { to: '/owner/pending', label: 'En attente', icon: Clock3, badge: pending, badgeClass: 'bg-warning text-on-warning' },
    { to: '/owner/published', label: 'Publiées', icon: CheckCircle2 },
    { to: '/owner/rejected', label: 'Rejetées', icon: FileWarning, badge: rejected, badgeClass: 'bg-error text-on-error' },
    { to: '/owner/inquiries', label: 'Demandes clients', icon: MessageSquare },
    { to: '/owner/visits', label: 'Demandes de visite', icon: CalendarDays },
    { to: '/owner/profile', label: 'Mon profil', icon: User },
    { to: '/owner/settings', label: 'Paramètres', icon: Settings },
  ];

  const actions = !isWizard ? (
    <Link
      to="/owner/properties/new"
      className="inline-flex items-center gap-1.5 rounded bg-secondary px-4 py-2 font-label text-label-md text-on-secondary transition-opacity hover:opacity-95"
    >
      <Plus size={16} aria-hidden="true" />
      <span className="hidden sm:inline">Ajouter un bien</span>
      <span className="sm:hidden">Ajouter</span>
    </Link>
  ) : null;

  return (
    <DashboardLayout
      title={title}
      roleLabel="Espace Propriétaire"
      navItems={navItems}
      actions={actions}
      contentClassName={isWizard ? 'max-w-4xl gap-6' : 'max-w-6xl gap-8'}
    />
  );
}
