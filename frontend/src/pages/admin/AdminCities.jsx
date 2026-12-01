import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Plus, Trash2 } from 'lucide-react';
import Modal from '../../components/common/Modal';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';
import { FormInput } from '../../components/forms/FormFields';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { formatNumber } from '../../utils/format';

export default function AdminCities() {
  const { cities, addCity, removeCity } = useData();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [region, setRegion] = useState('');
  const [districts, setDistricts] = useState('');
  const [removeTarget, setRemoveTarget] = useState(null);
  const [busy, setBusy] = useState(false);

  const add = async () => {
    if (name.trim().length < 2) {
      toast('Le nom de la ville est requis.', 'warning');
      return;
    }
    setBusy(true);
    try {
      await addCity({ name: name.trim(), region: region.trim(), districts });
      toast('Ville ajoutée.', 'success');
      setOpen(false);
      setName('');
      setRegion('');
      setDistricts('');
    } catch (error) {
      toast(error.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    try {
      await removeCity(removeTarget.id);
      toast('Ville supprimée.', 'info');
    } catch (error) {
      toast(error.message, 'error');
    } finally {
      setRemoveTarget(null);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-body text-body-md text-on-surface-variant">
          Gérez les villes couvertes par MAROC IMMO et leurs quartiers de référence.
        </p>
        <button type="button" onClick={() => setOpen(true)} className="btn-primary">
          <Plus size={16} aria-hidden="true" /> Nouvelle ville
        </button>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {cities.map((city) => (
          <article key={city.id} className="overflow-hidden rounded-md border border-outline-variant bg-surface">
            <div className="relative h-32">
              <img src={city.image} alt={city.name} className="h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-primary/80 to-transparent" />
              <div className="absolute bottom-3 left-4 text-on-primary">
                <h2 className="font-headline text-headline-sm">{city.name}</h2>
                <p className="font-body text-label-md text-primary-container">{city.region}</p>
              </div>
            </div>
            <div className="flex flex-col gap-3 p-4">
              <p className="font-body text-body-md tabular-nums text-on-surface-variant">
                {formatNumber(city.count || 0)} annonce(s) publiée(s) • {city.districts?.length || 0} quartier(s)
              </p>
              <div className="flex flex-wrap gap-1">
                {(city.districts || []).slice(0, 4).map((district) => (
                  <span key={district} className="rounded-full bg-surface-container px-2 py-0.5 font-label text-label-md text-on-surface-variant">{district}</span>
                ))}
              </div>
              <div className="mt-1 flex items-center justify-between border-t border-outline-variant pt-2">
                <Link to={`/villes/${city.id}`} className="font-label text-label-md text-primary hover:underline">Voir la page publique</Link>
                <button type="button" onClick={() => setRemoveTarget(city)} aria-label={`Supprimer ${city.name}`} className="rounded p-1 text-on-surface-variant hover:bg-error-container hover:text-error">
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      <p className="inline-flex items-center gap-2 rounded bg-primary-container px-4 py-3 font-body text-label-md text-on-primary-container">
        <MapPin size={15} aria-hidden="true" /> Ajouter une ville crée automatiquement sa page publique et son filtre de recherche.
      </p>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Ajouter une ville"
        description="Renseignez le nom, la région et les quartiers principaux."
        footer={
          <>
            <button type="button" onClick={() => setOpen(false)} className="btn-outline">Annuler</button>
            <button type="button" onClick={add} disabled={busy} className="btn-primary disabled:opacity-60">{busy ? 'Ajout…' : 'Ajouter'}</button>
          </>
        }
      >
        <div className="flex flex-col gap-4">
          <FormInput id="city-name" label="Nom de la ville" required placeholder="Ex. Essaouira" value={name} onChange={(event) => setName(event.target.value)} />
          <FormInput id="city-region" label="Région" placeholder="Ex. Marrakech-Safi" value={region} onChange={(event) => setRegion(event.target.value)} />
          <FormInput id="city-districts" label="Quartiers (séparés par des virgules)" placeholder="Médina, Kasbah, Ghazoua" value={districts} onChange={(event) => setDistricts(event.target.value)} />
        </div>
      </Modal>

      <ConfirmationDialog
        open={Boolean(removeTarget)}
        onClose={() => setRemoveTarget(null)}
        onConfirm={remove}
        title="Supprimer cette ville ?"
        description={removeTarget ? `${removeTarget.name} ne sera plus proposée dans les formulaires et filtres.` : ''}
        confirmLabel="Supprimer"
        tone="danger"
      />
    </div>
  );
}
