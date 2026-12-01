import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, Check, X } from 'lucide-react';
import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import DataTableFilter from '../../components/common/DataTableFilter';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { formatDate, formatShortDate } from '../../utils/format';

export default function OwnerVisits() {
  const { user } = useAuth();
  const { visits, properties, getUser, setVisitStatus } = useData();
  const { toast } = useToast();
  const [filter, setFilter] = useState('all');

  const own = visits.filter((visit) => visit.ownerId === user?.id);
  const visible = own.filter((visit) => (filter === 'all' ? true : visit.status === filter));
  const getProperty = (id) => properties.find((property) => property.id === id);

  const update = async (visit, status) => {
    try {
      await setVisitStatus(visit.id, status);
      toast(status === 'confirmed' ? 'Visite confirmée. Le client a été notifié.' : status === 'declined' ? 'Visite refusée.' : 'Visite mise à jour.', status === 'confirmed' ? 'success' : 'info');
    } catch (error) {
      toast(error.message, 'error');
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-body text-body-md text-on-surface-variant">
          Confirmez les créneaux demandés par les clients ou proposez-leur un autre horaire par message.
        </p>
        <DataTableFilter
          value={filter}
          onChange={setFilter}
          options={[
            { value: 'all', label: `Toutes (${own.length})` },
            { value: 'pending', label: 'En attente' },
            { value: 'confirmed', label: 'Confirmées' },
            { value: 'completed', label: 'Effectuées' },
            { value: 'declined', label: 'Refusées' },
          ]}
        />
      </div>

      <DataTable
        title="Demandes de visite reçues"
        description="Planifiez les visites de vos biens et gardez une trace de chaque rendez-vous."
        columns={[
          {
            key: 'client',
            header: 'Client',
            render: (row) => (
              <div className="whitespace-nowrap">
                <p className="font-title text-title-md text-on-surface">{row.clientName}</p>
                <p className="font-body text-label-md tabular-nums text-on-surface-variant">{row.clientPhone}</p>
              </div>
            ),
          },
          {
            key: 'property',
            header: 'Bien',
            render: (row) => {
              const property = getProperty(row.propertyId);
              return property ? (
                <Link to={`/properties/${property.id}`} className="line-clamp-2 block max-w-[190px] font-body text-body-md text-on-surface hover:text-primary">
                  {property.title}
                </Link>
              ) : (
                '—'
              );
            },
          },
          {
            key: 'date',
            header: 'Créneau demandé',
            render: (row) => <span className="whitespace-nowrap tabular-nums">{formatShortDate(row.date)} • {row.time}</span>,
          },
          { key: 'createdAt', header: 'Demandée le', className: 'whitespace-nowrap', render: (row) => <span className="tabular-nums">{formatDate(row.createdAt)}</span> },
          { key: 'note', header: 'Note', render: (row) => <span className="line-clamp-2 max-w-[200px]">{row.note || '—'}</span> },
          { key: 'status', header: 'Statut', render: (row) => <StatusBadge status={row.status} kind="visit" /> },
          {
            key: 'actions',
            header: 'Actions',
            className: 'whitespace-nowrap text-right',
            headerClassName: 'text-right',
            render: (row) =>
              row.status === 'pending' ? (
                <div className="flex items-center justify-end gap-2">
                  <button type="button" onClick={() => update(row, 'confirmed')} className="inline-flex items-center gap-1 rounded bg-success px-2.5 py-1.5 font-label text-label-md text-on-success hover:opacity-90">
                    <Check size={13} aria-hidden="true" /> Confirmer
                  </button>
                  <button type="button" onClick={() => update(row, 'declined')} className="inline-flex items-center gap-1 rounded border border-outline px-2.5 py-1.5 font-label text-label-md text-error hover:bg-error-container">
                    <X size={13} aria-hidden="true" /> Refuser
                  </button>
                </div>
              ) : row.status === 'confirmed' ? (
                <button type="button" onClick={() => update(row, 'completed')} className="font-label text-label-md text-primary hover:underline">
                  Marquer effectuée
                </button>
              ) : (
                <Link to={`/properties/${row.propertyId}`} className="font-label text-label-md text-primary hover:underline">Voir le bien</Link>
              ),
          },
        ]}
        rows={visible}
        emptyTitle="Aucune demande de visite"
        emptyDescription="Les clients peuvent demander une visite directement depuis vos fiches de biens publiées."
        emptyIcon={CalendarDays}
      />
    </div>
  );
}
