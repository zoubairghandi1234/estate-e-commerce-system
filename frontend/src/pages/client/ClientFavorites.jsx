import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Search } from 'lucide-react';
import PropertyGrid from '../../components/properties/PropertyGrid';
import EmptyState from '../../components/common/EmptyState';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';

export default function ClientFavorites() {
  const { user } = useAuth();
  const { properties, favoriteIds, loading } = useData();
  const [filter, setFilter] = useState('all');

  const favorites = useMemo(
    () => favoriteIds.map((id) => properties.find((property) => property.id === id)).filter(Boolean),
    [favoriteIds, properties],
  );

  const visible = favorites.filter((property) => {
    if (filter === 'sale') return property.transaction === 'sale';
    if (filter === 'rent') return property.transaction === 'rent';
    return true;
  });

  const counts = {
    all: favorites.length,
    sale: favorites.filter((property) => property.transaction === 'sale').length,
    rent: favorites.filter((property) => property.transaction === 'rent').length,
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="font-body text-body-md tabular-nums text-on-surface-variant">
          {loading ? 'Chargement…' : `${counts.all} bien${counts.all > 1 ? 's' : ''} sauvegardé${counts.all > 1 ? 's' : ''} dans votre liste`}
        </p>
        <div className="flex items-center gap-2">
          {[
            { id: 'all', label: `Tous (${counts.all})` },
            { id: 'sale', label: `Achat (${counts.sale})` },
            { id: 'rent', label: `Location (${counts.rent})` },
          ].map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => setFilter(option.id)}
              className={`rounded border px-3 py-1.5 font-label text-label-md transition-colors ${
                filter === option.id
                  ? 'border-primary bg-primary text-on-primary'
                  : 'border-outline bg-surface text-on-surface-variant hover:bg-surface-container-low'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {visible.length ? (
        <PropertyGrid properties={visible} showActions />
      ) : (
        <div className="rounded-md border border-outline-variant bg-surface">
          <EmptyState
            icon={Heart}
            title={counts.all ? 'Aucun bien dans ce filtre' : 'Votre liste de favoris est vide'}
            description={counts.all ? 'Essayez un autre filtre pour retrouver vos biens sauvegardés.' : 'Cliquez sur le cœur d’une annonce pour la retrouver ici, même après votre prochaine visite.'}
            action={<Link to="/recherche" className="btn-primary"><Search size={16} aria-hidden="true" /> Explorer les biens</Link>}
          />
        </div>
      )}

      <p className="rounded bg-primary-container px-4 py-3 font-body text-label-md text-on-primary-container">
        Astuce : vos favoris sont liés à votre compte {user?.email}. Ils restent disponibles sur tous vos appareils dans cette démonstration locale.
      </p>
    </div>
  );
}
