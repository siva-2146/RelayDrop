import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { History } from 'lucide-react';
import { api } from '../../services/api';
import { StatusBadge } from '../../components/StatusBadge';

export function DeliveryHistoryPage() {
  const [deliveries, setDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/deliveries/my')
      .then((res) => {
        const list = (res.data?.data?.deliveries || []).filter((d) =>
          ['DELIVERED', 'CANCELLED', 'DISPUTED'].includes(d.status)
        );
        setDeliveries(list);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Delivery History</h1>
        <p className="text-sm text-slate-600">
          Past completed, cancelled, and resolved parcel relays.
        </p>
      </div>

      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Loading history...
        </div>
      ) : deliveries.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <History className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-3 text-sm text-slate-600">No historical deliveries yet.</p>
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                <th className="pb-3 font-semibold">Parcel</th>
                <th className="pb-3 font-semibold">Route</th>
                <th className="pb-3 font-semibold">Reward</th>
                <th className="pb-3 font-semibold">Status</th>
                <th className="pb-3 font-semibold">Completed</th>
                <th className="pb-3 font-semibold text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {deliveries.map((d) => (
                <tr key={d._id}>
                  <td className="py-3 font-semibold text-slate-900">{d.requestId?.parcelName}</td>
                  <td className="py-3 text-xs text-slate-600">
                    {d.requestId?.pickupAddress} → {d.requestId?.deliveryAddress}
                  </td>
                  <td className="py-3 font-bold text-emeraldBrand-700">${d.agreedReward}</td>
                  <td className="py-3">
                    <StatusBadge status={d.status} />
                  </td>
                  <td className="py-3 text-xs text-slate-500">
                    {new Date(d.updatedAt).toLocaleDateString()}
                  </td>
                  <td className="py-3 text-right">
                    <Link
                      to={`/deliveries/${d._id}`}
                      className="text-xs font-bold text-brand-700 hover:underline"
                    >
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
