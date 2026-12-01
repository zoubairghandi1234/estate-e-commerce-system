import { Link } from 'react-router-dom';
import { formatNumber, pluralize } from '../../utils/format';

export default function CityCard({ city }) {
  return (
    <Link
      to={`/villes/${city.id}`}
      className="group relative aspect-[4/3] overflow-hidden rounded-md bg-primary"
    >
      <img
        src={city.image}
        alt={`Biens immobiliers à ${city.name}`}
        className="h-full w-full object-cover transition-transform duration-surface-enter group-hover:scale-105"
        loading="lazy"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-primary/90 via-primary/30 to-transparent" />
      <div className="absolute bottom-4 left-4 text-on-primary">
        <h3 className="font-headline text-headline-sm">{city.name}</h3>
        <p className="font-body text-label-md tabular-nums text-primary-container">
          {formatNumber(city.listings ?? city.count ?? 0)}{' '}
          {pluralize(city.listings ?? city.count ?? 0, 'annonce')}
        </p>
      </div>
    </Link>
  );
}
