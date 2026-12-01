import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail } from 'lucide-react';
import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import DataTableFilter from '../../components/common/DataTableFilter';
import Modal from '../../components/common/Modal';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { formatDate } from '../../utils/format';

export default function AdminInquiries() {
  const { inquiries, properties, users, getUser, setInquiryStatus } = useData();
  const { toast } = useToast();
  const [filter, setFilter] = useState('all');
  const [active, setActive] = useState(null);

  const visible = inquiries.filter((inquiry) => (filter === 'all' ? true : inquiry.status === filter));
  const getProperty = (id) => properties.find((property) => property.id === id);

  const close = async (inquiry) => {
    try {
      await setInquiryStatus(inquiry.id, 'closed');
      toast('Demande clôturée.', 'info');
      setActive(null);
    } catch (error) {
      toast(error.message, 'error');
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-body text-body-md text-on-surface-variant">
          Supervision des échanges entre clients et propriétaires sur l’ensemble de la plateforme.
        </p>
        <DataTableFilter
          value={filter}
          onChange={setFilter}
          options={[
            { value: 'all', label: `Toutes (${inquiries.length})` },
            { value: 'sent', label: 'Envoyées' },
            { value: 'viewed', label: 'Vues' },
            { value: 'replied', label: 'Répondues' },
            { value: 'closed', label: 'Clôturées' },
          ]}
        />
      </div>

      <DataTable
        title="Demandes clients"
        description="Consultez les demandes et leur statut de traitement."
        columns={[
          { key: 'client', header: 'Client', className: 'whitespace-nowrap', render: (row) => <div><p className="font-title text-title-md text-on-surface">{row.clientName}</p><p className="font-body text-label-md text-on-surface-variant">{row.clientEmail}</p></div> },
          { key: 'owner', header: 'Propriétaire', className: 'whitespace-nowrap', render: (row) => getUser(row.ownerId)?.name || '—' },
          {
            key: 'property',
            header: 'Bien',
            render: (row) => {
              const property = getProperty(row.propertyId);
              return property ? <Link to={`/properties/${property.id}`} className="font-body text-body-md text-on-surface hover:text-primary">{property.title}</Link> : '—';
            },
          },
          { key: 'createdAt', header: 'Date', className: 'whitespace-nowrap', render: (row) => <span className="tabular-nums">{formatDate(row.createdAt)}</span> },
          { key: 'status', header: 'Statut', render: (row) => <StatusBadge status={row.status} kind="inquiry" /> },
          {
            key: 'actions',
            header: 'Actions',
            className: 'whitespace-nowrap text-right',
            headerClassName: 'text-right',
            render: (row) => (
              <button type="button" onClick={() => setActive(row)} className="font-label text-label-md text-primary hover:underline">Détails</button>
            ),
          },
        ]}
        rows={visible}
        emptyTitle="Aucune demande"
        emptyDescription="Les demandes envoyées depuis les annonces apparaîtront ici."
        emptyIcon={Mail}
        footer={<span className="font-body text-label-md text-on-surface-variant">{inquiries.filter((inquiry) => inquiry.status === 'sent').length} nouvelle(s) demande(s) non traitée(s) • {users.filter((user) => user.role === 'client').length} clients actifs</span>}
      />

      <Modal
        open={Boolean(active)}
        onClose={() => setActive(null)}
        title={active ? `Demande de ${active.clientName}` : 'Demande'}
        description={active ? getProperty(active.propertyId)?.title : ''}
        footer={
          <>
            <button type="button" onClick={() => setActive(null)} className="btn-outline">Fermer</button>
            {active && active.status !== 'closed' && (
              <button type="button" onClick={() => close(active)} className="btn-primary">Clôturer la demande</button>
            )}
          </>
        }
      >
        {active && (
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-mono-sm text-on-surface-variant">{active.id}</span>
              <StatusBadge status={active.status} kind="inquiry" />
            </div>
            <div className="rounded bg-surface-container-low p-3">
              <p className="font-label text-label-md text-on-surface-variant">Message envoyé le {formatDate(active.createdAt)}</p>
              <p className="mt-1 font-body text-body-md text-on-surface">{active.message}</p>
            </div>
            <div>
              <p className="font-label text-label-md text-on-surface-variant">Coordonnées du client</p>
              <p className="font-body text-body-md text-on-surface">{active.clientEmail}</p>
              <p className="font-body text-body-md tabular-nums text-on-surface">{active.clientPhone}</p>
            </div>
            {active.reply ? (
              <div className="rounded bg-success-container/60 p-3">
                <p className="font-label text-label-md text-on-success-container">Réponse du propriétaire • {formatDate(active.repliedAt)}</p>
                <p className="mt-1 font-body text-body-md text-on-success-container">{active.reply}</p>
              </div>
            ) : (
              <p className="rounded border border-outline-variant p-3 font-body text-body-md text-on-surface-variant">Aucune réponse du propriétaire pour le moment.</p>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
