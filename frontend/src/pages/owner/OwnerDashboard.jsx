import { Link } from 'react-router-dom';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { ArrowRight, CalendarDays, CheckCircle2, Clock3, Eye, FileWarning, Home, Mail, Plus } from 'lucide-react';
import StatCard from '../../components/common/StatCard';
import StatusBadge from '../../components/common/StatusBadge';
import EmptyState from '../../components/common/EmptyState';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { formatDate, formatNumber, formatPrice } from '../../utils/format';
import PropertyThumb from '../../components/properties/PropertyThumb';

export default function OwnerDashboard() {
  const { user } = useAuth();
  const { properties, inquiries, visits, getUser } = useData();
  const own = properties.filter((property) => property.ownerId === user?.id);
  const ownInquiries = inquiries.filter((inquiry) => inquiry.ownerId === user?.id);
  const ownVisits = visits.filter((visit) => visit.ownerId === user?.id);
  const totalViews = own.reduce((sum, property) => sum + (property.views || 0), 0);
  const pending = own.filter((property) => property.status === 'pending').length;
  const published = own.filter((property) => property.status === 'published').length;
  const rejected = own.filter((property) => property.status === 'rejected').length;
  const newInquiries = ownInquiries.filter((inquiry) => inquiry.status === 'sent').length;
  const pendingVisits = ownVisits.filter((visit) => visit.status === 'pending').length;

  const week = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
  const chartData = week.map((day, index) => ({
    day,
    views: Math.max(4, Math.round((totalViews / 16) * [0.62, 0.84, 1.12, 0.74, 1.28, 1.05, 0.78][index])),
  }));

  const recentProperties = [...own].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 4);

  const activities = [
    ...ownInquiries.slice(0, 2).map((inquiry) => ({
      id: `inquiry-${inquiry.id}`,
      icon: Mail,
      tone: 'text-primary',
      title: `Nouvelle demande de ${inquiry.clientName}`,
      text: `${formatDate(inquiry.createdAt)} • ${properties.find((property) => property.id === inquiry.propertyId)?.city || ''}`,
    })),
    ...ownVisits.slice(0, 2).map((visit) => ({
      id: `visit-${visit.id}`,
      icon: CalendarDays,
      tone: 'text-success',
      title: `Visite ${visit.status === 'pending' ? 'demandée' : visit.status === 'confirmed' ? 'confirmée' : 'enregistrée'} par ${visit.clientName}`,
      text: `${formatDate(visit.date)} • ${visit.time}`,
    })),
  ].slice(0, 4);

  return (
    <>
      <section className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
        <StatCard label="Total biens" value={own.length} icon={Home} />
        <StatCard label="Publiées" value={published} accent="text-success" icon={CheckCircle2} />
        <StatCard label="En attente" value={pending} accent="text-warning" icon={Clock3} />
        <StatCard label="Rejetées" value={rejected} accent="text-error" icon={FileWarning} />
        <StatCard label="Demandes" value={ownInquiries.length} accent="text-primary" icon={Mail} hint={newInquiries ? `${newInquiries} nouvelle(s)` : undefined} />
        <StatCard label="Vues (30j)" value={formatNumber(totalViews)} icon={Eye} />
      </section>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <article className="rounded-md border border-outline-variant bg-surface p-6 lg:col-span-2">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-headline text-headline-sm text-on-surface">Performance des annonces</h2>
              <p className="font-body text-body-md text-on-surface-variant">Vues hebdomadaires cumulées de vos biens.</p>
            </div>
            <span className="font-label text-label-md text-success">+18% vs mois dernier</span>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <CartesianGrid stroke="#E0E2EB" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#545F72' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#788397' }} axisLine={false} tickLine={false} />
                <Tooltip
                  cursor={{ fill: '#EBF1FF' }}
                  contentStyle={{ borderRadius: 8, border: '1px solid #E0E2EB', fontFamily: 'Instrument Sans', fontSize: 13 }}
                  formatter={(value) => [`${formatNumber(value)} vues`, 'Vues']}
                />
                <Bar dataKey="views" fill="#142B4A" radius={[4, 4, 0, 0]} maxBarSize={42} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="rounded-md border border-outline-variant bg-surface p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-headline text-headline-sm text-on-surface">Activité récente</h2>
            <Link to="/owner/inquiries" className="font-label text-label-md text-primary hover:underline">Tout voir</Link>
          </div>
          {activities.length ? (
            <div className="flex flex-col gap-4">
              {activities.map((activity) => {
                const Icon = activity.icon;
                return (
                  <div key={activity.id} className="flex items-start gap-3">
                    <Icon size={18} className={`mt-0.5 shrink-0 ${activity.tone}`} aria-hidden="true" />
                    <div>
                      <p className="font-label text-label-md text-on-surface">{activity.title}</p>
                      <p className="font-body text-label-md text-on-surface-variant">{activity.text}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="font-body text-body-md text-on-surface-variant">Aucune activité récente.</p>
          )}
          <div className="mt-5 flex flex-col gap-2 border-t border-outline-variant pt-4">
            {pendingVisits > 0 && (
              <Link to="/owner/visits" className="flex items-center justify-between rounded bg-warning-container px-3 py-2 font-label text-label-md text-on-warning-container">
                <span>{pendingVisits} visite(s) à confirmer</span>
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
            )}
            {pending > 0 && (
              <Link to="/owner/pending" className="flex items-center justify-between rounded bg-primary-container px-3 py-2 font-label text-label-md text-on-primary-container">
                <span>{pending} annonce(s) en validation</span>
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
            )}
          </div>
        </article>
      </section>

      {rejected > 0 && (
        <section className="flex flex-wrap items-center justify-between gap-4 rounded-md border border-error/40 bg-error-container/40 p-5">
          <div>
            <p className="font-label text-label-md text-on-error-container">Action requise</p>
            <p className="font-body text-body-md text-on-error-container">
              {rejected} annonce(s) rejetée(s) nécessitent des corrections avant nouvelle soumission.
            </p>
          </div>
          <Link to="/owner/rejected" className="rounded border border-error px-4 py-2 font-label text-label-md text-error hover:bg-error hover:text-on-error">
            Voir les annonces rejetées
          </Link>
        </section>
      )}

      <section className="overflow-hidden rounded-md border border-outline-variant bg-surface">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-outline-variant p-5">
          <h2 className="font-headline text-headline-sm text-on-surface">Mes dernières annonces</h2>
          <Link to="/owner/properties" className="inline-flex items-center gap-1 font-label text-label-md text-primary hover:underline">
            Toutes mes annonces <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>
        {recentProperties.length ? (
          <ul className="divide-y divide-outline-variant">
            {recentProperties.map((property) => (
              <li key={property.id} className="flex flex-wrap items-center justify-between gap-3 p-4 hover:bg-surface-container-low">
                <div className="flex min-w-0 items-center gap-3">
                  <PropertyThumb src={property.images?.[0]} />
                  <div className="min-w-0">
                    <Link to={`/properties/${property.id}`} className="block truncate font-title text-title-md text-on-surface hover:text-primary">
                      {property.title}
                    </Link>
                    <p className="font-body text-label-md text-on-surface-variant">
                      {property.city} • {formatPrice(property)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge status={property.status} />
                  <Link to={`/owner/properties/${property.id}/edit`} className="font-label text-label-md text-primary hover:underline">
                    Modifier
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState compact icon={Home} title="Aucune annonce" description="Publiez votre premier bien pour suivre ses performances ici." action={<Link to="/owner/properties/new" className="btn-primary"><Plus size={16} aria-hidden="true" /> Ajouter un bien</Link>} />
        )}
      </section>
    </>
  );
}
