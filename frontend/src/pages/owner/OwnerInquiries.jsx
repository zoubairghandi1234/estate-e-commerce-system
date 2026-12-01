import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageSquare } from 'lucide-react';
import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import DataTableFilter from '../../components/common/DataTableFilter';
import Modal from '../../components/common/Modal';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { formatDate } from '../../utils/format';

export default function OwnerInquiries() {
  const { user } = useAuth();
  const { inquiries, properties, replyToInquiry, setInquiryStatus } = useData();
  const { toast } = useToast();
  const [filter, setFilter] = useState('all');
  const [active, setActive] = useState(null);
  const [reply, setReply] = useState('');
  const [sending, setSending] = useState(false);

  const own = inquiries.filter((inquiry) => inquiry.ownerId === user?.id);
  const visible = own.filter((inquiry) => (filter === 'all' ? true : inquiry.status === filter));
  const getProperty = (id) => properties.find((property) => property.id === id);

  const openReply = (inquiry) => {
    setActive(inquiry);
    setReply(inquiry.reply || '');
    if (inquiry.status === 'sent') setInquiryStatus(inquiry.id, 'viewed').catch(() => {});
  };

  const sendReply = async () => {
    if (reply.trim().length < 3) {
      toast('Votre réponse est trop courte.', 'warning');
      return;
    }
    setSending(true);
    try {
      await replyToInquiry(active.id, reply.trim());
      toast('Votre réponse a été envoyée au client.', 'success');
      setActive(null);
      setReply('');
    } catch (error) {
      toast(error.message, 'error');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-body text-body-md text-on-surface-variant">
          Répondez aux messages de vos clients : questions, disponibilités et demandes de visite.
        </p>
        <DataTableFilter
          value={filter}
          onChange={setFilter}
          options={[
            { value: 'all', label: `Toutes (${own.length})` },
            { value: 'sent', label: `Nouvelles (${own.filter((item) => item.status === 'sent').length})` },
            { value: 'viewed', label: 'Vues' },
            { value: 'replied', label: 'Répondues' },
            { value: 'closed', label: 'Clôturées' },
          ]}
        />
      </div>

      <DataTable
        title="Messages & Demandes de visite"
        description="Chaque réponse est envoyée directement au client par email et dans son espace."
        columns={[
          {
            key: 'client',
            header: 'Client',
            className: 'whitespace-nowrap',
            render: (row) => (
              <div>
                <p className="font-title text-title-md text-on-surface">{row.clientName}</p>
                <p className="font-body text-label-md tabular-nums text-on-surface-variant">{row.clientPhone}</p>
              </div>
            ),
          },
          {
            key: 'property',
            header: 'Bien concerné',
            render: (row) => {
              const property = getProperty(row.propertyId);
              return property ? (
                <Link to={`/properties/${property.id}`} className="font-body text-body-md text-on-surface hover:text-primary">
                  {property.title}
                </Link>
              ) : (
                '—'
              );
            },
          },
          { key: 'message', header: 'Message', render: (row) => <span className="line-clamp-2 max-w-[260px]">{row.message}</span> },
          { key: 'createdAt', header: 'Date', className: 'whitespace-nowrap', render: (row) => <span className="tabular-nums">{formatDate(row.createdAt)}</span> },
          { key: 'status', header: 'Statut', render: (row) => <StatusBadge status={row.status} kind="inquiry" owner /> },
          {
            key: 'actions',
            header: 'Actions',
            className: 'whitespace-nowrap text-right',
            headerClassName: 'text-right',
            render: (row) => (
              <button
                type="button"
                onClick={() => openReply(row)}
                className={`rounded px-3 py-1.5 font-label text-label-md ${
                  row.status === 'replied' || row.status === 'closed'
                    ? 'border border-outline text-primary hover:bg-primary-container'
                    : 'bg-primary text-on-primary hover:opacity-95'
                }`}
              >
                {row.status === 'replied' || row.status === 'closed' ? 'Voir échange' : 'Répondre'}
              </button>
            ),
          },
        ]}
        rows={visible}
        emptyTitle="Aucune demande client"
        emptyDescription="Les demandes envoyées depuis vos annonces publiées apparaîtront ici."
        emptyIcon={MessageSquare}
      />

      <Modal
        open={Boolean(active)}
        onClose={() => setActive(null)}
        title={active ? `Répondre à ${active.clientName}` : 'Réponse'}
        description={active ? getProperty(active.propertyId)?.title : ''}
        footer={
          <>
            <button type="button" onClick={() => setActive(null)} className="btn-outline">Fermer</button>
            <button type="button" onClick={sendReply} disabled={sending} className="btn-primary disabled:opacity-60">
              {sending ? 'Envoi…' : 'Envoyer la réponse'}
            </button>
          </>
        }
      >
        {active && (
          <div className="flex flex-col gap-4">
            <div className="rounded bg-surface-container-low p-3">
              <p className="font-label text-label-md text-on-surface-variant">Message du client • {formatDate(active.createdAt)}</p>
              <p className="mt-1 font-body text-body-md text-on-surface">{active.message}</p>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <p className="font-body text-label-md text-on-surface-variant">Email : <span className="text-on-surface">{active.clientEmail}</span></p>
              <p className="font-body text-label-md text-on-surface-variant">Téléphone : <span className="tabular-nums text-on-surface">{active.clientPhone}</span></p>
            </div>
            <label className="flex flex-col gap-1.5">
              <span className="field-label">Votre réponse</span>
              <textarea
                rows={4}
                value={reply}
                onChange={(event) => setReply(event.target.value)}
                placeholder="Bonjour, je vous confirme la disponibilité du bien…"
                className="field-input resize-y"
              />
            </label>
          </div>
        )}
      </Modal>
    </div>
  );
}
