import { useEffect, useMemo, useState } from 'react';
import { useLocation, useParams, useSearchParams } from 'react-router-dom';
import { Grid2X2, List, Search, SlidersHorizontal } from 'lucide-react';
import PropertyFilters from '../../components/properties/PropertyFilters';
import PropertyGrid from '../../components/properties/PropertyGrid';
import Pagination from '../../components/common/Pagination';
import Modal from '../../components/common/Modal';
import { useData } from '../../context/DataContext';
import { filterProperties } from '../../services/propertyService';
import { CITIES, PAGE_SIZE, SORT_OPTIONS } from '../../utils/constants';
import { formatNumber, pluralize } from '../../utils/format';

const FILTER_KEYS = ['transaction', 'city', 'district', 'category', 'minPrice', 'maxPrice', 'bedrooms', 'bathrooms', 'minSurface', 'amenities', 'q'];

function readFilters(searchParams, baseTransaction) {
  const transaction = searchParams.get('transaction') || baseTransaction || '';
  return {
    transaction,
    city: searchParams.get('city') || '',
    district: searchParams.get('district') || '',
    category: searchParams.get('category') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    bedrooms: searchParams.get('bedrooms') || '',
    bathrooms: searchParams.get('bathrooms') || '',
    minSurface: searchParams.get('minSurface') || '',
    amenities: searchParams.get('amenities') ? searchParams.get('amenities').split(',').filter(Boolean) : [],
    q: searchParams.get('q') || '',
  };
}

export default function SearchPage({ baseTransaction = '' }) {
  const { properties, cities, loading } = useData();
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const { city: cityParam } = useParams();
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [view, setView] = useState('grid');

  const lockedCity = cityParam ? cities.find((city) => city.id === cityParam) : null;
  const initialCity = lockedCity?.id || '';
  const urlFilters = readFilters(searchParams, baseTransaction);
  const [draft, setDraft] = useState(() => ({ ...urlFilters, city: initialCity || urlFilters.city }));

  useEffect(() => {
    const next = readFilters(searchParams, baseTransaction);
    setDraft({ ...next, city: lockedCity?.id || next.city });
  }, [searchParams, baseTransaction, lockedCity?.id]);

  const applied = readFilters(searchParams, baseTransaction);
  const effectiveFilters = {
    ...applied,
    city: lockedCity?.id || applied.city,
  };
  const sort = searchParams.get('sort') || 'recent';
  const page = Math.max(1, Number(searchParams.get('page')) || 1);

  const results = useMemo(
    () =>
      filterProperties(properties, {
        ...effectiveFilters,
        publicOnly: true,
        sort,
      }),
    [properties, effectiveFilters, sort],
  );

  const total = results.length;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageItems = results.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const cityLabel = lockedCity?.name || CITIES.find((city) => city.id === effectiveFilters.city)?.name || effectiveFilters.city;
  const transactionLabel = effectiveFilters.transaction === 'location' ? 'à louer' : effectiveFilters.transaction === 'achat' ? 'à vendre' : '';
  const heading = cityLabel
    ? `Biens immobiliers à ${cityLabel}`
    : transactionLabel
      ? `Biens ${transactionLabel} au Maroc`
      : 'Toutes les annonces immobilières';

  const updateParams = (filters, { resetPage = true } = {}) => {
    const next = new URLSearchParams(searchParams);
    FILTER_KEYS.forEach((key) => next.delete(key));
    Object.entries(filters).forEach(([key, value]) => {
      if (key === 'amenities') {
        if (value?.length) next.set('amenities', value.join(','));
      } else if (value !== '' && value !== undefined && value !== null) {
        next.set(key, value);
      }
    });
    if (lockedCity) next.delete('city');
    if (resetPage) next.delete('page');
    setSearchParams(next, { replace: true });
  };

  const handleChange = (name, value) => setDraft((current) => ({ ...current, [name]: value }));

  const handleApply = (filters = draft) => {
    updateParams({ ...filters, city: lockedCity?.id || filters.city });
    setMobileFiltersOpen(false);
  };

  const handleReset = () => {
    const cleared = {
      transaction: '',
      city: lockedCity?.id || '',
      district: '',
      category: '',
      minPrice: '',
      maxPrice: '',
      bedrooms: '',
      bathrooms: '',
      minSurface: '',
      amenities: [],
      q: '',
    };
    setDraft(cleared);
    updateParams(cleared);
  };

  const handleSort = (value) => {
    const next = new URLSearchParams(searchParams);
    next.set('sort', value);
    next.delete('page');
    setSearchParams(next, { replace: true });
  };

  const handlePage = (nextPage) => {
    const next = new URLSearchParams(searchParams);
    if (nextPage <= 1) next.delete('page');
    else next.set('page', String(nextPage));
    setSearchParams(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const activeFilterCount = [
    applied.transaction,
    applied.district,
    applied.category,
    applied.minPrice,
    applied.maxPrice,
    applied.bedrooms,
    applied.bathrooms,
    applied.minSurface,
    applied.amenities.length ? 'amenities' : '',
    applied.q,
  ].filter(Boolean).length;

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="font-body text-body-md text-on-surface-variant">
          Accueil <span className="mx-1.5 text-outline">/</span>
          <span className="text-on-surface">{cityLabel ? `Villes / ${cityLabel}` : 'Recherche'}</span>
        </p>
        <button
          type="button"
          onClick={() => setMobileFiltersOpen(true)}
          className="inline-flex items-center gap-2 rounded border border-outline bg-surface px-3.5 py-2 font-label text-label-md text-on-surface lg:hidden"
        >
          <SlidersHorizontal size={16} aria-hidden="true" />
          Filtres{activeFilterCount ? ` (${activeFilterCount})` : ''}
        </button>
      </div>

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-4">
        <aside className="hidden lg:col-span-1 lg:block">
          <div className="sticky top-24">
            <PropertyFilters
              filters={draft}
              onChange={handleChange}
              onReset={handleReset}
              onApply={() => handleApply()}
            />
          </div>
        </aside>

        <section className="flex flex-col gap-6 lg:col-span-3">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-md border border-outline-variant bg-surface p-4">
            <div>
              <h1 className="font-headline text-headline-md text-on-surface">{heading}</h1>
              <p className="font-body text-body-md tabular-nums text-on-surface-variant">
                {loading ? 'Chargement des annonces…' : `${formatNumber(total)} ${pluralize(total, 'annonce vérifiée disponible', 'annonces vérifiées disponibles')}`}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <select
                aria-label="Trier les résultats"
                value={sort}
                onChange={(event) => handleSort(event.target.value)}
                className="field-input w-auto py-2"
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
              <div className="flex items-center overflow-hidden rounded border border-outline-variant">
                <button
                  type="button"
                  onClick={() => setView('grid')}
                  aria-label="Vue grille"
                  aria-pressed={view === 'grid'}
                  className={`p-2 transition-colors ${view === 'grid' ? 'bg-primary text-on-primary' : 'bg-surface text-on-surface-variant hover:bg-surface-container-low'}`}
                >
                  <Grid2X2 size={18} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setView('list')}
                  aria-label="Vue liste"
                  aria-pressed={view === 'list'}
                  className={`p-2 transition-colors ${view === 'list' ? 'bg-primary text-on-primary' : 'bg-surface text-on-surface-variant hover:bg-surface-container-low'}`}
                >
                  <List size={18} aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          {applied.q && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-outline-variant bg-primary-container/50 px-4 py-2.5">
              <span className="font-body text-body-md text-on-primary-container">
                Résultats pour « <strong>{applied.q}</strong> »
              </span>
              <button
                type="button"
                onClick={() => {
                  const next = { ...draft, q: '' };
                  setDraft(next);
                  updateParams(next);
                }}
                className="font-label text-label-md text-primary hover:underline"
              >
                Effacer la recherche
              </button>
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {Array.from({ length: 4 }).map((_, index) => (
                <div key={index} className="overflow-hidden rounded-md border border-outline-variant bg-surface">
                  <div className="aspect-[4/3] animate-pulse bg-surface-container" />
                  <div className="space-y-3 p-5">
                    <div className="h-3 w-24 animate-pulse rounded bg-surface-container" />
                    <div className="h-5 w-4/5 animate-pulse rounded bg-surface-container" />
                    <div className="h-4 w-2/5 animate-pulse rounded bg-surface-container" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <PropertyGrid
              properties={pageItems}
              view={view}
              columns={2}
              emptyAction={
                <button type="button" onClick={handleReset} className="btn-primary">
                  Réinitialiser les filtres
                </button>
              }
            />
          )}

          {!loading && total > 0 && (
            <Pagination
              page={currentPage}
              totalPages={totalPages}
              total={total}
              perPage={PAGE_SIZE}
              onChange={handlePage}
            />
          )}
        </section>
      </div>

      <Modal
        open={mobileFiltersOpen}
        onClose={() => setMobileFiltersOpen(false)}
        title="Filtrer les annonces"
        description="Affinez votre recherche par ville, budget et caractéristiques."
        size="md"
      >
        <PropertyFilters
          filters={draft}
          onChange={handleChange}
          onReset={handleReset}
          onApply={() => handleApply()}
          className="border-0 p-0 shadow-none"
        />
      </Modal>
    </div>
  );
}
