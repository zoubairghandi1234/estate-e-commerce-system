import { useMemo, useState } from 'react';
import { Ban, CheckCircle2, Search, Shield, UserCog, Users } from 'lucide-react';
import DataTable from '../../components/common/DataTable';
import Avatar from '../../components/common/Avatar';
import DataTableFilter from '../../components/common/DataTableFilter';
import Modal from '../../components/common/Modal';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { formatDate } from '../../utils/format';

const ROLE_META = {
  admin: { label: 'Administrateur', className: 'bg-primary-container text-on-primary-container' },
  owner: { label: 'Propriétaire', className: 'bg-secondary-container text-on-secondary-container' },
  client: { label: 'Client', className: 'bg-surface-container text-on-surface-variant' },
};

export default function AdminUsers({ roleFilter = 'all' }) {
  const { users, properties, inquiries, updateUserStatus, updateUserRole } = useData();
  const { toast } = useToast();
  const [role, setRole] = useState(roleFilter);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [roleTarget, setRoleTarget] = useState(null);
  const [nextRole, setNextRole] = useState('client');
  const [statusTarget, setStatusTarget] = useState(null);

  const visible = useMemo(() => {
    const query = search.toLowerCase().trim();
    return users.filter((user) => {
      if (role !== 'all' && user.role !== role) return false;
      if (statusFilter === 'active' && user.status !== 'active') return false;
      if (statusFilter === 'suspended' && user.status !== 'suspended') return false;
      if (query && !`${user.name} ${user.email} ${user.city}`.toLowerCase().includes(query)) return false;
      return true;
    });
  }, [users, role, search, statusFilter]);

  const countFor = (user) => {
    if (user.role === 'owner') return `${properties.filter((property) => property.ownerId === user.id).length} annonce(s)`;
    if (user.role === 'client') return `${inquiries.filter((inquiry) => inquiry.clientId === user.id).length} demande(s)`;
    return '—';
  };

  const openRole = (user) => {
    setRoleTarget(user);
    setNextRole(user.role === 'client' ? 'owner' : 'client');
  };

  const saveRole = async () => {
    try {
      await updateUserRole(roleTarget.id, nextRole);
      toast(`Rôle mis à jour : ${roleTarget.name} est désormais ${ROLE_META[nextRole].label.toLowerCase()}.`, 'success');
      setRoleTarget(null);
    } catch (error) {
      toast(error.message, 'error');
    }
  };

  const toggleStatus = async () => {
    const next = statusTarget.status === 'suspended' ? 'active' : 'suspended';
    try {
      await updateUserStatus(statusTarget.id, next);
      toast(next === 'suspended' ? 'Compte suspendu. L’utilisateur ne peut plus se connecter.' : 'Compte réactivé.', next === 'suspended' ? 'warning' : 'success');
    } catch (error) {
      toast(error.message, 'error');
    } finally {
      setStatusTarget(null);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <DataTableFilter
          value={role}
          onChange={setRole}
          options={[
            { value: 'all', label: `Tous (${users.length})` },
            { value: 'owner', label: `Propriétaires (${users.filter((user) => user.role === 'owner').length})` },
            { value: 'client', label: `Clients (${users.filter((user) => user.role === 'client').length})` },
            { value: 'admin', label: `Admins (${users.filter((user) => user.role === 'admin').length})` },
          ]}
        />
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex items-center">
            <Search size={15} className="pointer-events-none absolute left-3 text-on-surface-variant" aria-hidden="true" />
            <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Rechercher un utilisateur…" className="field-input w-56 py-2 pl-9" aria-label="Rechercher un utilisateur" />
          </div>
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="field-input w-auto py-2" aria-label="Filtrer par statut">
            <option value="all">Tous les statuts</option>
            <option value="active">Actifs</option>
            <option value="suspended">Suspendus</option>
          </select>
        </div>
      </div>

      <DataTable
        title="Gestion des utilisateurs"
        description="Consultez les comptes, modifiez les rôles et suspendez les accès si nécessaire."
        columns={[
          {
            key: 'user',
            header: 'Utilisateur',
            render: (row) => (
              <div className="flex items-center gap-3">
                <Avatar src={row.avatar} name={row.name} size="sm" />
                <div className="min-w-0">
                  <p className="truncate font-title text-title-md text-on-surface">{row.name}</p>
                  <p className="truncate font-body text-label-md text-on-surface-variant">{row.email}</p>
                </div>
              </div>
            ),
          },
          { key: 'city', header: 'Ville', render: (row) => row.city || '—' },
          {
            key: 'role',
            header: 'Rôle',
            render: (row) => (
              <span className={`inline-flex rounded px-2.5 py-1 font-label text-label-md ${ROLE_META[row.role]?.className || ''}`}>
                {ROLE_META[row.role]?.label || row.role}
              </span>
            ),
          },
          { key: 'activity', header: 'Activité', render: (row) => <span className="tabular-nums">{countFor(row)}</span> },
          {
            key: 'status',
            header: 'Statut',
            render: (row) => (
              <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-label text-label-md ${row.status === 'suspended' ? 'bg-error-container text-on-error-container' : 'bg-success-container text-on-success-container'}`}>
                {row.status === 'suspended' ? <Ban size={12} aria-hidden="true" /> : <CheckCircle2 size={12} aria-hidden="true" />}
                {row.status === 'suspended' ? 'Suspendu' : 'Actif'}
              </span>
            ),
          },
          { key: 'memberSince', header: 'Membre depuis', render: (row) => <span className="tabular-nums">{row.memberSince || formatDate(row.createdAt)}</span> },
          {
            key: 'actions',
            header: 'Actions',
            className: 'text-right',
            headerClassName: 'text-right',
            render: (row) => (
              <div className="flex flex-wrap items-center justify-end gap-x-3 gap-y-1">
                <button type="button" onClick={() => openRole(row)} className="inline-flex items-center gap-1 font-label text-label-md text-primary hover:underline">
                  <UserCog size={13} aria-hidden="true" /> Rôle
                </button>
                {row.role !== 'admin' && (
                  <button type="button" onClick={() => setStatusTarget(row)} className={`inline-flex items-center gap-1 font-label text-label-md hover:underline ${row.status === 'suspended' ? 'text-success' : 'text-error'}`}>
                    {row.status === 'suspended' ? <CheckCircle2 size={13} aria-hidden="true" /> : <Ban size={13} aria-hidden="true" />}
                    {row.status === 'suspended' ? 'Réactiver' : 'Suspendre'}
                  </button>
                )}
              </div>
            ),
          },
        ]}
        rows={visible}
        emptyTitle="Aucun utilisateur dans ce filtre"
        emptyDescription="Essayez un autre rôle ou une autre recherche."
        emptyIcon={Users}
        footer={
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-body text-label-md text-on-surface-variant">
              {users.filter((user) => user.status === 'active').length} compte(s) actif(s) • {users.filter((user) => user.status === 'suspended').length} suspendu(s)
            </span>
            <span className="inline-flex items-center gap-1 font-label text-label-md text-on-surface-variant">
              <Shield size={13} aria-hidden="true" /> Les administrateurs ne peuvent pas être suspendus.
            </span>
          </div>
        }
      />

      <Modal
        open={Boolean(roleTarget)}
        onClose={() => setRoleTarget(null)}
        title="Modifier le rôle"
        description={roleTarget ? `${roleTarget.name} — ${roleTarget.email}` : ''}
        size="sm"
        footer={
          <>
            <button type="button" onClick={() => setRoleTarget(null)} className="btn-outline">Annuler</button>
            <button type="button" onClick={saveRole} className="btn-primary">Enregistrer</button>
          </>
        }
      >
        <div className="flex flex-col gap-2">
          {[
            { value: 'client', label: 'Client', text: 'Peut rechercher, sauvegarder et contacter les propriétaires.' },
            { value: 'owner', label: 'Propriétaire', text: 'Peut publier des annonces et gérer les demandes reçues.' },
          ].map((option) => (
            <label key={option.value} className={`flex cursor-pointer items-start gap-2 rounded border-2 p-3 ${nextRole === option.value ? 'border-primary bg-primary-container/40' : 'border-outline'}`}>
              <input type="radio" name="next-role" value={option.value} checked={nextRole === option.value} onChange={() => setNextRole(option.value)} className="mt-1 h-4 w-4 text-primary focus:ring-primary" />
              <span>
                <span className="block font-label text-label-md text-on-surface">{option.label}</span>
                <span className="block font-body text-label-md text-on-surface-variant">{option.text}</span>
              </span>
            </label>
          ))}
        </div>
      </Modal>

      <ConfirmationDialog
        open={Boolean(statusTarget)}
        onClose={() => setStatusTarget(null)}
        onConfirm={toggleStatus}
        title={statusTarget?.status === 'suspended' ? 'Réactiver ce compte ?' : 'Suspendre ce compte ?'}
        description={statusTarget ? (statusTarget.status === 'suspended' ? `${statusTarget.name} pourra à nouveau se connecter.` : `${statusTarget.name} ne pourra plus se connecter ni publier d’annonces.`) : ''}
        confirmLabel={statusTarget?.status === 'suspended' ? 'Réactiver' : 'Suspendre'}
        tone={statusTarget?.status === 'suspended' ? 'success' : 'danger'}
      />
    </div>
  );
}
