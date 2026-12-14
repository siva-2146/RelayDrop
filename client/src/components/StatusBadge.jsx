const STATUS_MAP = {
  REQUESTED: 'bg-amber-100 text-amber-800 border-amber-200',
  OPEN: 'bg-blue-100 text-blue-800 border-blue-200',
  MATCHED: 'bg-indigo-100 text-indigo-800 border-indigo-200',
  ACCEPTED: 'bg-blue-100 text-blue-800 border-blue-200',
  PICKED_UP: 'bg-cyan-100 text-cyan-800 border-cyan-200',
  IN_TRANSIT: 'bg-indigo-100 text-indigo-800 border-indigo-200',
  DELIVERED: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  COMPLETED: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  CANCELLED: 'bg-slate-200 text-slate-700 border-slate-300',
  DISPUTED: 'bg-rose-100 text-rose-800 border-rose-200',
  UNVERIFIED: 'bg-slate-100 text-slate-700 border-slate-200',
  PENDING: 'bg-amber-100 text-amber-800 border-amber-200',
  VERIFIED: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  REJECTED: 'bg-rose-100 text-rose-800 border-rose-200',
  ACTIVE: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  SUSPENDED: 'bg-rose-100 text-rose-800 border-rose-200',
  UNDER_REVIEW: 'bg-amber-100 text-amber-800 border-amber-200',
  RESOLVED: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  DISMISSED: 'bg-slate-200 text-slate-700 border-slate-300',
};

export function StatusBadge({ status }) {
  const cls = STATUS_MAP[status] || 'bg-slate-100 text-slate-700 border-slate-200';
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${cls}`}
    >
      {String(status || '').replace(/_/g, ' ')}
    </span>
  );
}
