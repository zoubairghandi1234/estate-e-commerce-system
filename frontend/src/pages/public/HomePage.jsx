import { Link } from 'react-router-dom';
import { ArrowRight, MapPin, Search, ShieldCheck, Sparkles } from 'lucide-react';
import SearchBar from '../../components/properties/SearchBar';
import PropertyGrid from '../../components/properties/PropertyGrid';
import PropertyThumb from '../../components/properties/PropertyThumb';
import CategoryTile from '../../components/properties/CategoryTile';
import SectionHeading from '../../components/common/SectionHeading';
import { useData } from '../../context/DataContext';
import { formatNumber, formatPrice, pluralize } from '../../utils/format';

function MiniProperty({ property }) {
  return (
    <Link
      to={`/properties/${property.id}`}
      className="flex gap-4 rounded-md border border-outline-variant bg-background p-3 transition-colors hover:bg-surface"
    >
      <PropertyThumb
        src={property.images?.[0]}
        alt={property.title}
        className="h-24 w-28"
        iconSize={24}
      />
      <div className="flex min-w-0 flex-1 flex-col justify-between py-0.5">
        <div>
          <span className="font-label text-label-md text-on-secondary-container">
            {property.city}, {property.district}
          </span>
          <h3 className="line-clamp-1 font-title text-title-md text-on-surface">{property.title}</h3>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-1">
          <span className="font-headline text-title-md tabular-nums text-primary">{formatPrice(property)}</span>
          <span className="font-body text-label-md tabular-nums text-on-surface-variant">
            {formatNumber(property.surface)} m² • {property.bedrooms} ch
          </span>
        </div>
      </div>
    </Link>
  );
}

function FeaturedSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 3 }).map((_, index) => (
        <div key={index} className="overflow-hidden rounded-md border border-outline-variant bg-surface">
          <div className="aspect-[4/3] animate-pulse bg-surface-container" />
          <div className="space-y-3 p-5">
            <div className="h-3 w-24 animate-pulse rounded bg-surface-container" />
            <div className="h-5 w-4/5 animate-pulse rounded bg-surface-container" />
            <div className="h-4 w-2/5 animate-pulse rounded bg-surface-container" />
            <div className="h-6 w-3/5 animate-pulse rounded bg-surface-container" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function HomePage() {
  const { properties, cities, categories, loading } = useData();
  const published = properties.filter((property) => property.status === 'published');
  const featured = published.filter((property) => property.featured).slice(0, 3);
  const fallbackFeatured = featured.length ? featured : published.slice(0, 3);
  const forSale = published
    .filter((property) => property.transaction === 'sale')
    .sort((a, b) => new Date(b.publishedAt || b.createdAt) - new Date(a.publishedAt || a.createdAt))
    .slice(0, 2);
  const forRent = published
    .filter((property) => property.transaction === 'rent')
    .sort((a, b) => new Date(b.publishedAt || b.createdAt) - new Date(a.publishedAt || a.createdAt))
    .slice(0, 2);

  return (
    <>
      <section className="relative overflow-hidden bg-primary">
        <img
          src="/images/properties/hero.jpg"
          alt="Villa moderne marocaine"
          className="absolute inset-0 h-full w-full object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-primary/95 via-primary/70 to-primary/50" />
        <div className="relative mx-auto flex max-w-7xl flex-col gap-8 px-4 py-16 sm:px-6 lg:py-24">
          <div className="flex max-w-3xl flex-col gap-4">
            <span className="inline-flex items-center gap-2 self-start rounded-full bg-secondary px-3 py-1 font-label text-label-md text-on-secondary">
              <ShieldCheck size={16} aria-hidden="true" />
              <span>Portail Immobilier N°1 au Maroc</span>
            </span>
            <h1 className="text-balance font-display text-display-lg-mobile text-on-primary lg:text-display-lg">
              Trouvez votre prochain chez-vous au Maroc
            </h1>
            <p className="max-w-prose text-pretty font-body text-body-lg text-primary-container">
              Achetez, louez ou découvrez les meilleures opportunités immobilières au Maroc. Des annonces vérifiées à
              Casablanca, Rabat, Marrakech, Tanger et Agadir.
            </p>
          </div>
          <SearchBar />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <SectionHeading
          title="Biens en vedette"
          description="Sélection de propriétés d’exception vérifiées par nos experts."
          action="/recherche"
        />
        {loading ? <FeaturedSkeleton /> : <PropertyGrid properties={fallbackFeatured} />}
      </section>

      <section className="border-y border-outline-variant bg-surface py-12">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 sm:px-6 lg:grid-cols-2">
          <div className="flex flex-col gap-5">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-md text-on-surface">À vendre récemment</h2>
              <Link to="/acheter" className="font-label text-label-lg text-primary hover:underline">Tout voir</Link>
            </div>
            <div className="flex flex-col gap-4">
              {forSale.length ? (
                forSale.map((property) => <MiniProperty key={property.id} property={property} />)
              ) : (
                <p className="rounded-md border border-outline-variant bg-background p-4 font-body text-body-md text-on-surface-variant">
                  Aucune annonce à vendre pour le moment.
                </p>
              )}
            </div>
          </div>
          <div className="flex flex-col gap-5">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-md text-on-surface">À louer récemment</h2>
              <Link to="/louer" className="font-label text-label-lg text-primary hover:underline">Tout voir</Link>
            </div>
            <div className="flex flex-col gap-4">
              {forRent.length ? (
                forRent.map((property) => <MiniProperty key={property.id} property={property} />)
              ) : (
                <p className="rounded-md border border-outline-variant bg-background p-4 font-body text-body-md text-on-surface-variant">
                  Aucune annonce à louer pour le moment.
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="mb-8">
          <h2 className="font-headline text-headline-lg text-on-surface">Villes populaires</h2>
          <p className="mt-1 font-body text-body-md text-on-surface-variant">
            Explorez le marché immobilier dans les principales métropoles du Royaume.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {cities.slice(0, 4).map((city) => (
            <Link
              key={city.id}
              to={`/villes/${city.id}`}
              className="group relative aspect-[4/3] overflow-hidden rounded-md bg-primary"
            >
              <img
                src={city.image}
                alt={city.name}
                className="h-full w-full object-cover transition-transform duration-surface-enter group-hover:scale-105"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-primary/90 via-primary/30 to-transparent" />
              <div className="absolute bottom-4 left-4 text-on-primary">
                <h3 className="font-headline text-headline-sm">{city.name}</h3>
                <p className="font-body text-label-md tabular-nums text-primary-container">
                  {formatNumber(city.listings)} {pluralize(city.listings, 'annonce')}
                </p>
              </div>
            </Link>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <span className="font-label text-label-md text-on-surface-variant">Également disponibles :</span>
          {cities.slice(4).map((city) => (
            <Link
              key={city.id}
              to={`/villes/${city.id}`}
              className="rounded-full border border-outline-variant bg-surface px-3 py-1 font-label text-label-md text-on-surface transition-colors hover:border-primary"
            >
              {city.name} ({formatNumber(city.listings)})
            </Link>
          ))}
        </div>
      </section>

      <section className="border-t border-outline-variant bg-surface py-12">
        <div className="mx-auto flex max-w-7xl flex-col gap-12 px-4 sm:px-6">
          <div>
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-headline text-headline-md text-on-surface">Catégories de biens</h2>
              <Link to="/categories" className="inline-flex items-center gap-1.5 font-label text-label-lg text-primary hover:underline">
                Explorer les catégories <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
              {categories.slice(0, 6).map((category) => (
                <CategoryTile key={category.id} category={category} />
              ))}
            </div>
          </div>

          <div className="flex flex-col items-start justify-between gap-6 rounded-lg bg-primary p-8 text-on-primary lg:flex-row lg:items-center lg:p-10">
            <div className="flex max-w-2xl flex-col gap-2">
              <span className="font-label text-label-md uppercase tracking-wider text-secondary">
                Propriétaires &amp; Promoteurs
              </span>
              <h2 className="font-headline text-headline-lg text-on-primary">
                Vous souhaitez vendre ou louer votre bien ?
              </h2>
              <p className="font-body text-body-md text-primary-container">
                Publiez votre annonce en quelques minutes. Chaque bien est vérifié par notre équipe avant mise en ligne
                pour garantir des contacts qualifiés.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Link to="/deposer" className="inline-flex items-center gap-2 rounded bg-secondary px-6 py-3 font-label text-label-lg text-on-secondary transition-opacity hover:opacity-95">
                <Sparkles size={18} aria-hidden="true" />
                Déposer une annonce
              </Link>
              <Link to="/owner" className="inline-flex items-center gap-2 rounded border border-primary-container px-5 py-3 font-label text-label-lg text-on-primary transition-colors hover:bg-surface/10">
                Espace Propriétaire
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
