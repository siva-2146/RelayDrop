import { useEffect, useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { api } from '../../services/api';
import { StatusBadge } from '../../components/StatusBadge';

export function ComplaintManagementPage() {
  const [complaints, setComplaints] = useState([]);
  const [responses, setResponses] = useState({});
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    api
      .get('/admin/complaints')
      .then((res) => setComplaints(res.data?.data?.complaints || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const handleUpdate = async (id, status, deliveryResolutionStatus = '') => {
    await api.patch(`/admin/complaints/${id}`, {
      status,
      adminResponse: responses[id] || `Marked ${status} by administrator.`,
      deliveryResolutionStatus: deliveryResolutionStatus || undefined,
    });
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Complaint Management</h1>
        <p className="text-sm text-slate-600">
          Investigate disputed deliveries, inspect evidence, and record admin resolutions.
        </p>
      </div>

      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Loading complaints...
        </div>
      ) : complaints.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <AlertTriangle className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-3 text-sm text-slate-600">No complaints have been filed.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {complaints.map((c) => (
            <div
              key={c._id}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2.5">
                    <h3 className="text-base font-bold text-slate-900">{c.reason}</h3>
                    <StatusBadge status={c.status} />
                  </div>
                  <p className="mt-1 text-xs text-slate-600">
                    Parcel: <strong>{c.deliveryId?.requestId?.parcelName || 'Delivery'}</strong> •
                    Reported by <strong>{c.reportedBy?.name}</strong> against{' '}
                    <strong>{c.reportedUser?.name}</strong>
                  </p>
                </div>
                <span className="text-xs text-slate-400">
                  {new Date(c.createdAt).toLocaleString()}
                </span>
              </div>

              <p className="rounded-xl bg-slate-50 p-3.5 text-sm text-slate-700">{c.description}</p>

              {c.evidence && (
                <img
                  src={c.evidence}
                  alt="Complaint evidence"
                  className="max-h-48 rounded-xl border border-slate-200 object-cover"
                />
              )}

              {c.adminResponse && (
                <div className="rounded-xl border border-brand-200 bg-brand-50 p-3 text-xs text-brand-900">
                  <strong>Current Admin Response:</strong> {c.adminResponse}
                </div>
              )}

              <div className="space-y-3 border-t border-slate-100 pt-3">
                <textarea
                  rows={2}
                  value={responses[c._id] ?? c.adminResponse ?? ''}
                  onChange={(e) => setResponses({ ...responses, [c._id]: e.target.value })}
                  placeholder="Write investigation response to both parties..."
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleUpdate(c._id, 'UNDER_REVIEW')}
                    className="rounded-xl bg-amber-500 px-3.5 py-2 text-xs font-bold text-white hover:bg-amber-600"
                  >
                    Mark Under Review
                  </button>
                  <button
                    type="button"
                    onClick={() => handleUpdate(c._id, 'RESOLVED', 'DELIVERED')}
                    className="rounded-xl bg-emeraldBrand-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emeraldBrand-700"
                  >
                    Resolve (Mark Delivered)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleUpdate(c._id, 'RESOLVED', 'CANCELLED')}
                    className="rounded-xl bg-brand-700 px-3.5 py-2 text-xs font-bold text-white hover:bg-brand-800"
                  >
                    Resolve (Cancel Delivery)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleUpdate(c._id, 'DISMISSED')}
                    className="rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
