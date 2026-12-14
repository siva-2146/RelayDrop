import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, ArrowRight } from 'lucide-react';
import { api } from '../../services/api';
import { StatusBadge } from '../../components/StatusBadge';

export function DeliveryTrackingPage() {
  const [deliveries, setDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/deliveries/my')
      .then((res) => setDeliveries(res.data?.data?.deliveries || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Delivery Tracking</h1>
        <p className="text-sm text-slate-600">
          Track live status transitions, Pickup/Delivery OTP steps, and route maps.
        </p>
      </div>

      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          Loading deliveries...
        </div>
      ) : deliveries.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <MapPin className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-3 text-sm text-slate-600">No deliveries matched yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {deliveries.map((d) => (
            <div
              key={d._id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm flex flex-col justify-between gap-4 sm:flex-row sm:items-center"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h3 className="text-base font-bold text-slate-900">
                    {d.requestId?.parcelName || 'Parcel Delivery'}
                  </h3>
                  <StatusBadge status={d.status} />
                </div>
                <p className="text-xs text-slate-600">
                  {d.requestId?.pickupAddress} → {d.requestId?.deliveryAddress}
                </p>
                <p className="text-xs text-slate-500">
                  Traveller: <strong>{d.travellerId?.name}</strong> • Reward: ${d.agreedReward} •
                  Updated {new Date(d.updatedAt).toLocaleString()}
                </p>
              </div>

              <Link
                to={`/deliveries/${d._id}`}
                className="inline-flex items-center gap-1.5 rounded-xl bg-brand-700 px-4 py-2.5 text-xs font-bold text-white hover:bg-brand-800 shrink-0"
              >
                Track & Verify OTP
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
