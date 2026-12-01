import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardCheck, ExternalLink } from 'lucide-react';
import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import DataTableFilter from '../../components/common/DataTableFilter';
import ModerationReview from '../../components/admin/ModerationReview';
import EmptyState from '../../components/common/EmptyState';
import { useData } from '../../context/DataContext';
import { formatPrice } from '../../utils/format';
import PropertyThumb from '../../components/properties/PropertyThumb';

const FILTERS = [
  { id: 'pending', label: 'En attente' },
  { id: 'published', label: 'Approuvées' },
  { id: 'rejected', label: 'Rejetées' },
  { id: 'changes_requested', label: 'Modifications demandées' },
];

export default function AdminModeration() {
  const { properties, getUser, loading } = useData();
  const [filter, setFilter] = useState('pending');
  const queue = properties.filter((property) => property.status === filter);
  const [selectedId, setSelectedId] = useState(null);

  const selected = useMemo(() => {
    if (selectedId) return properties.find((property) => property.id === selectedId) || null;
    return queue[0] || null;
  }, [selectedId, properties, queue]);

  const counts = FILTERS.reduce((acc, item) => {
    acc[item.id] = properties.filter((property) => property.status === item.id).length;
    return acc;
  }, {});

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-body text-body-md text-on-surface-variant">
          Vérifiez les dossiers soumis par les propriétaires avant publication. Chaque décision est notifiée.
        </p>
        <DataTableFilter
          value={filter}
          onChange={(value) => {
            setFilter(value);
            setSelectedId(null);
          }}
          options={FILTERS.map((item) => ({ value: item.id, label: `${item.label} (${counts[item.id]})` }))}
        />
      </div>

      <DataTable
        title="File d’attente de modération"
        description="Cliquez sur un dossier pour l’examiner en détail."
        columns={[
          {
            key: 'property',
            header: 'Bien',
            render: (row) => (
              <div className="flex items-center gap-3">
                <PropertyThumb src={row.images?.[0]} />
                <div className="min-w-0">
                  <button type="button" onClick={() => setSelectedId(row.id)} title={row.title}
                    className="block max-w-[190px] truncate text-left font-title text-title-md text-on-surface hover:text-primary">
                    {row.title}
                  </button>
                  <span className="font-mono text-mono-sm text-on-surface-variant">{row.reference}</span>
                </div>
              </div>
            ),
          },
          { key: 'owner', header: 'Propriétaire', className: 'whitespace-nowrap', render: (row) => getUser(row.ownerId)?.name || '—' },
          { key: 'city', header: 'Ville', className: 'whitespace-nowrap', render: (row) => row.city },
          { key: 'type', header: 'Type', className: 'whitespace-nowrap', render: (row) => (row.transaction === 'sale' ? 'Achat' : 'Location') },
          { key: 'price', header: 'Prix', className: 'whitespace-nowrap', render: (row) => <span className="font-label text-label-lg tabular-nums text-on-surface">{formatPrice(row)}</span> },
          { key: 'status', header: 'Statut', render: (row) => <StatusBadge status={row.status} /> },
          {
            key: 'actions',
            header: '',
            className: 'whitespace-nowrap text-right',
            headerClassName: 'text-right',
            render: (row) => (
              <button
                type="button"
                onClick={() => setSelectedId(row.id)}
                className={`font-label text-label-md hover:underline ${selected?.id === row.id ? 'text-secondary' : 'text-primary'}`}
              >
                {selected?.id === row.id ? 'Sélectionnée' : 'Examiner'}
              </button>
            ),
          },
        ]}
        rows={queue}
        loading={loading}
        emptyTitle={filter === 'pending' ? 'Aucune annonce en attente' : 'Aucune annonce dans ce filtre'}
        emptyDescription={filter === 'pending' ? 'Tous les dossiers soumis ont été traités. Les nouvelles soumissions apparaîtront ici.' : 'Changez de filtre pour consulter les autres annonces.'}
        emptyIcon={ClipboardCheck}
        footer={
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-body text-label-md text-on-surface-variant">
              {queue.length} dossier(s) dans cette vue • {counts.pending} en attente au total
            </span>
            {selected && filter === 'pending' && (
              <Link to={`/admin/properties/${selected.id}/review`} className="inline-flex items-center gap-1 font-label text-label-md text-primary hover:underline">
                Ouvrir en plein écran <ExternalLink size={13} aria-hidden="true" />
              </Link>
            )}
          </div>
        }
      />

      {selected ? (
        <ModerationReview
          property={selected}
          onFinished={() => {
            setSelectedId(null);
          }}
        />
      ) : (
        <section className="rounded-md border border-outline-variant bg-surface">
          <EmptyState compact icon={ClipboardCheck} title="Aucun dossier sélectionné" description="Sélectionnez une annonce dans la file pour afficher son dossier d’inspection." />
        </section>
      )}
    </div>
  );
}
