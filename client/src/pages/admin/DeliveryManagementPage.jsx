import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import { StatusBadge } from '../../components/StatusBadge';

export function DeliveryManagementPage() {
  const [data, setData] = useState({ deliveries: [], requests: [] });
  const [tab, setTab] = useState('deliveries');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/admin/deliveries')
      .then((res) => setData(res.data?.data || { deliveries: [], requests: [] }))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Delivery Management</h1>
          <p className="text-sm text-slate-600">
            Monitor active deliveries, verify lifecycle transitions, and review open requests.
          </p>
        </div>
        <div className="flex rounded-xl border border-slate-200 bg-white p-1">
          <button
            type="button"
            onClick={() => setTab('deliveries')}
            className={`rounded-lg px-4 py-1.5 text-xs font-bold ${
              tab === 'deliveries' ? 'bg-brand-700 text-white' : 'text-slate-600'
            }`}
          >
            Deliveries ({data.deliveries.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('requests')}
            className={`rounded-lg px-4 py-1.5 text-xs font-bold ${
              tab === 'requests' ? 'bg-brand-700 text-white' : 'text-slate-600'
            }`}
          >
            Parcel Requests ({data.requests.length})
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm overflow-x-auto">
        {loading ? (
          <p className="py-8 text-center text-sm text-slate-500">Loading records...</p>
        ) : tab === 'deliveries' ? (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                <th className="pb-3 font-semibold">Parcel</th>
                <th className="pb-3 font-semibold">Sender</th>
                <th className="pb-3 font-semibold">Traveller</th>
                <th className="pb-3 font-semibold">Reward</th>
                <th className="pb-3 font-semibold">Status</th>
                <th className="pb-3 font-semibold text-right">Inspect</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.deliveries.map((d) => (
                <tr key={d._id}>
                  <td className="py-3">
                    <p className="font-bold text-slate-900">{d.requestId?.parcelName}</p>
                    <p className="text-xs text-slate-500">
                      {d.requestId?.pickupAddress} → {d.requestId?.deliveryAddress}
                    </p>
                  </td>
                  <td className="py-3 text-xs text-slate-700">{d.senderId?.name}</td>
                  <td className="py-3 text-xs text-slate-700">{d.travellerId?.name}</td>
                  <td className="py-3 font-bold text-emeraldBrand-700">${d.agreedReward}</td>
                  <td className="py-3">
                    <StatusBadge status={d.status} />
                  </td>
                  <td className="py-3 text-right">
                    <Link
                      to={`/deliveries/${d._id}`}
                      className="text-xs font-bold text-brand-700 hover:underline"
                    >
                      Details
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                <th className="pb-3 font-semibold">Parcel</th>
                <th className="pb-3 font-semibold">Sender</th>
                <th className="pb-3 font-semibold">Route</th>
                <th className="pb-3 font-semibold">Size / Weight</th>
                <th className="pb-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.requests.map((r) => (
                <tr key={r._id}>
                  <td className="py-3 font-bold text-slate-900">{r.parcelName}</td>
                  <td className="py-3 text-xs text-slate-700">{r.senderId?.name}</td>
                  <td className="py-3 text-xs text-slate-600">
                    {r.pickupAddress} → {r.deliveryAddress}
                  </td>
                  <td className="py-3 text-xs text-slate-700">
                    {r.parcelSize} • {r.parcelWeight} kg
                  </td>
                  <td className="py-3">
                    <StatusBadge status={r.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
