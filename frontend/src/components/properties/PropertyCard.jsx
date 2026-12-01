import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Heart, MapPin, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { CATEGORIES, TRANSACTIONS } from '../../utils/constants';
import { formatDate, formatNumber, formatPrice, propertySpecs } from '../../utils/format';

const FALLBACK_IMAGE = '/images/properties/apartment-racine.jpg';

export default function PropertyCard({ property, view = 'grid', showActions = false, showStatus = false }) {
  const { user } = useAuth();
  const { favoriteIds, toggleFavorite } = useData();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const isFavorite = favoriteIds.includes(property.id);
  const category = CATEGORIES.find((item) => item.id === property.category);
  const transaction = TRANSACTIONS.find((item) => item.value === property.transaction);
  const cover = property.images?.[0] || property.coverImage || FALLBACK_IMAGE;
  const isList = view === 'list';

  const handleFavorite = async (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (!user) {
      toast('Connectez-vous pour sauvegarder vos biens favoris.', 'info');
      navigate(`/login?redirect=${encodeURIComponent(location.pathname)}`);
      return;
    }
    const result = await toggleFavorite(property.id);
    toast(
      result.favorited ? 'Bien ajouté à vos favoris.' : 'Bien retiré de vos favoris.',
      result.favorited ? 'success' : 'info',
    );
  };

  return (
    <article
      className={`group flex h-full flex-col overflow-hidden rounded-md border border-outline-variant bg-surface shadow-sm transition-shadow hover:shadow-md ${
        isList ? 'sm:flex-row' : ''
      }`}
    >
      <div className={`relative shrink-0 overflow-hidden bg-surface-container ${isList ? 'aspect-[4/3] sm:aspect-auto sm:w-72' : 'aspect-[4/3]'}`}>
        <Link to={`/properties/${property.id}`} aria-label={`Voir ${property.title}`} className="block h-full w-full">
          <img
            src={cover}
            alt={`${property.title} — ${property.city}`}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
            loading="lazy"
          />
        </Link>
        <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-1.5">
          {property.featured && (
            <span className="rounded-full bg-secondary px-2.5 py-1 font-label text-label-md text-on-secondary">Coup de cœur</span>
          )}
          {property.verified && !property.featured && (
            <span className="inline-flex items-center gap-1 rounded-full bg-success-container px-2.5 py-1 font-label text-label-md text-on-success-container">
              <ShieldCheck size={13} aria-hidden="true" />
              Vérifié
            </span>
          )}
          {showStatus && (
            <span className="rounded-full bg-primary/90 px-2.5 py-1 font-label text-label-md text-on-primary">
              {property.status === 'published' ? 'Publiée' : property.status}
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={handleFavorite}
          aria-label={isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
          aria-pressed={isFavorite}
          className={`absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-surface/95 shadow-sm transition-colors ${
            isFavorite ? 'text-error' : 'text-on-surface hover:text-error'
          }`}
        >
          <Heart size={18} fill={isFavorite ? 'currentColor' : 'none'} aria-hidden="true" />
        </button>
      </div>

      <div className={`flex flex-1 flex-col gap-3 p-5 ${isList ? 'sm:py-5' : ''}`}>
        <div className="flex items-center justify-between gap-2">
          <span className="font-label text-label-md uppercase tracking-wider text-on-secondary-container">
            {category?.label || property.category} • {transaction?.label || property.transaction}
          </span>
          <span className="hidden font-mono text-mono-sm text-on-surface-variant sm:inline">{property.reference}</span>
        </div>
        <Link
          to={`/properties/${property.id}`}
          className="font-title text-title-lg text-on-surface transition-colors hover:text-primary"
        >
          {property.title}
        </Link>
        <p className="flex items-center gap-1 font-body text-body-md text-on-surface-variant">
          <MapPin size={16} className="shrink-0" aria-hidden="true" />
          <span>
            {property.city}, {property.district}
          </span>
        </p>
        {isList && <p className="line-clamp-2 font-body text-body-md text-on-surface-variant">{property.description}</p>}
        {isList && (
          <p className="font-label text-label-md text-on-surface-variant">Publié le {formatDate(property.publishedAt || property.createdAt)}</p>
        )}
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-outline-variant pt-3">
          <span className="font-headline text-headline-sm tabular-nums text-primary">
            {formatPrice(property)}
          </span>
          <span className="font-body text-body-md tabular-nums text-on-surface-variant">
            {propertySpecs(property)} {property.category !== 'terrain' && property.surface ? '' : ''}
          </span>
        </div>
        {showActions && (
          <div className="grid grid-cols-2 gap-2 border-t border-outline-variant pt-3">
            <Link
              to={`/properties/${property.id}`}
              className="rounded border border-outline py-2 text-center font-label text-label-md text-on-surface transition-colors hover:bg-surface-container-low"
            >
              Voir détails
            </Link>
            <Link
              to={`/properties/${property.id}#contact`}
              className="rounded bg-primary py-2 text-center font-label text-label-md text-on-primary transition-opacity hover:opacity-95"
            >
              Contacter
            </Link>
          </div>
        )}
      </div>
    </article>
  );
}
