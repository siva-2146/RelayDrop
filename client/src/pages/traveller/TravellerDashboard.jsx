import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Compass,
  Truck,
  CheckCircle2,
  Wallet,
  Bell,
  Route,
  ArrowRight,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { StatusBadge } from '../../components/StatusBadge';

export function TravellerDashboard() {
  const { user } = useAuth();
  const [journeys, setJourneys] = useState([]);
  const [deliveries, setDeliveries] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/journeys/my'),
      api.get('/deliveries/my'),
      api.get('/notifications'),
    ])
      .then(([jRes, dRes, nRes]) => {
        setJourneys(jRes.data?.data?.journeys || []);
        setDeliveries(dRes.data?.data?.deliveries || []);
        setNotifications(nRes.data?.data?.notifications || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const activeDeliveries = deliveries.filter((d) =>
    ['REQUESTED', 'ACCEPTED', 'PICKED_UP', 'IN_TRANSIT'].includes(d.status)
  );
  const completedDeliveries = deliveries.filter((d) => d.status === 'DELIVERED');
  const totalEarnings = completedDeliveries.reduce((acc, d) => acc + (d.agreedReward || 0), 0);

  const earningsSeries = completedDeliveries.slice(-8).map((d, idx) => ({
    name: d.requestId?.parcelName?.slice(0, 12) || `#${idx + 1}`,
    reward: d.agreedReward || 0,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-2xl bg-gradient-to-r from-brand-900 to-brand-700 p-6 text-white shadow-sm sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold">Hello, {user?.name}</h1>
          <p className="mt-1 text-sm text-blue-100">
            Publish upcoming journeys, accept matching parcels, and verify OTP handovers.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/traveller/publish-journey"
            className="inline-flex items-center gap-2 rounded-xl bg-emeraldBrand-500 px-4 py-2.5 text-sm font-bold text-white hover:bg-emeraldBrand-600 transition-colors"
          >
            <Compass className="h-4 w-4" />
            Publish Journey
          </Link>
          <Link
            to="/traveller/matching-deliveries"
            className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-bold text-white hover:bg-white/20 transition-colors"
          >
            <Route className="h-4 w-4" />
            Matching Parcels
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase">Active Journeys</span>
            <Compass className="h-5 w-5 text-brand-700" />
          </div>
          <p className="mt-3 text-3xl font-extrabold text-slate-900">
            {loading ? '—' : journeys.filter((j) => j.status === 'ACTIVE').length}
          </p>
          <p className="mt-1 text-xs text-slate-500">Ready for parcel matching</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase">Active Deliveries</span>
            <Truck className="h-5 w-5 text-amber-600" />
          </div>
          <p className="mt-3 text-3xl font-extrabold text-slate-900">
            {loading ? '—' : activeDeliveries.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">Proposals & parcels in transit</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase">Completed</span>
            <CheckCircle2 className="h-5 w-5 text-emeraldBrand-600" />
          </div>
          <p className="mt-3 text-3xl font-extrabold text-slate-900">
            {loading ? '—' : completedDeliveries.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">OTP-verified deliveries</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase">Total Earnings</span>
            <Wallet className="h-5 w-5 text-emeraldBrand-600" />
          </div>
          <p className="mt-3 text-3xl font-extrabold text-slate-900">
            {loading ? '—' : `$${totalEarnings}`}
          </p>
          <p className="mt-1 text-xs text-slate-500">From delivered parcels</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">Completed Delivery Rewards</h2>
              <p className="text-xs text-slate-500">Recent earned rewards from completed deliveries</p>
            </div>
            <Link
              to="/traveller/earnings"
              className="text-xs font-semibold text-brand-700 hover:underline"
            >
              Earnings breakdown
            </Link>
          </div>
          <div className="mt-4 h-56 w-full">
            {earningsSeries.length === 0 ? (
              <div className="flex h-full items-center justify-center text-sm text-slate-400">
                Complete your first delivery to see earnings history here.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={earningsSeries}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="reward"
                    stroke="#059669"
                    fill="#d1fae5"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bell className="h-4 w-4 text-brand-700" />
              <h2 className="text-base font-bold text-slate-900">Recent Notifications</h2>
            </div>
            <Link
              to="/traveller/notifications"
              className="text-xs font-semibold text-brand-700 hover:underline"
            >
              View all
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {notifications.length === 0 ? (
              <p className="py-6 text-center text-sm text-slate-500">No notifications yet.</p>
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

      {/* Actionable Deliveries */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">Incoming & Active Deliveries</h2>
          <Link
            to="/traveller/active-deliveries"
            className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:underline"
          >
            Manage All <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {activeDeliveries.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500">
            No active deliveries right now. Publish a journey so senders can match with your route.
          </p>
        ) : (
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {activeDeliveries.slice(0, 4).map((d) => (
              <Link
                key={d._id}
                to={`/deliveries/${d._id}`}
                className="rounded-xl border border-slate-200 p-4 hover:border-brand-400 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-slate-900">
                    {d.requestId?.parcelName}
                  </span>
                  <StatusBadge status={d.status} />
                </div>
                <p className="mt-1 text-xs text-slate-600">
                  {d.requestId?.pickupAddress} → {d.requestId?.deliveryAddress}
                </p>
                <p className="mt-2 text-xs font-semibold text-emeraldBrand-700">
                  Reward: ${d.agreedReward} • Sender: {d.senderId?.name}
                </p>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
