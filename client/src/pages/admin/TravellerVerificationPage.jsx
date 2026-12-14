import { useEffect, useState } from 'react';
import { ShieldCheck, XCircle, CheckCircle2 } from 'lucide-react';
import { api } from '../../services/api';
import { StatusBadge } from '../../components/StatusBadge';

export function TravellerVerificationPage() {
  const [filter, setFilter] = useState('PENDING');
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    api
      .get('/admin/verifications', { params: { status: filter } })
      .then((res) => setUsers(res.data?.data?.users || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [filter]);

  const decide = async (userId, decision) => {
    let rejectionReason = '';
    if (decision === 'REJECTED') {
      const input = window.prompt('Reason for rejection:', 'Document details unclear');
      if (input === null) return;
      rejectionReason = input;
    }
    await api.patch(`/admin/verifications/${userId}`, { decision, rejectionReason });
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Traveller & User Verification</h1>
          <p className="text-sm text-slate-600">
            Approve or reject identity verification requests before travellers carry community parcels.
          </p>
        </div>

        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm bg-white"
        >
          <option value="PENDING">Pending Review</option>
          <option value="VERIFIED">Verified</option>
          <option value="REJECTED">Rejected</option>
          <option value="ALL">All Accounts</option>
        </select>
      </div>

      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Loading verification requests...
        </div>
      ) : users.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <ShieldCheck className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-3 text-sm text-slate-600">No verification requests in this filter.</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {users.map((u) => (
            <div
              key={u._id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-base font-bold text-slate-900">{u.name}</h3>
                  <p className="text-xs text-slate-500">
                    {u.email} • {u.phone} • Role: {u.role}
                  </p>
                </div>
                <StatusBadge status={u.verificationStatus} />
              </div>

              <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-700 space-y-1">
                <p>
                  <strong>Document Type:</strong> {u.verificationDetails?.documentType || 'Not provided'}
                </p>
                <p>
                  <strong>ID Last 4–6:</strong> {u.verificationDetails?.documentLast4 || '—'}
                </p>
                <p>
                  <strong>Vehicle / Travel Info:</strong> {u.verificationDetails?.vehicleInfo || '—'}
                </p>
                {u.verificationDetails?.notes && (
                  <p>
                    <strong>Applicant Notes:</strong> {u.verificationDetails.notes}
                  </p>
                )}
              </div>

              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => decide(u._id, 'VERIFIED')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emeraldBrand-600 px-4 py-2 text-xs font-bold text-white hover:bg-emeraldBrand-700"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Approve
                </button>
                <button
                  type="button"
                  onClick={() => decide(u._id, 'REJECTED')}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100"
                >
                  <XCircle className="h-3.5 w-3.5" />
                  Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
