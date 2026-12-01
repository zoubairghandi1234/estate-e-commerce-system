import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Search } from 'lucide-react';
import { CATEGORIES } from '../../utils/constants';

export default function SearchBar() {
  const navigate = useNavigate();
  const [transaction, setTransaction] = useState('achat');
  const [category, setCategory] = useState('');
  const [city, setCity] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');

  const submit = (event) => {
    event.preventDefault();
    const params = new URLSearchParams();
    params.set('transaction', transaction);
    if (category) params.set('category', category);
    if (city.trim()) params.set('city', city.trim());
    if (minPrice) params.set('minPrice', minPrice);
    if (maxPrice) params.set('maxPrice', maxPrice);
    navigate(`/recherche?${params.toString()}`);
  };

  return (
    <form
      onSubmit={submit}
      className="rounded-lg border border-outline-variant bg-surface p-4 shadow-xl sm:p-6"
      role="search"
      aria-label="Rechercher un bien immobilier"
    >
      <div className="mb-4 flex items-center gap-2 border-b border-outline-variant pb-3" role="tablist" aria-label="Type de transaction">
        {[
          { value: 'achat', label: 'Achat' },
          { value: 'location', label: 'Location' },
        ].map((tab) => (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={transaction === tab.value}
            onClick={() => setTransaction(tab.value)}
            className={`rounded px-4 py-2 font-label text-label-lg transition-colors ${
              transaction === tab.value
                ? 'bg-primary text-on-primary'
                : 'bg-surface-container-low text-on-surface-variant hover:text-on-surface'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-1 items-end gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <label className="flex flex-col gap-1.5">
          <span className="font-label text-label-md text-on-surface-variant">Type de bien</span>
          <select value={category} onChange={(event) => setCategory(event.target.value)} className="field-input py-2.5">
            <option value="">Tous les biens</option>
            {CATEGORIES.map((item) => (
              <option key={item.id} value={item.id}>{item.label}</option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="font-label text-label-md text-on-surface-variant">Ville ou quartier</span>
          <div className="relative flex items-center">
            <MapPin size={18} className="pointer-events-none absolute left-3 text-on-surface-variant" aria-hidden="true" />
            <input
              type="text"
              value={city}
              onChange={(event) => setCity(event.target.value)}
              placeholder="Casablanca, Guéliz, Souissi..."
              className="field-input py-2.5 pl-10"
            />
          </div>
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="font-label text-label-md text-on-surface-variant">Prix min (MAD)</span>
          <input
            type="number"
            value={minPrice}
            onChange={(event) => setMinPrice(event.target.value)}
            placeholder="Ex. 800 000"
            className="field-input py-2.5 tabular-nums"
          />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="font-label text-label-md text-on-surface-variant">Prix max (MAD)</span>
          <input
            type="number"
            value={maxPrice}
            onChange={(event) => setMaxPrice(event.target.value)}
            placeholder="Ex. 3 500 000"
            className="field-input py-2.5 tabular-nums"
          />
        </label>
        <button type="submit" className="btn-secondary h-11 px-5 py-2.5">
          <Search size={18} aria-hidden="true" />
          <span>Rechercher</span>
        </button>
      </div>
    </form>
  );
}
