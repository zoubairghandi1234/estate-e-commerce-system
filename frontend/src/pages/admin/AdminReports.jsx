import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Flag, XCircle } from 'lucide-react';
import DataTable from '../../components/common/DataTable';
import DataTableFilter from '../../components/common/DataTableFilter';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { formatDate } from '../../utils/format';

export default function AdminReports() {
  const { reports, setReportStatus } = useData();
  const { toast } = useToast();
  const [filter, setFilter] = useState('open');

  const visible = reports.filter((report) => (filter === 'all' ? true : report.status === filter));

  const update = async (report, status) => {
    try {
      await setReportStatus(report.id, status);
      toast(status === 'resolved' ? 'Signalement résolu.' : 'Signalement classé sans suite.', status === 'resolved' ? 'success' : 'info');
    } catch (error) {
      toast(error.message, 'error');
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-body text-body-md text-on-surface-variant">
          Traitez les signalements envoyés par les utilisateurs concernant les annonces.
        </p>
        <DataTableFilter
          value={filter}
          onChange={setFilter}
          options={[
            { value: 'open', label: `Ouverts (${reports.filter((report) => report.status === 'open').length})` },
            { value: 'resolved', label: 'Résolus' },
            { value: 'all', label: `Tous (${reports.length})` },
          ]}
        />
      </div>

      <DataTable
        title="Signalements"
        description="Chaque signalement est lié à une annonce et un utilisateur."
        columns={[
          { key: 'reason', header: 'Motif', render: (row) => <span className="font-label text-label-md text-on-surface">{row.reason}</span> },
          {
            key: 'property',
            header: 'Annonce concernée',
            render: (row) =>
              row.property ? (
                <div>
                  <Link to={`/properties/${row.property.id}`} className="font-body text-body-md text-on-surface hover:text-primary">{row.property.title}</Link>
                  <span className="block font-mono text-mono-sm text-on-surface-variant">{row.property.reference}</span>
                </div>
              ) : (
                'Annonce supprimée'
              ),
          },
          { key: 'reporter', header: 'Signalé par', render: (row) => row.reporterName },
          { key: 'details', header: 'Détails', render: (row) => <span className="line-clamp-2 max-w-[280px]">{row.details}</span> },
          { key: 'createdAt', header: 'Date', render: (row) => <span className="tabular-nums">{formatDate(row.createdAt)}</span> },
          {
            key: 'status',
            header: 'Statut',
            render: (row) => (
              <span className={`inline-flex rounded-full px-2.5 py-1 font-label text-label-md ${row.status === 'open' ? 'bg-warning-container text-on-warning-container' : 'bg-success-container text-on-success-container'}`}>
                {row.status === 'open' ? 'Ouvert' : 'Résolu'}
              </span>
            ),
          },
          {
            key: 'actions',
            header: 'Actions',
            className: 'text-right',
            headerClassName: 'text-right',
            render: (row) =>
              row.status === 'open' ? (
                <div className="flex items-center justify-end gap-3">
                  <button type="button" onClick={() => update(row, 'resolved')} className="inline-flex items-center gap-1 font-label text-label-md text-success hover:underline">
                    <CheckCircle2 size={13} aria-hidden="true" /> Résoudre
                  </button>
                  <button type="button" onClick={() => update(row, 'dismissed')} className="inline-flex items-center gap-1 font-label text-label-md text-on-surface-variant hover:text-on-surface">
                    <XCircle size={13} aria-hidden="true" /> Classer
                  </button>
                </div>
              ) : (
                <span className="font-body text-label-md text-on-surface-variant">{formatDate(row.resolvedAt)}</span>
              ),
          },
        ]}
        rows={visible}
        emptyTitle="Aucun signalement"
        emptyDescription="Les signalements des utilisateurs apparaîtront ici."
        emptyIcon={Flag}
        footer={<span className="font-body text-label-md text-on-surface-variant">{reports.filter((report) => report.status === 'open').length} signalement(s) ouvert(s) nécessitent une attention.</span>}
      />
    </div>
  );
}
