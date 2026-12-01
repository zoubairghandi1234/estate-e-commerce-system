import { INQUIRY_STATUS_META, STATUS_META, VISIT_STATUS_META } from '../../utils/constants';

export default function StatusBadge({ status, kind = 'property', owner = false, className = '', withDot = false }) {
  let meta;
  if (kind === 'inquiry') {
    const base = INQUIRY_STATUS_META[status] || INQUIRY_STATUS_META.sent;
    meta = owner ? { ...base, label: base.ownerLabel || base.label } : base;
  } else if (kind === 'visit') {
    meta = VISIT_STATUS_META[status] || VISIT_STATUS_META.pending;
  } else {
    meta = STATUS_META[status] || STATUS_META.draft;
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 font-label text-label-md ${meta.className} ${className}`}
    >
      {withDot && <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" aria-hidden="true" />}
      {meta.label}
    </span>
  );
}
