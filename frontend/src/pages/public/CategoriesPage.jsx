import { Link } from 'react-router-dom';
import { ArrowRight, MapPin, Plus } from 'lucide-react';
import { useData } from '../../context/DataContext';
import CategoryIcon from '../../components/properties/CategoryIcon';
import CityCard from '../../components/properties/CityCard';
import { formatNumber, pluralize } from '../../utils/format';

export default function CategoriesPage() {
  const { categories, cities } = useData();

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6">
      <nav className="mb-4 font-body text-body-md text-on-surface-variant" aria-label="Fil d’Ariane">
        <Link to="/" className="hover:text-primary">Accueil</Link>
        <span className="mx-1.5 text-outline">/</span>
        <span className="text-on-surface">Catégories</span>
      </nav>

      <header className="mb-8 max-w-3xl">
        <h1 className="font-headline text-headline-lg text-on-surface">Catégories de biens</h1>
        <p className="mt-1 font-body text-body-lg text-on-surface-variant">
          Appartements, villas, riads, terrains, commerces et bureaux : parcourez le marché marocain par type de bien et
          trouvez celui qui correspond à votre projet.
        </p>
      </header>

      <section className="mb-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((category) => (
          <Link
            key={category.id}
            to={`/recherche?category=${category.id}`}
            className="group flex flex-col gap-4 rounded-md border border-outline-variant bg-surface p-6 transition-colors hover:border-primary"
          >
            <div className="flex items-start justify-between gap-3">
              <span className="flex h-12 w-12 items-center justify-center rounded bg-primary-container text-primary">
                <CategoryIcon name={category.id} size={24} />
              </span>
              <span className="rounded-full bg-surface-container-low px-2.5 py-1 font-label text-label-md tabular-nums text-on-surface-variant">
                {formatNumber(category.count)} {pluralize(category.count, 'annonce')}
              </span>
            </div>
            <div>
              <h2 className="font-headline text-headline-sm text-on-surface transition-colors group-hover:text-primary">
                {category.plural || category.label}
              </h2>
              <p className="mt-1 font-body text-body-md text-on-surface-variant">{category.description}</p>
            </div>
            <span className="mt-auto inline-flex items-center gap-1.5 font-label text-label-lg text-primary">
              Voir les biens <ArrowRight size={16} aria-hidden="true" />
            </span>
          </Link>
        ))}
      </section>

      <section className="mb-12">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-headline text-headline-md text-on-surface">Explorer par ville</h2>
            <p className="mt-1 font-body text-body-md text-on-surface-variant">
              Les principales métropoles du Royaume, quartier par quartier.
            </p>
          </div>
          <Link to="/recherche" className="inline-flex items-center gap-1.5 font-label text-label-lg text-primary hover:underline">
            Toutes les annonces <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {cities.slice(0, 4).map((city) => (
            <CityCard key={city.id} city={city} />
          ))}
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          {cities.slice(4).map((city) => (
            <Link
              key={city.id}
              to={`/villes/${city.id}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant bg-surface px-3 py-1.5 font-label text-label-md text-on-surface transition-colors hover:border-primary"
            >
              <MapPin size={13} aria-hidden="true" />
              {city.name} ({formatNumber(city.listings)})
            </Link>
          ))}
        </div>
      </section>

      <section className="flex flex-col items-start justify-between gap-5 rounded-lg bg-primary p-8 text-on-primary md:flex-row md:items-center">
        <div>
          <h2 className="font-headline text-headline-md text-on-primary">Votre bien mérite la meilleure visibilité</h2>
          <p className="mt-1 font-body text-body-md text-primary-container">
            Publiez gratuitement et bénéficiez de la vérification de nos experts avant mise en ligne.
          </p>
        </div>
        <Link to="/deposer" className="inline-flex shrink-0 items-center gap-2 rounded bg-secondary px-5 py-3 font-label text-label-lg text-on-secondary transition-opacity hover:opacity-95">
          <Plus size={18} aria-hidden="true" />
          Déposer une annonce
        </Link>
      </section>
    </div>
  );
}
