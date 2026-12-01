import { useState } from 'react';
import { LayoutGrid, Plus, Trash2 } from 'lucide-react';
import CategoryIcon from '../../components/properties/CategoryIcon';
import Modal from '../../components/common/Modal';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';
import { FormInput, FormTextarea } from '../../components/forms/FormFields';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { formatNumber } from '../../utils/format';

export default function AdminCategories() {
  const { categories, addCategory, removeCategory } = useData();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [label, setLabel] = useState('');
  const [plural, setPlural] = useState('');
  const [description, setDescription] = useState('');
  const [removeTarget, setRemoveTarget] = useState(null);
  const [busy, setBusy] = useState(false);

  const add = async () => {
    if (label.trim().length < 2) {
      toast('Le nom de la catégorie est requis.', 'warning');
      return;
    }
    setBusy(true);
    try {
      await addCategory({ label: label.trim(), plural: plural.trim() || `${label.trim()}s`, description: description.trim() });
      toast('Catégorie ajoutée.', 'success');
      setOpen(false);
      setLabel('');
      setPlural('');
      setDescription('');
    } catch (error) {
      toast(error.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    try {
      await removeCategory(removeTarget.id);
      toast('Catégorie supprimée. Les annonces existantes conservent leur type.', 'info');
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
          Gérez les types de biens proposés sur la plateforme. Les compteurs reflètent les annonces publiées.
        </p>
        <button type="button" onClick={() => setOpen(true)} className="btn-primary">
          <Plus size={16} aria-hidden="true" /> Nouvelle catégorie
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((category) => (
          <article key={category.id} className="flex flex-col gap-3 rounded-md border border-outline-variant bg-surface p-5">
            <div className="flex items-start justify-between gap-2">
              <span className="flex h-11 w-11 items-center justify-center rounded bg-primary-container text-primary">
                <CategoryIcon name={category.id} size={22} />
              </span>
              <button type="button" onClick={() => setRemoveTarget(category)} aria-label={`Supprimer ${category.label}`} className="rounded p-1.5 text-on-surface-variant transition-colors hover:bg-error-container hover:text-error">
                <Trash2 size={15} />
              </button>
            </div>
            <div>
              <h2 className="font-headline text-headline-sm text-on-surface">{category.plural || category.label}</h2>
              <p className="font-body text-body-md text-on-surface-variant">{category.description || 'Aucune description.'}</p>
            </div>
            <p className="mt-auto border-t border-outline-variant pt-2 font-label text-label-md tabular-nums text-on-surface-variant">
              {formatNumber(category.count || 0)} annonce(s) publiée(s) • ID : <span className="font-mono">{category.id}</span>
            </p>
          </article>
        ))}
      </div>

      <div className="rounded-md border border-outline-variant bg-surface p-5">
        <h2 className="inline-flex items-center gap-2 font-headline text-headline-sm text-on-surface">
          <LayoutGrid size={18} aria-hidden="true" /> Bonnes pratiques
        </h2>
        <ul className="mt-2 list-disc space-y-1 pl-5 font-body text-body-md text-on-surface-variant">
          <li>Conservez des catégories larges et compréhensibles pour les utilisateurs.</li>
          <li>La suppression d’une catégorie n’efface pas les annonces existantes.</li>
          <li>Le libellé pluriel est utilisé sur la page publique des catégories.</li>
        </ul>
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Ajouter une catégorie"
        description="La nouvelle catégorie sera immédiatement disponible dans la recherche et le formulaire de dépôt."
        footer={
          <>
            <button type="button" onClick={() => setOpen(false)} className="btn-outline">Annuler</button>
            <button type="button" onClick={add} disabled={busy} className="btn-primary disabled:opacity-60">{busy ? 'Ajout…' : 'Ajouter'}</button>
          </>
        }
      >
        <div className="flex flex-col gap-4">
          <FormInput id="category-label" label="Libellé singulier" required placeholder="Ex. Chalet" value={label} onChange={(event) => setLabel(event.target.value)} />
          <FormInput id="category-plural" label="Libellé pluriel" placeholder="Ex. Chalets" value={plural} onChange={(event) => setPlural(event.target.value)} />
          <FormTextarea id="category-description" label="Description" rows={3} placeholder="Courte description affichée sur la page catégories." value={description} onChange={(event) => setDescription(event.target.value)} />
          <p className="rounded bg-surface-container-low p-3 font-body text-label-md text-on-surface-variant">
            L’identifiant technique sera généré automatiquement à partir du libellé.
          </p>
        </div>
      </Modal>

      <ConfirmationDialog
        open={Boolean(removeTarget)}
        onClose={() => setRemoveTarget(null)}
        onConfirm={remove}
        title="Supprimer cette catégorie ?"
        description={removeTarget ? `« ${removeTarget.label} » ne sera plus proposée dans les formulaires.` : ''}
        confirmLabel="Supprimer"
        tone="danger"
      />
    </div>
  );
}
