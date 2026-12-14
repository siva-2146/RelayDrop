import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Truck, ArrowRight } from 'lucide-react';
import { api } from '../../services/api';
import { StatusBadge } from '../../components/StatusBadge';

export function ActiveDeliveriesPage() {
  const [deliveries, setDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    api
      .get('/deliveries/my')
      .then((res) => {
        const list = (res.data?.data?.deliveries || []).filter((d) =>
          ['REQUESTED', 'ACCEPTED', 'PICKED_UP', 'IN_TRANSIT', 'DISPUTED'].includes(d.status)
        );
        setDeliveries(list);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const respond = async (id, action) => {
    await api.patch(`/deliveries/${id}/respond`, { action });
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Active Deliveries & Proposals</h1>
        <p className="text-sm text-slate-600">
          Accept or decline incoming sender proposals and complete two-stage OTP handovers.
        </p>
      </div>

      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Loading active deliveries...
        </div>
      ) : deliveries.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <Truck className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-3 text-sm text-slate-600">No active deliveries right now.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {deliveries.map((d) => (
            <div
              key={d._id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm flex flex-col justify-between gap-4 sm:flex-row sm:items-center"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2.5">
                  <h3 className="text-base font-bold text-slate-900">
                    {d.requestId?.parcelName}
                  </h3>
                  <StatusBadge status={d.status} />
                </div>
                <p className="text-xs text-slate-600">
                  {d.requestId?.pickupAddress} → {d.requestId?.deliveryAddress}
                </p>
                <p className="text-xs text-slate-500">
                  Sender: <strong>{d.senderId?.name}</strong> • Weight: {d.requestId?.parcelWeight} kg • Reward: ${d.agreedReward}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {d.status === 'REQUESTED' && (
                  <>
                    <button
                      type="button"
                      onClick={() => respond(d._id, 'accept')}
                      className="rounded-xl bg-emeraldBrand-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emeraldBrand-700"
                    >
                      Accept
                    </button>
                    <button
                      type="button"
                      onClick={() => respond(d._id, 'reject')}
                      className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                    >
                      Decline
                    </button>
                  </>
                )}
                <Link
                  to={`/deliveries/${d._id}`}
                  className="inline-flex items-center gap-1 rounded-xl bg-brand-700 px-4 py-2 text-xs font-bold text-white hover:bg-brand-800"
                >
                  Open & Verify OTP
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
