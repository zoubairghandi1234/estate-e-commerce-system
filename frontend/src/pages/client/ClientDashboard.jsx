import { Link } from 'react-router-dom';
import { ArrowRight, CalendarDays, Heart, History, Mail, Search } from 'lucide-react';
import StatCard from '../../components/common/StatCard';
import StatusBadge from '../../components/common/StatusBadge';
import PropertyGrid from '../../components/properties/PropertyGrid';
import EmptyState from '../../components/common/EmptyState';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { formatShortDate, formatPrice } from '../../utils/format';
import PropertyThumb from '../../components/properties/PropertyThumb';

export default function ClientDashboard() {
  const { user } = useAuth();
  const { properties, inquiries, visits, favoriteIds, recentIds, getUser, loading } = useData();
  const myInquiries = inquiries.filter((inquiry) => inquiry.clientId === user?.id);
  const myVisits = visits
    .filter((visit) => visit.clientId === user?.id && ['pending', 'confirmed'].includes(visit.status))
    .sort((a, b) => new Date(`${a.date}T${a.time}`) - new Date(`${b.date}T${b.time}`));
  const favorites = favoriteIds.map((id) => properties.find((property) => property.id === id)).filter(Boolean);
  const recents = recentIds.map((id) => properties.find((property) => property.id === id)).filter(Boolean).slice(0, 3);
  const replies = myInquiries.filter((inquiry) => inquiry.status === 'replied').length;
  const active = myInquiries.filter((inquiry) => inquiry.status !== 'closed').length;
  const nextVisit = myVisits[0];

  const visitProperty = (visit) => properties.find((property) => property.id === visit.propertyId);

  return (
    <>
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-md border border-outline-variant bg-surface p-6">
        <div>
          <h2 className="font-headline text-headline-md text-on-surface">Bonjour, {user?.name?.split(' ')[0]}</h2>
          <p className="mt-1 font-body text-body-md text-on-surface-variant">
            Retrouvez vos biens sauvegardés, l’état de vos demandes et vos prochaines visites.
          </p>
        </div>
        <Link to="/client/favorites" className="rounded border border-outline bg-surface px-4 py-2 font-label text-label-lg text-primary transition-colors hover:bg-primary-container">
          Voir mes favoris
        </Link>
      </section>

      <section className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        <StatCard label="Biens sauvegardés" value={favoriteIds.length} hint={favorites.length ? [...new Set(favorites.map((item) => item.city))].join(' & ') : 'Aucun favori pour le moment'} icon={Heart} />
        <StatCard label="Demandes actives" value={active} hint={`${replies} réponse${replies > 1 ? 's' : ''} reçue${replies > 1 ? 's' : ''}`} icon={Mail} accent={replies ? 'text-success' : 'text-on-surface'} />
        <StatCard label="Visites planifiées" value={myVisits.length} hint={nextVisit ? `Prochaine : ${formatShortDate(nextVisit.date)} ${nextVisit.time}` : 'Aucune visite planifiée'} icon={CalendarDays} accent={myVisits.length ? 'text-success' : 'text-on-surface'} />
      </section>

      <section className="rounded-md border border-outline-variant bg-surface p-6">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-headline text-headline-sm text-on-surface">Visites à venir</h2>
          <Link to="/client/visits" className="inline-flex items-center gap-1 font-label text-label-md text-primary hover:underline">
            Toutes mes visites <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>
        {myVisits.length === 0 ? (
          <EmptyState compact icon={CalendarDays} title="Aucune visite à venir" description="Demandez une visite depuis la fiche d’un bien pour la retrouver ici." action={<Link to="/recherche" className="btn-primary">Explorer les biens</Link>} />
        ) : (
          <div className="divide-y divide-outline-variant">
            {myVisits.slice(0, 3).map((visit) => {
              const property = visitProperty(visit);
              return (
                <div key={visit.id} className="flex flex-wrap items-center justify-between gap-4 py-3.5">
                  <div className="flex min-w-0 items-center gap-4">
                    {property ? (
                      <PropertyThumb src={property.images?.[0]} alt={property.title} className="h-12 w-16" />
                    ) : (
                      <span className="h-12 w-16 shrink-0 rounded bg-surface-container" />
                    )}
                    <div className="min-w-0">
                      <Link to={property ? `/properties/${property.id}` : '/recherche'} className="block truncate font-title text-title-md text-on-surface hover:text-primary">
                        {property?.title || 'Bien indisponible'}
                      </Link>
                      <p className="font-body text-body-md text-on-surface-variant">
                        Propriétaire : {getUser(visit.ownerId)?.name || 'MAROC IMMO'} • {property?.city || '—'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {visit.status === 'confirmed' ? (
                      <span className="rounded-full bg-success-container px-3 py-1 font-label text-label-md tabular-nums text-on-success-container">
                        {formatShortDate(visit.date)} • {visit.time}
                      </span>
                    ) : (
                      <StatusBadge status={visit.status} kind="visit" />
                    )}
                    {property && (
                      <Link to={`/properties/${property.id}`} className="font-label text-label-md text-primary hover:underline">
                        Voir le bien
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-headline text-headline-sm text-on-surface">Consultés récemment</h2>
          <Link to="/client/recent" className="inline-flex items-center gap-1 font-label text-label-md text-primary hover:underline">
            Tout l’historique <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>
        {recents.length ? (
          <PropertyGrid properties={recents} />
        ) : (
          <div className="rounded-md border border-outline-variant bg-surface">
            <EmptyState compact icon={History} title="Aucune consultation récente" description="Les biens que vous consultez apparaîtront ici pour un accès rapide." action={<Link to="/recherche" className="btn-primary"><Search size={16} aria-hidden="true" /> Lancer une recherche</Link>} />
          </div>
        )}
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Link to="/recherche?transaction=achat" className="group flex items-center justify-between gap-4 rounded-md border border-outline-variant bg-surface p-5 transition-colors hover:border-primary">
          <div>
            <p className="font-label text-label-md uppercase tracking-wider text-secondary">Acheter</p>
            <p className="font-headline text-headline-sm text-on-surface">Trouver mon futur chez-moi</p>
            <p className="mt-1 font-body text-body-md text-on-surface-variant">{formatPrice({ transaction: 'sale', price: 2450000 })} — appartements, villas et riads</p>
          </div>
          <ArrowRight size={20} className="shrink-0 text-primary transition-transform group-hover:translate-x-1" aria-hidden="true" />
        </Link>
        <Link to="/recherche?transaction=location" className="group flex items-center justify-between gap-4 rounded-md border border-outline-variant bg-surface p-5 transition-colors hover:border-primary">
          <div>
            <p className="font-label text-label-md uppercase tracking-wider text-secondary">Louer</p>
            <p className="font-headline text-headline-sm text-on-surface">Un logement prêt à emménager</p>
            <p className="mt-1 font-body text-body-md text-on-surface-variant">Locations meublées et longue durée dans tout le Maroc</p>
          </div>
          <ArrowRight size={20} className="shrink-0 text-primary transition-transform group-hover:translate-x-1" aria-hidden="true" />
        </Link>
      </section>
    </>
  );
}
