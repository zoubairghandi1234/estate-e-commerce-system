import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, ExternalLink, Search, Trash2 } from 'lucide-react';
import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { CITIES, STATUS_META } from '../../utils/constants';
import { formatPrice } from '../../utils/format';
import PropertyThumb from '../../components/properties/PropertyThumb';

const STATUS_FILTERS = ['all', 'published', 'pending', 'rejected', 'changes_requested', 'draft', 'sold', 'rented', 'suspended'];

export default function AdminProperties() {
  const { properties, setPropertyStatus, deleteProperty, loading } = useData();
  const { toast } = useToast();
  const [status, setStatus] = useState('all');
  const [city, setCity] = useState('all');
  const [search, setSearch] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const visible = useMemo(() => {
    const query = search.toLowerCase().trim();
    return properties.filter((property) => {
      if (status !== 'all' && property.status !== status) return false;
      if (city !== 'all' && property.cityId !== city) return false;
      if (query && !`${property.title} ${property.reference} ${property.city} ${property.district}`.toLowerCase().includes(query)) return false;
      return true;
    });
  }, [properties, status, city, search]);

  const updateStatus = async (property, nextStatus, message) => {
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
      toast('Annonce supprimée de la plateforme.', 'info');
    } catch (error) {
      toast(error.message, 'error');
    } finally {
      setDeleteTarget(null);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-outline-variant bg-surface p-4">
        <p className="font-body text-body-md text-on-surface-variant">
          <span className="font-label text-label-lg tabular-nums text-on-surface">{visible.length}</span> annonce(s) affichée(s) sur {properties.length} au total.
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex items-center">
            <Search size={15} className="pointer-events-none absolute left-3 text-on-surface-variant" aria-hidden="true" />
            <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Titre, référence, ville…" className="field-input w-52 py-2 pl-9" aria-label="Rechercher un bien" />
          </div>
          <select value={city} onChange={(event) => setCity(event.target.value)} className="field-input w-auto py-2" aria-label="Filtrer par ville">
            <option value="all">Toutes les villes</option>
            {CITIES.map((item) => (
              <option key={item.id} value={item.id}>{item.name}</option>
            ))}
          </select>
          <select value={status} onChange={(event) => setStatus(event.target.value)} className="field-input w-auto py-2" aria-label="Filtrer par statut">
            {STATUS_FILTERS.map((value) => (
              <option key={value} value={value}>{value === 'all' ? 'Tous les statuts' : STATUS_META[value]?.label || value}</option>
            ))}
          </select>
        </div>
      </div>

      <DataTable
        title="Tous les biens de la plateforme"
        description="Supervisez, publiez, suspendez ou supprimez les annonces."
        columns={[
          {
            key: 'property',
            header: 'Référence & bien',
            render: (row) => (
              <div className="flex items-center gap-3">
                <PropertyThumb src={row.images?.[0]} />
                <div className="min-w-0">
                  <span className="block font-mono text-mono-sm text-on-surface-variant">{row.reference}</span>
                  <Link to={`/properties/${row.id}`} title={row.title}
                  className="block max-w-[280px] truncate font-title text-title-md text-on-surface hover:text-primary">{row.title}</Link>
                </div>
              </div>
            ),
          },
          { key: 'city', header: 'Ville', className: 'whitespace-nowrap', render: (row) => row.city },
          { key: 'price', header: 'Prix', className: 'whitespace-nowrap', render: (row) => <span className="font-label text-label-lg tabular-nums text-on-surface">{formatPrice(row)}</span> },
          { key: 'status', header: 'Statut', render: (row) => <StatusBadge status={row.status} /> },
          {
            key: 'actions',
            header: 'Actions',
            className: 'whitespace-nowrap text-right',
            headerClassName: 'text-right',
            render: (row) => (
              <div className="flex flex-wrap items-center justify-end gap-x-3 gap-y-1">
                {row.status === 'pending' ? (
                  <Link to={`/admin/properties/${row.id}/review`} className="font-label text-label-md text-primary hover:underline">Examiner</Link>
                ) : row.status === 'published' ? (
                  <>
                    <Link to={`/properties/${row.id}`} className="font-label text-label-md text-primary hover:underline">Voir</Link>
                    <button type="button" onClick={() => updateStatus(row, 'suspended', 'Annonce dépubliée.')} className="font-label text-label-md text-on-surface-variant hover:text-on-surface">Dépublier</button>
                  </>
                ) : row.status === 'suspended' ? (
                  <button type="button" onClick={() => updateStatus(row, 'published', 'Annonce republiée.')} className="font-label text-label-md text-success hover:underline">Republier</button>
                ) : (
                  <Link to={`/admin/properties/${row.id}/review`} className="font-label text-label-md text-primary hover:underline">Détails</Link>
                )}
                <button type="button" onClick={() => setDeleteTarget(row)} className="font-label text-label-md text-error hover:underline" aria-label={`Supprimer ${row.title}`}>
                  <Trash2 size={14} className="inline" />
                </button>
              </div>
            ),
          },
        ]}
        rows={visible}
        loading={loading}
        emptyTitle="Aucun bien dans ce filtre"
        emptyDescription="Modifiez les filtres ou la recherche pour afficher d’autres annonces."
        emptyIcon={Building2}
        footer={
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-body text-label-md text-on-surface-variant">
              {properties.filter((property) => property.status === 'published').length} annonce(s) publiée(s) • {properties.filter((property) => property.status === 'pending').length} en attente
            </span>
            <Link to="/admin/properties/pending" className="inline-flex items-center gap-1 font-label text-label-md text-primary hover:underline">
              Ouvrir la modération <ExternalLink size={13} aria-hidden="true" />
            </Link>
          </div>
        }
      />

      <ConfirmationDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Supprimer cette annonce ?"
        description={deleteTarget ? `« ${deleteTarget.title} » et toutes ses données associées seront définitivement supprimées.` : ''}
        confirmLabel="Supprimer définitivement"
        tone="danger"
      />
    </div>
  );
}
