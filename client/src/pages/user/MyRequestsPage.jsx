import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, Search, XCircle, Plus } from 'lucide-react';
import { api } from '../../services/api';
import { StatusBadge } from '../../components/StatusBadge';

export function MyRequestsPage() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadRequests = () => {
    setLoading(true);
    api
      .get('/deliveries/requests/my')
      .then((res) => setRequests(res.data?.data?.requests || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadRequests();
  }, []);

  const handleCancel = async (id) => {
    setError('');
    try {
      await api.patch(`/deliveries/requests/${id}/cancel`);
      loadRequests();
    } catch (err) {
      setError(err.message || 'Could not cancel request');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">My Delivery Requests</h1>
          <p className="text-sm text-slate-600">
            View all parcels you posted and find matching travellers.
          </p>
        </div>
        <Link
          to="/dashboard/create-request"
          className="inline-flex items-center gap-2 rounded-xl bg-brand-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-brand-800"
        >
          <Plus className="h-4 w-4" />
          Create Request
        </Link>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">
          {error}
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          Loading requests...
        </div>
      ) : requests.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <Package className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-3 text-sm font-semibold text-slate-700">No delivery requests yet</p>
          <Link
            to="/dashboard/create-request"
            className="mt-4 inline-block rounded-xl bg-brand-700 px-4 py-2 text-xs font-bold text-white"
          >
            Post Your First Parcel
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {requests.map((r) => (
            <div
              key={r._id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-base font-bold text-slate-900">{r.parcelName}</h3>
                    <p className="text-xs text-slate-500">
                      {r.parcelCategory} • {r.parcelSize} ({r.parcelWeight} kg) • Reward: ${r.reward}
                    </p>
                  </div>
                  <StatusBadge status={r.status} />
                </div>

                {r.parcelImage && (
                  <img
                    src={r.parcelImage}
                    alt={r.parcelName}
                    className="mt-3 h-36 w-full rounded-xl object-cover border border-slate-100"
                  />
                )}

                <div className="mt-3 rounded-xl bg-slate-50 p-3 text-xs text-slate-700 space-y-1">
                  <p>
                    <strong>Pickup:</strong> {r.pickupAddress}
                  </p>
                  <p>
                    <strong>Delivery:</strong> {r.deliveryAddress}
                  </p>
                  <p>
                    <strong>Deadline:</strong> {new Date(r.deliveryDeadline).toLocaleDateString()}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
                {['OPEN', 'MATCHED'].includes(r.status) && (
                  <Link
                    to={`/dashboard/find-travellers?requestId=${r._id}`}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emeraldBrand-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emeraldBrand-700"
                  >
                    <Search className="h-3.5 w-3.5" />
                    Find Matching Travellers
                  </Link>
                )}
                {r.status === 'OPEN' && (
                  <button
                    type="button"
                    onClick={() => handleCancel(r._id)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    Cancel
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
