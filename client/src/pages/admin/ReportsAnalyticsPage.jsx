import { useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { api } from '../../services/api';

export function ReportsAnalyticsPage() {
  const [analytics, setAnalytics] = useState(null);
  const [contacts, setContacts] = useState([]);

  useEffect(() => {
    Promise.all([api.get('/admin/analytics'), api.get('/admin/contacts')])
      .then(([aRes, cRes]) => {
        setAnalytics(aRes.data?.data);
        setContacts(cRes.data?.data?.messages || []);
      })
      .catch(() => {});
  }, []);

  const c = analytics?.counts || {};
  const daily = (analytics?.dailyDeliveries || []).map((d) => ({
    date: d._id,
    deliveries: d.count,
    rewardVolume: d.rewardVolume,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Reports & Platform Analytics</h1>
        <p className="text-sm text-slate-600">
          Delivery volume, reward throughput, and incoming contact inquiries.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase text-slate-500">Total Reward Volume</p>
          <p className="mt-2 text-3xl font-extrabold text-emeraldBrand-700">
            ${c.totalRewardVolume || 0}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase text-slate-500">Published Journeys</p>
          <p className="mt-2 text-3xl font-extrabold text-brand-800">{c.totalJourneys || 0}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase text-slate-500">Posted Parcel Requests</p>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">{c.totalRequests || 0}</p>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-base font-bold text-slate-900">Daily Deliveries & Reward Volume</h2>
        <div className="mt-4 h-64 w-full">
          {daily.length === 0 ? (
            <div className="flex h-full items-center justify-center text-sm text-slate-400">
              No daily delivery trend data yet.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={daily}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Line type="monotone" dataKey="deliveries" stroke="#1d4ed8" strokeWidth={2} />
                <Line type="monotone" dataKey="rewardVolume" stroke="#059669" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-base font-bold text-slate-900">
          Contact Page Submissions ({contacts.length})
        </h2>
        <div className="mt-4 space-y-3">
          {contacts.length === 0 ? (
            <p className="text-sm text-slate-500">No contact inquiries submitted yet.</p>
          ) : (
            contacts.map((m) => (
              <div key={m._id} className="rounded-xl bg-slate-50 p-4 text-xs">
                <div className="flex justify-between font-bold text-slate-900">
                  <span>
                    {m.name} ({m.email}) — {m.topic}
                  </span>
                  <span className="text-slate-400">{new Date(m.createdAt).toLocaleString()}</span>
                </div>
                <p className="mt-1.5 text-slate-700">{m.message}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
