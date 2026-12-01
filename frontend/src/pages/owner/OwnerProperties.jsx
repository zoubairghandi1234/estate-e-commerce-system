import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Home, Plus, Search, Trash2 } from 'lucide-react';
import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import DataTableFilter from '../../components/common/DataTableFilter';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { formatDate, formatPrice } from '../../utils/format';
import PropertyThumb from '../../components/properties/PropertyThumb';

const FILTERS = [
  { id: 'all', label: 'Toutes' },
  { id: 'published', label: 'Publiées' },
  { id: 'pending', label: 'En attente' },
  { id: 'rejected', label: 'Rejetées' },
  { id: 'draft', label: 'Brouillons' },
];

export default function OwnerProperties({ statusFilter = 'all' }) {
  const { user } = useAuth();
  const { properties, submitProperty, setPropertyStatus, deleteProperty } = useData();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [filter, setFilter] = useState(statusFilter);
  const [search, setSearch] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const own = properties.filter((property) => property.ownerId === user?.id);
  const counts = FILTERS.reduce((acc, item) => {
    acc[item.id] = item.id === 'all' ? own.length : own.filter((property) => property.status === item.id).length;
    return acc;
  }, {});

  const visible = useMemo(() => {
    const query = search.toLowerCase().trim();
    return own.filter((property) => {
      if (filter !== 'all' && property.status !== filter) return false;
      if (query && !`${property.title} ${property.city} ${property.reference}`.toLowerCase().includes(query)) return false;
      return true;
    });
  }, [own, filter, search]);

  const handleSubmit = async (property) => {
    try {
      await submitProperty(property.id);
      toast('Annonce soumise pour validation. Un administrateur l’examinera sous 24 h.', 'success');
    } catch (error) {
      toast(error.message, 'error');
    }
  };

  const handleStatus = async (property, nextStatus, message) => {
    try {
      await setPropertyStatus(property.id, nextStatus);
      toast(message, 'success');
    } catch (error) {
      toast(error.message, 'error');
    }
  };

  const confirmDelete = async () => {
    try {
      await deleteProperty(deleteTarget.id);
      toast('Annonce supprimée.', 'info');
    } catch (error) {
      toast(error.message, 'error');
    } finally {
      setDeleteTarget(null);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start gap-3 rounded-md border border-outline-variant bg-primary-container p-4 text-on-primary-container">
        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-primary font-label text-[11px] text-primary">i</span>
        <p className="font-body text-body-md">
          Cycle de publication : <strong>Brouillon → En attente de validation → Approuvée → Publiée</strong>. Toute
          nouvelle annonce nécessite l’approbation d’un administrateur avant d’être visible publiquement.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <DataTableFilter value={filter} onChange={setFilter} options={FILTERS.map((item) => ({ value: item.id, label: `${item.label} (${counts[item.id]})` }))} />
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex items-center">
            <Search size={16} className="pointer-events-none absolute left-3 text-on-surface-variant" aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Rechercher une annonce…"
              className="field-input w-56 py-2 pl-9"
              aria-label="Rechercher une annonce"
            />
          </div>
          <Link to="/owner/properties/new" className="btn-primary">
            <Plus size={16} aria-hidden="true" /> Ajouter
          </Link>
        </div>
      </div>

      <DataTable
        title="Toutes mes annonces"
        description="Gérez vos biens, leur statut de publication et leurs performances."
        columns={[
          {
            key: 'property',
            header: 'Bien',
            render: (row) => (
              <div className="flex items-center gap-3">
                <PropertyThumb src={row.images?.[0]} />
                <div className="min-w-0">
                  <Link to={`/properties/${row.id}`} title={row.title}
                    className="block max-w-[160px] truncate font-title text-title-md text-on-surface hover:text-primary">
                    {row.title}
                  </Link>
                  <span className="font-mono text-mono-sm text-on-surface-variant">{row.reference}</span>
                </div>
              </div>
            ),
          },
          { key: 'transaction', header: 'Transaction', className: 'whitespace-nowrap', render: (row) => (row.transaction === 'sale' ? 'Achat' : 'Location') },
          { key: 'city', header: 'Ville', className: 'whitespace-nowrap', render: (row) => row.city },
          { key: 'price', header: 'Prix', className: 'whitespace-nowrap', render: (row) => <span className="font-label text-label-lg tabular-nums text-on-surface">{formatPrice(row)}</span> },
          { key: 'status', header: 'Statut', render: (row) => <StatusBadge status={row.status} /> },
          {
            key: 'submittedAt',
            header: 'Soumise le',
            className: 'whitespace-nowrap',
            render: (row) => <span className="tabular-nums">{row.submittedAt ? formatDate(row.submittedAt) : '—'}</span>,
          },
          {
            key: 'actions',
            header: 'Actions',
            className: 'whitespace-nowrap text-right',
            headerClassName: 'text-right',
            render: (row) => (
              <div className="flex flex-wrap items-center justify-end gap-x-3 gap-y-1">
                {['draft', 'rejected', 'changes_requested'].includes(row.status) && (
                  <Link to={`/owner/properties/${row.id}/edit`} className="font-label text-label-md text-primary hover:underline">
                    {row.status === 'draft' ? 'Continuer' : 'Corriger'}
                  </Link>
                )}
                {row.status === 'pending' && (
                  <Link to={`/owner/properties/${row.id}/edit`} className="font-label text-label-md text-primary hover:underline">Modifier</Link>
                )}
                {row.status === 'published' && (
                  <>
                    <Link to={`/properties/${row.id}`} className="font-label text-label-md text-primary hover:underline">Voir</Link>
                    <button type="button" onClick={() => handleStatus(row, row.transaction === 'rent' ? 'rented' : 'sold', 'Bien marqué comme vendu/loué.')} className="font-label text-label-md text-on-surface-variant hover:text-on-surface">
                      {row.transaction === 'rent' ? 'Marquer loué' : 'Marquer vendu'}
                    </button>
                  </>
                )}
                {(row.status === 'pending' || row.status === 'rejected' || row.status === 'changes_requested') && (
                  <button type="button" onClick={() => handleSubmit(row)} className="font-label text-label-md text-success hover:underline">
                    Resoumettre
                  </button>
                )}
                {row.status === 'draft' && (
                  <button type="button" onClick={() => handleSubmit(row)} className="font-label text-label-md text-success hover:underline">Soumettre</button>
                )}
                {['draft', 'rejected'].includes(row.status) && (
                  <button type="button" onClick={() => setDeleteTarget(row)} className="font-label text-label-md text-error hover:underline" aria-label={`Supprimer ${row.title}`}>
                    <Trash2 size={14} className="inline" />
                  </button>
                )}
              </div>
            ),
          },
        ]}
        rows={visible}
        emptyTitle={filter === 'all' ? 'Aucune annonce pour le moment' : 'Aucune annonce dans cette catégorie'}
        emptyDescription="Ajoutez votre premier bien, enregistrez-le en brouillon puis soumettez-le pour validation."
        emptyIcon={Home}
        emptyAction={<Link to="/owner/properties/new" className="btn-primary"><Plus size={16} aria-hidden="true" /> Publier un bien</Link>}
      />

      {own.some((property) => property.rejectionReason) && (
        <section className="rounded-md border border-error/40 bg-surface p-5">
          <h2 className="font-headline text-headline-sm text-on-surface">Motifs de rejet à corriger</h2>
          <ul className="mt-3 flex flex-col gap-2">
            {own
              .filter((property) => property.rejectionReason)
              .map((property) => (
                <li key={property.id} className="rounded bg-error-container/50 p-3">
                  <p className="font-label text-label-md text-on-error-container">{property.title}</p>
                  <p className="mt-0.5 font-body text-body-md text-on-surface">{property.rejectionReason}</p>
                </li>
              ))}
          </ul>
        </section>
      )}

      <ConfirmationDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Supprimer cette annonce ?"
        description={deleteTarget ? `« ${deleteTarget.title} » sera définitivement supprimée.` : ''}
        confirmLabel="Supprimer"
        tone="danger"
      />
    </div>
  );
}
