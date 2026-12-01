import { Link } from 'react-router-dom';
import { History } from 'lucide-react';
import PropertyGrid from '../../components/properties/PropertyGrid';
import EmptyState from '../../components/common/EmptyState';
import { useData } from '../../context/DataContext';

export default function ClientRecent() {
  const { properties, recentIds, loading } = useData();
  const recents = recentIds.map((id) => properties.find((property) => property.id === id)).filter(Boolean);

  return (
    <div className="flex flex-col gap-6">
      <p className="font-body text-body-md text-on-surface-variant">
        Les {recents.length} dernier(s) bien(s) consultés lors de vos sessions récentes.
      </p>
      {loading ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="h-72 animate-pulse rounded-md bg-surface-container" />
          ))}
        </div>
      ) : recents.length ? (
        <PropertyGrid properties={recents} showActions />
      ) : (
        <div className="rounded-md border border-outline-variant bg-surface">
          <EmptyState
            icon={History}
            title="Aucune consultation récente"
            description="Votre historique se remplit automatiquement lorsque vous ouvrez une fiche de bien."
            action={<Link to="/recherche" className="btn-primary">Explorer les biens</Link>}
          />
        </div>
      )}
    </div>
  );
}
