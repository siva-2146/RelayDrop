import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, Truck, ShieldCheck, AlertTriangle, CheckCircle2, ArrowRight } from 'lucide-react';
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
import { StatusBadge } from '../../components/StatusBadge';

export function AdminDashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/admin/analytics')
      .then((res) => setAnalytics(res.data?.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const c = analytics?.counts || {};
  const chartData = (analytics?.statusBreakdown || []).map((item) => ({
    status: item._id,
    count: item.count,
  }));

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-slate-900 p-6 text-white shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold">RelayDrop Operations Overview</h1>
          <p className="mt-1 text-sm text-slate-300">
            Real-time platform metrics, traveller verifications, active deliveries, and complaint escalations.
          </p>
        </div>
        <div className="flex gap-3">
          <Link
            to="/admin/verifications"
            className="rounded-xl bg-emeraldBrand-600 px-4 py-2 text-xs font-bold text-white hover:bg-emeraldBrand-700"
          >
            Review Verifications ({c.pendingVerifications || 0})
          </Link>
          <Link
            to="/admin/complaints"
            className="rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold text-white hover:bg-white/20"
          >
            Open Complaints ({c.openComplaints || 0})
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase">Registered Users</span>
            <Users className="h-5 w-5 text-brand-700" />
          </div>
          <p className="mt-3 text-3xl font-extrabold text-slate-900">
            {loading ? '—' : c.totalUsers || 0}
          </p>
          <p className="mt-1 text-xs text-slate-500">{c.totalTravellers || 0} travellers • {c.suspendedAccounts || 0} suspended</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase">Active Deliveries</span>
            <Truck className="h-5 w-5 text-amber-600" />
          </div>
          <p className="mt-3 text-3xl font-extrabold text-slate-900">
            {loading ? '—' : c.activeDeliveries || 0}
          </p>
          <p className="mt-1 text-xs text-slate-500">{c.totalDeliveries || 0} total deliveries</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase">Pending Verifications</span>
            <ShieldCheck className="h-5 w-5 text-brand-600" />
          </div>
          <p className="mt-3 text-3xl font-extrabold text-slate-900">
            {loading ? '—' : c.pendingVerifications || 0}
          </p>
          <p className="mt-1 text-xs text-slate-500">Awaiting admin approval</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase">Open Complaints</span>
            <AlertTriangle className="h-5 w-5 text-rose-600" />
          </div>
          <p className="mt-3 text-3xl font-extrabold text-slate-900">
            {loading ? '—' : c.openComplaints || 0}
          </p>
          <p className="mt-1 text-xs text-slate-500">{c.completedDeliveries || 0} deliveries completed</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-6">
          <h2 className="text-base font-bold text-slate-900">Deliveries by Status</h2>
          <div className="mt-4 h-64 w-full">
            {chartData.length === 0 ? (
              <div className="flex h-full items-center justify-center text-sm text-slate-400">
                No delivery records in database yet.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="status" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#1e40af" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900">Recent Platform Deliveries</h2>
            <Link
              to="/admin/deliveries"
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:underline"
            >
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="space-y-3">
            {(analytics?.recentDeliveries || []).length === 0 ? (
              <p className="text-sm text-slate-500">No deliveries created yet.</p>
            ) : (
              analytics.recentDeliveries.slice(0, 5).map((d) => (
                <div
                  key={d._id}
                  className="flex items-center justify-between rounded-xl bg-slate-50 p-3 text-xs"
                >
                  <div>
                    <p className="font-bold text-slate-900">{d.requestId?.parcelName}</p>
                    <p className="text-slate-500">
                      {d.senderId?.name} → {d.travellerId?.name}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={d.status} />
                    <CheckCircle2 className="h-4 w-4 text-slate-300" />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
