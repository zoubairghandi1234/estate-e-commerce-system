import { Link } from 'react-router-dom';
import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { AlertTriangle, ArrowRight, Building2, CheckCircle2, ClipboardCheck, Clock3, Eye, Mail, UserCheck, UserRound, Users } from 'lucide-react';
import StatCard from '../../components/common/StatCard';
import StatusBadge from '../../components/common/StatusBadge';
import { useData } from '../../context/DataContext';
import { formatDate, formatNumber, formatPrice } from '../../utils/format';
import PropertyThumb from '../../components/properties/PropertyThumb';

export default function AdminDashboard() {
  const { properties, users, inquiries, visits, reports, getUser } = useData();
  const published = properties.filter((property) => property.status === 'published');
  const pending = properties.filter((property) => property.status === 'pending');
  const rejected = properties.filter((property) => property.status === 'rejected');
  const owners = users.filter((user) => user.role === 'owner');
  const clients = users.filter((user) => user.role === 'client');
  const totalViews = properties.reduce((sum, property) => sum + (property.views || 0), 0);

  const cityDistribution = [...new Set(properties.map((property) => property.city))]
    .map((city) => ({
      name: city,
      count: published.filter((property) => property.city === city).length,
    }))
    .filter((item) => item.count > 0)
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);
  const maxCity = Math.max(1, ...cityDistribution.map((item) => item.count));

  const transactionSplit = [
    { name: 'Achat', value: published.filter((property) => property.transaction === 'sale').length, color: '#142B4A' },
    { name: 'Location', value: published.filter((property) => property.transaction === 'rent').length, color: '#C89B55' },
  ];

  const latest = [...properties]
    .filter((property) => ['pending', 'rejected', 'changes_requested'].includes(property.status))
    .sort((a, b) => new Date(b.submittedAt || b.createdAt) - new Date(a.submittedAt || a.createdAt))
    .slice(0, 4);

  const openReports = reports.filter((report) => report.status === 'open');

  return (
    <>
      <section className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <StatCard label="Utilisateurs totaux" value={formatNumber(users.length)} icon={Users} />
        <StatCard label="Propriétaires" value={formatNumber(owners.length)} accent="text-primary" icon={UserCheck} />
        <StatCard label="Clients inscrits" value={formatNumber(clients.length)} accent="text-primary" icon={UserRound} />
        <StatCard label="Total annonces" value={formatNumber(properties.length)} icon={Building2} />
        <StatCard label="Publiées" value={formatNumber(published.length)} accent="text-success" icon={CheckCircle2} />
        <StatCard label="En attente" value={formatNumber(pending.length)} accent="text-warning" icon={Clock3} hint={pending.length ? 'À modérer aujourd’hui' : 'File vide'} />
        <StatCard label="Rejetées (30j)" value={formatNumber(rejected.length)} accent="text-error" icon={AlertTriangle} />
        <StatCard label="Demandes clients" value={formatNumber(inquiries.length)} accent="text-on-secondary-container" icon={Mail} hint={`${formatNumber(totalViews)} vues cumulées`} />
      </section>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <article className="rounded-md border border-outline-variant bg-surface p-6">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h2 className="font-headline text-headline-sm text-on-surface">Répartition des biens par ville</h2>
              <p className="font-body text-body-md text-on-surface-variant">Annonces publiées sur la plateforme.</p>
            </div>
            <Link to="/admin/cities" className="font-label text-label-md text-primary hover:underline">Gérer</Link>
          </div>
          <div className="flex flex-col gap-3">
            {cityDistribution.map((item, index) => (
              <div key={item.name}>
                <div className="mb-1 flex justify-between font-label text-label-md">
                  <span>{item.name}</span>
                  <span className="tabular-nums text-on-surface-variant">{item.count} ({Math.round((item.count / Math.max(published.length, 1)) * 100)}%)</span>
                </div>
                <div className="h-2.5 rounded-full bg-surface-container">
                  <div
                    className="h-2.5 rounded-full"
                    style={{
                      width: `${Math.round((item.count / maxCity) * 100)}%`,
                      backgroundColor: ['#142B4A', '#C89B55', '#3E5A7D', '#168A5B', '#E69A24', '#545F72'][index % 6],
                    }}
                  />
                </div>
              </div>
            ))}
            {cityDistribution.length === 0 && <p className="font-body text-body-md text-on-surface-variant">Aucune annonce publiée.</p>}
          </div>
        </article>

        <article className="rounded-md border border-outline-variant bg-surface p-6">
          <h2 className="font-headline text-headline-sm text-on-surface">Répartition par transaction</h2>
          <p className="font-body text-body-md text-on-surface-variant">Sur les annonces actuellement publiées.</p>
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={transactionSplit} dataKey="value" nameKey="name" innerRadius={42} outerRadius={68} paddingAngle={3}>
                  {transactionSplit.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #E0E2EB', fontFamily: 'Instrument Sans', fontSize: 13 }} formatter={(value, name) => [`${value} annonces`, name]} />
                <Legend wrapperStyle={{ fontFamily: 'Instrument Sans', fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-3 border-t border-outline-variant pt-3">
            <div>
              <p className="font-label text-label-md text-on-surface-variant">Vues cumulées</p>
              <p className="font-headline text-headline-sm tabular-nums text-on-surface">{formatNumber(totalViews)}</p>
            </div>
            <div>
              <p className="font-label text-label-md text-on-surface-variant">Visites planifiées</p>
              <p className="font-headline text-headline-sm tabular-nums text-on-surface">{visits.length}</p>
            </div>
          </div>
        </article>
      </section>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <article className="rounded-md border border-outline-variant bg-surface p-6 lg:col-span-2">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="font-headline text-headline-sm text-on-surface">File de modération</h2>
            <Link to="/admin/properties/pending" className="inline-flex items-center gap-1 font-label text-label-md text-primary hover:underline">
              Ouvrir la file <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>
          {latest.length ? (
            <ul className="divide-y divide-outline-variant">
              {latest.map((property) => (
                <li key={property.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <PropertyThumb src={property.images?.[0]} />
                    <div className="min-w-0">
                      <p className="truncate font-title text-title-md text-on-surface">{property.title}</p>
                      <p className="font-body text-label-md text-on-surface-variant">
                        {getUser(property.ownerId)?.name || 'Propriétaire'} • {property.city} • {formatDate(property.submittedAt || property.createdAt)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={property.status} />
                    <Link to={`/admin/properties/${property.id}/review`} className="rounded bg-primary px-3 py-1 font-label text-label-md text-on-primary hover:opacity-95">
                      Examiner
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="rounded bg-success-container px-4 py-3 font-body text-body-md text-on-success-container">
              Aucune annonce en attente. Toute la file a été traitée.
            </p>
          )}
        </article>

        <article className="rounded-md border border-outline-variant bg-surface p-6">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-headline text-headline-sm text-on-surface">Signalements</h2>
            <Link to="/admin/reports" className="font-label text-label-md text-primary hover:underline">Tout voir</Link>
          </div>
          {openReports.length ? (
            <ul className="flex flex-col gap-3">
              {openReports.slice(0, 3).map((report) => (
                <li key={report.id} className="rounded border border-outline-variant p-3">
                  <p className="font-label text-label-md text-on-surface">{report.reason}</p>
                  <p className="mt-0.5 line-clamp-2 font-body text-label-md text-on-surface-variant">{report.details}</p>
                  <p className="mt-1 font-mono text-mono-sm text-on-surface-variant">{report.property?.reference}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="rounded bg-success-container px-3 py-2 font-body text-body-md text-on-success-container">Aucun signalement ouvert.</p>
          )}
          <div className="mt-4 rounded bg-primary-container p-3">
            <p className="font-label text-label-md text-on-primary-container">Performance de la plateforme</p>
            <p className="mt-1 font-body text-body-md text-on-primary-container">
              {published.length} annonces publiées • {formatPrice({ transaction: 'sale', price: published.reduce((sum, p) => sum + p.price, 0) })} de valeur cumulée
            </p>
          </div>
        </article>
      </section>
    </>
  );
}
