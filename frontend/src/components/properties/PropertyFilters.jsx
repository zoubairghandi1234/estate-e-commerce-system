import { RotateCcw } from 'lucide-react';
import { AMENITIES, CATEGORIES, CITIES } from '../../utils/constants';

export default function PropertyFilters({
  filters,
  onChange,
  onReset,
  onApply,
  className = '',
  applyLabel = 'Appliquer les filtres',
}) {
  const selectedCity = CITIES.find(
    (city) =>
      city.id === filters.city ||
      city.name.toLowerCase() === String(filters.city || '').toLowerCase(),
  );
  const districts = selectedCity?.districts || [];

  const toggledAmenity = (amenity) => {
    const current = filters.amenities || [];
    const next = current.includes(amenity)
      ? current.filter((item) => item !== amenity)
      : [...current, amenity];
    onChange('amenities', next);
  };

  return (
    <div className={`flex flex-col gap-5 rounded-md border border-outline-variant bg-surface p-5 ${className}`}>
      <div className="flex items-center justify-between border-b border-outline-variant pb-3">
        <h2 className="font-headline text-headline-sm text-on-surface">Filtres</h2>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1 font-label text-label-md text-primary hover:underline"
        >
          <RotateCcw size={12} aria-hidden="true" />
          Réinitialiser
        </button>
      </div>

      <div className="flex flex-col gap-2">
        <span className="font-label text-label-md text-on-surface-variant">Transaction</span>
        <div className="grid grid-cols-2 gap-2">
          {[
            { value: 'achat', label: 'Achat' },
            { value: 'location', label: 'Location' },
          ].map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => onChange('transaction', filters.transaction === item.value ? '' : item.value)}
              className={`rounded px-3 py-2 font-label text-label-md transition-colors ${
                filters.transaction === item.value
                  ? 'bg-primary text-on-primary'
                  : 'border border-outline bg-surface text-on-surface hover:bg-surface-container-low'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <label className="flex flex-col gap-1.5">
        <span className="font-label text-label-md text-on-surface-variant">Ville</span>
        <select
          value={filters.city || ''}
          onChange={(event) => {
            onChange('city', event.target.value);
            onChange('district', '');
          }}
          className="field-input py-2"
        >
          <option value="">Toutes les villes</option>
          {CITIES.map((city) => (
            <option key={city.id} value={city.id}>{city.name}</option>
          ))}
        </select>
      </label>

      <label className="flex flex-col gap-1.5">
        <span className="font-label text-label-md text-on-surface-variant">Quartier</span>
        <select
          value={filters.district || ''}
          onChange={(event) => onChange('district', event.target.value)}
          className="field-input py-2"
          disabled={!districts.length}
        >
          <option value="">{districts.length ? 'Tous les quartiers' : 'Sélectionnez une ville'}</option>
          {districts.map((district) => (
            <option key={district} value={district}>{district}</option>
          ))}
        </select>
      </label>

      <label className="flex flex-col gap-1.5">
        <span className="font-label text-label-md text-on-surface-variant">Catégorie</span>
        <select
          value={filters.category || ''}
          onChange={(event) => onChange('category', event.target.value)}
          className="field-input py-2"
        >
          <option value="">Tous les types</option>
          {CATEGORIES.map((category) => (
            <option key={category.id} value={category.id}>{category.label}</option>
          ))}
        </select>
      </label>

      <div className="flex flex-col gap-1.5">
        <span className="font-label text-label-md text-on-surface-variant">Budget (MAD)</span>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            placeholder="Min"
            value={filters.minPrice || ''}
            onChange={(event) => onChange('minPrice', event.target.value)}
            className="field-input px-2.5 py-2 tabular-nums"
            aria-label="Budget minimum"
          />
          <input
            type="number"
            placeholder="Max"
            value={filters.maxPrice || ''}
            onChange={(event) => onChange('maxPrice', event.target.value)}
            className="field-input px-2.5 py-2 tabular-nums"
            aria-label="Budget maximum"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <label className="flex flex-col gap-1.5">
          <span className="font-label text-label-md text-on-surface-variant">Chambres</span>
          <select
            value={filters.bedrooms || ''}
            onChange={(event) => onChange('bedrooms', event.target.value)}
            className="field-input px-2.5 py-2"
          >
            <option value="">Indifférent</option>
            <option value="1">1+</option>
            <option value="2">2+</option>
            <option value="3">3+</option>
            <option value="4">4+</option>
            <option value="5">5+</option>
          </select>
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="font-label text-label-md text-on-surface-variant">Salles de bain</span>
          <select
            value={filters.bathrooms || ''}
            onChange={(event) => onChange('bathrooms', event.target.value)}
            className="field-input px-2.5 py-2"
          >
            <option value="">Indifférent</option>
            <option value="1">1+</option>
            <option value="2">2+</option>
            <option value="3">3+</option>
            <option value="4">4+</option>
          </select>
        </label>
      </div>

      <label className="flex flex-col gap-1.5">
        <span className="font-label text-label-md text-on-surface-variant">Surface min (m²)</span>
        <input
          type="number"
          placeholder="Ex. 100 m²"
          value={filters.minSurface || ''}
          onChange={(event) => onChange('minSurface', event.target.value)}
          className="field-input py-2 tabular-nums"
        />
      </label>

      <div className="flex flex-col gap-2.5 border-t border-outline-variant pt-2">
        <span className="font-label text-label-md text-on-surface-variant">Équipements</span>
        {AMENITIES.slice(0, 8).map((amenity) => (
          <label key={amenity.id} className="flex items-center gap-2 font-body text-body-md text-on-surface">
            <input
              type="checkbox"
              checked={(filters.amenities || []).includes(amenity.id)}
              onChange={() => toggledAmenity(amenity.id)}
              className="h-4 w-4 rounded border-outline text-primary focus:ring-primary"
            />
            <span>{amenity.label}</span>
          </label>
        ))}
      </div>

      <button type="button" onClick={onApply} className="w-full rounded bg-primary py-2.5 font-label text-label-lg text-on-primary transition-opacity hover:opacity-95">
        {applyLabel}
      </button>
    </div>
  );
}
