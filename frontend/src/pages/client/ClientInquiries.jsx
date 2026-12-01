import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, MessageSquareReply } from 'lucide-react';
import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import DataTableFilter from '../../components/common/DataTableFilter';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { formatDate } from '../../utils/format';

export default function ClientInquiries() {
  const { user } = useAuth();
  const { inquiries, properties, getUser } = useData();
  const [filter, setFilter] = useState('all');
  const myInquiries = inquiries.filter((inquiry) => inquiry.clientId === user?.id);
  const visible = myInquiries.filter((inquiry) => (filter === 'all' ? true : inquiry.status === filter));

  const getProperty = (id) => properties.find((property) => property.id === id);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-body text-body-md text-on-surface-variant">
          Suivez l’état de vos messages envoyés aux propriétaires et consultez leurs réponses.
        </p>
        <DataTableFilter
          value={filter}
          onChange={setFilter}
          options={[
            { value: 'all', label: `Toutes (${myInquiries.length})` },
            { value: 'sent', label: 'Envoyées' },
            { value: 'viewed', label: 'Vues' },
            { value: 'replied', label: 'Répondues' },
            { value: 'closed', label: 'Clôturées' },
          ]}
        />
      </div>

      <DataTable
        title="Mes demandes envoyées"
        description="Chaque demande est transmise directement au propriétaire du bien."
        columns={[
          {
            key: 'property',
            header: 'Bien',
            render: (row) => {
              const property = getProperty(row.propertyId);
              return property ? (
                <Link to={`/properties/${property.id}`} className="font-title text-title-md text-on-surface hover:text-primary">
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
            key: 'createdAt',
            header: 'Date',
            render: (row) => <span className="tabular-nums">{formatDate(row.createdAt)}</span>,
          },
          {
            key: 'message',
            header: 'Message',
            render: (row) => <span className="line-clamp-2 max-w-[260px]">{row.message}</span>,
          },
          { key: 'status', header: 'Statut', render: (row) => <StatusBadge status={row.status} kind="inquiry" /> },
          {
            key: 'actions',
            header: 'Actions',
            className: 'text-right',
            headerClassName: 'text-right',
            render: (row) => (
              <Link to={`/properties/${row.propertyId}`} className="font-label text-label-md text-primary hover:underline">
                Voir
              </Link>
            ),
          },
        ]}
        rows={visible}
        emptyTitle="Aucune demande dans ce filtre"
        emptyDescription="Contactez un propriétaire depuis la fiche d’un bien pour démarrer une conversation."
        emptyIcon={Mail}
        emptyAction={<Link to="/recherche" className="btn-primary">Explorer les biens</Link>}
        footer={
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-body text-label-md text-on-surface-variant">
              Les réponses des propriétaires apparaissent ci-dessous une fois reçues.
            </span>
            <span className="font-label text-label-md tabular-nums text-on-surface-variant">{visible.length} demande(s)</span>
          </div>
        }
      />

      <section className="flex flex-col gap-4">
        <h2 className="font-headline text-headline-sm text-on-surface">Réponses reçues</h2>
        {myInquiries.filter((inquiry) => inquiry.reply).length ? (
          myInquiries
            .filter((inquiry) => inquiry.reply)
            .map((inquiry) => {
              const property = getProperty(inquiry.propertyId);
              return (
                <article key={inquiry.id} className="rounded-md border border-outline-variant bg-surface p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <MessageSquareReply size={18} className="text-success" aria-hidden="true" />
                      <h3 className="font-title text-title-md text-on-surface">{property?.title || 'Bien retiré'}</h3>
                    </div>
                    <StatusBadge status={inquiry.status} kind="inquiry" />
                  </div>
                  <p className="mt-2 border-l-2 border-outline-variant pl-3 font-body text-body-md text-on-surface-variant">
                    « {inquiry.message} »
                  </p>
                  <div className="mt-3 rounded bg-success-container/60 p-3">
                    <p className="font-label text-label-md text-on-success-container">
                      Réponse de {getUser(inquiry.ownerId)?.name || 'propriétaire'} • {formatDate(inquiry.repliedAt)}
                    </p>
                    <p className="mt-1 font-body text-body-md text-on-success-container">{inquiry.reply}</p>
                  </div>
                </article>
              );
            })
        ) : (
          <p className="rounded-md border border-outline-variant bg-surface p-5 font-body text-body-md text-on-surface-variant">
            Vous n’avez pas encore reçu de réponse. Les propriétaires répondent généralement sous 48 h.
          </p>
        )}
      </section>
    </div>
  );
}
