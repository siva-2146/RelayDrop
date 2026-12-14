import { useEffect, useState } from 'react';
import { Wallet, CheckCircle2, Clock } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { api } from '../../services/api';

export function EarningsSummaryPage() {
  const [deliveries, setDeliveries] = useState([]);

  useEffect(() => {
    api
      .get('/deliveries/my')
      .then((res) => setDeliveries(res.data?.data?.deliveries || []))
      .catch(() => {});
  }, []);

  const completed = deliveries.filter((d) => d.status === 'DELIVERED');
  const pending = deliveries.filter((d) =>
    ['ACCEPTED', 'PICKED_UP', 'IN_TRANSIT'].includes(d.status)
  );

  const earnedTotal = completed.reduce((acc, d) => acc + (d.agreedReward || 0), 0);
  const pendingTotal = pending.reduce((acc, d) => acc + (d.agreedReward || 0), 0);

  const chartData = completed.map((d) => ({
    parcel: d.requestId?.parcelName?.slice(0, 14) || 'Delivery',
    reward: d.agreedReward || 0,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Earnings Summary</h1>
        <p className="text-sm text-slate-600">
          Verified rewards from completed community parcel deliveries.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase">Total Earned</span>
            <Wallet className="h-5 w-5 text-emeraldBrand-600" />
          </div>
          <p className="mt-3 text-3xl font-extrabold text-slate-900">${earnedTotal}</p>
          <p className="mt-1 text-xs text-slate-500">From {completed.length} completed deliveries</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase">Pending in Transit</span>
            <Clock className="h-5 w-5 text-amber-600" />
          </div>
          <p className="mt-3 text-3xl font-extrabold text-slate-900">${pendingTotal}</p>
          <p className="mt-1 text-xs text-slate-500">Across {pending.length} active deliveries</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase">Avg. Reward / Trip</span>
            <CheckCircle2 className="h-5 w-5 text-brand-700" />
          </div>
          <p className="mt-3 text-3xl font-extrabold text-slate-900">
            ${completed.length ? (earnedTotal / completed.length).toFixed(2) : '0.00'}
          </p>
          <p className="mt-1 text-xs text-slate-500">Per completed relay</p>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-base font-bold text-slate-900">Reward per Completed Delivery</h2>
        <div className="mt-4 h-64 w-full">
          {chartData.length === 0 ? (
            <div className="flex h-full items-center justify-center text-sm text-slate-400">
              No completed deliveries recorded yet.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="parcel" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="reward" fill="#059669" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}
