import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  PackagePlus,
  Search,
  Truck,
  CheckCircle2,
  Clock,
  Bell,
  ArrowRight,
  Package,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { StatusBadge } from '../../components/StatusBadge';

export function UserDashboard() {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [deliveries, setDeliveries] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/deliveries/requests/my'),
      api.get('/deliveries/my'),
      api.get('/notifications'),
    ])
      .then(([reqRes, delRes, notifRes]) => {
        setRequests(reqRes.data?.data?.requests || []);
        setDeliveries(delRes.data?.data?.deliveries || []);
        setNotifications(notifRes.data?.data?.notifications || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const activeDeliveries = deliveries.filter((d) =>
    ['REQUESTED', 'ACCEPTED', 'PICKED_UP', 'IN_TRANSIT'].includes(d.status)
  );
  const completedDeliveries = deliveries.filter((d) => d.status === 'DELIVERED');
  const pendingRequests = requests.filter((r) => ['OPEN', 'MATCHED'].includes(r.status));

  const chartData = [
    { label: 'Pending', count: pendingRequests.length },
    { label: 'Active', count: activeDeliveries.length },
    { label: 'Completed', count: completedDeliveries.length },
    {
      label: 'Disputed/Cancelled',
      count: deliveries.filter((d) => ['DISPUTED', 'CANCELLED'].includes(d.status)).length,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl bg-gradient-to-r from-brand-800 to-brand-700 p-6 text-white shadow-sm sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold">Welcome back, {user?.name}</h1>
          <p className="mt-1 text-sm text-blue-100">
            Manage your parcel requests, match with travellers on the road, and verify handovers.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/dashboard/create-request"
            className="inline-flex items-center gap-2 rounded-xl bg-emeraldBrand-500 px-4 py-2.5 text-sm font-bold text-white hover:bg-emeraldBrand-600 transition-colors"
          >
            <PackagePlus className="h-4 w-4" />
            New Parcel Request
          </Link>
          <Link
            to="/dashboard/find-travellers"
            className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-bold text-white hover:bg-white/20 transition-colors"
          >
            <Search className="h-4 w-4" />
            Find Travellers
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase">Active Deliveries</span>
            <Truck className="h-5 w-5 text-brand-700" />
          </div>
          <p className="mt-3 text-3xl font-extrabold text-slate-900">
            {loading ? '—' : activeDeliveries.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">In progress or awaiting pickup</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase">Pending Requests</span>
            <Clock className="h-5 w-5 text-amber-600" />
          </div>
          <p className="mt-3 text-3xl font-extrabold text-slate-900">
            {loading ? '—' : pendingRequests.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">Open for traveller matching</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase">Completed</span>
            <CheckCircle2 className="h-5 w-5 text-emeraldBrand-600" />
          </div>
          <p className="mt-3 text-3xl font-extrabold text-slate-900">
            {loading ? '—' : completedDeliveries.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">Verified via receiver OTP</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase">Total Posted Parcels</span>
            <Package className="h-5 w-5 text-brand-600" />
          </div>
          <p className="mt-3 text-3xl font-extrabold text-slate-900">
            {loading ? '—' : requests.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">All parcel requests created</p>
        </div>
      </div>

      {/* Chart & Notifications */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7">
          <h2 className="text-base font-bold text-slate-900">Parcel Activity Overview</h2>
          <p className="text-xs text-slate-500">Live counts from your MongoDB delivery records</p>
          <div className="mt-4 h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#1d4ed8" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bell className="h-4 w-4 text-brand-700" />
              <h2 className="text-base font-bold text-slate-900">Recent Notifications</h2>
            </div>
            <Link
              to="/dashboard/notifications"
              className="text-xs font-semibold text-brand-700 hover:underline"
            >
              View all
            </Link>
          </div>

          <div className="mt-4 space-y-3">
            {notifications.length === 0 ? (
              <p className="text-sm text-slate-500 py-6 text-center">No notifications yet.</p>
            ) : (
              notifications.slice(0, 4).map((n) => (
                <div
                  key={n._id}
                  className={`rounded-xl border p-3 ${
                    n.isRead ? 'border-slate-100 bg-slate-50' : 'border-brand-200 bg-brand-50/50'
                  }`}
                >
                  <p className="text-xs font-bold text-slate-900">{n.title}</p>
                  <p className="mt-0.5 text-xs text-slate-600 line-clamp-2">{n.message}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Active Deliveries Table */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">Recent & Active Deliveries</h2>
          <Link
            to="/dashboard/tracking"
            className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:underline"
          >
            Full Tracking <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {activeDeliveries.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500">
            No active deliveries right now. Create a parcel request or match an open request with a traveller.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <th className="pb-3 font-semibold">Parcel</th>
                  <th className="pb-3 font-semibold">Route</th>
                  <th className="pb-3 font-semibold">Traveller</th>
                  <th className="pb-3 font-semibold">Status</th>
                  <th className="pb-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {activeDeliveries.slice(0, 5).map((d) => (
                  <tr key={d._id}>
                    <td className="py-3 font-semibold text-slate-900">
                      {d.requestId?.parcelName || 'Parcel'}
                    </td>
                    <td className="py-3 text-xs text-slate-600">
                      {d.requestId?.pickupAddress} → {d.requestId?.deliveryAddress}
                    </td>
                    <td className="py-3 text-xs text-slate-700">{d.travellerId?.name}</td>
                    <td className="py-3">
                      <StatusBadge status={d.status} />
                    </td>
                    <td className="py-3 text-right">
                      <Link
                        to={`/deliveries/${d._id}`}
                        className="rounded-lg bg-brand-50 px-3 py-1.5 text-xs font-bold text-brand-700 hover:bg-brand-100"
                      >
                        Open
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
