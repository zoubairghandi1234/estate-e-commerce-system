import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays } from 'lucide-react';
import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import DataTableFilter from '../../components/common/DataTableFilter';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { formatDate, formatShortDate } from '../../utils/format';

export default function ClientVisits() {
  const { user } = useAuth();
  const { visits, properties, getUser, setVisitStatus } = useData();
  const { toast } = useToast();
  const [filter, setFilter] = useState('all');
  const [cancelId, setCancelId] = useState(null);
  const myVisits = visits.filter((visit) => visit.clientId === user?.id);
  const visible = myVisits.filter((visit) => (filter === 'all' ? true : visit.status === filter));

  const getProperty = (id) => properties.find((property) => property.id === id);

  const cancel = async () => {
    try {
      await setVisitStatus(cancelId, 'cancelled');
      toast('Votre demande de visite a été annulée.', 'info');
    } catch (error) {
      toast(error.message, 'error');
    } finally {
      setCancelId(null);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-body text-body-md text-on-surface-variant">
          Suivez vos demandes de visite : en attente de confirmation, confirmées ou effectuées.
        </p>
        <DataTableFilter
          value={filter}
          onChange={setFilter}
          options={[
            { value: 'all', label: `Toutes (${myVisits.length})` },
            { value: 'pending', label: 'En attente' },
            { value: 'confirmed', label: 'Confirmées' },
            { value: 'completed', label: 'Effectuées' },
            { value: 'cancelled', label: 'Annulées' },
          ]}
        />
      </div>

      <DataTable
        title="Mes demandes de visite"
        description="Le propriétaire confirme ou propose un autre créneau sous 24 h."
        columns={[
          {
            key: 'property',
            header: 'Bien',
            render: (row) => {
              const property = getProperty(row.propertyId);
              return property ? (
                <Link to={`/properties/${property.id}`} className="line-clamp-2 block max-w-[260px] font-title text-title-md text-on-surface hover:text-primary">
                  {property.title}
                </Link>
              ) : (
                <span className="font-title text-title-md text-on-surface">Bien retiré</span>
              );
            },
          },
          {
            key: 'owner',
            header: 'Propriétaire',
            render: (row) => getUser(row.ownerId)?.name || '—',
          },
          {
            key: 'date',
            header: 'Créneau',
            render: (row) => (
              <span className="whitespace-nowrap tabular-nums">
                {formatShortDate(row.date)} • {row.time}
              </span>
            ),
          },
          {
            key: 'createdAt',
            header: 'Demandée le',
            render: (row) => <span className="tabular-nums">{formatDate(row.createdAt)}</span>,
          },
          { key: 'status', header: 'Statut', render: (row) => <StatusBadge status={row.status} kind="visit" /> },
          {
            key: 'actions',
            header: 'Actions',
            className: 'whitespace-nowrap text-right',
            headerClassName: 'text-right',
            render: (row) =>
              ['pending', 'confirmed'].includes(row.status) ? (
                <button type="button" onClick={() => setCancelId(row.id)} className="font-label text-label-md text-error hover:underline">
                  Annuler
                </button>
              ) : (
                <Link to={`/properties/${row.propertyId}`} className="font-label text-label-md text-primary hover:underline">
                  Voir
                </Link>
              ),
          },
        ]}
        rows={visible}
        emptyTitle="Aucune demande de visite"
        emptyDescription="Depuis la fiche d’un bien, cliquez sur « Demander une visite » pour choisir un créneau."
        emptyIcon={CalendarDays}
        emptyAction={<Link to="/recherche" className="btn-primary">Explorer les biens</Link>}
      />

      <ConfirmationDialog
        open={Boolean(cancelId)}
        onClose={() => setCancelId(null)}
        onConfirm={cancel}
        title="Annuler cette visite ?"
        description="Le propriétaire sera informé de l’annulation. Vous pourrez demander un autre créneau à tout moment."
        confirmLabel="Annuler la visite"
        cancelLabel="Conserver"
        tone="danger"
      />
    </div>
  );
}
