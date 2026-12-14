import { useEffect, useState } from 'react';
import { Star } from 'lucide-react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export function ReviewsPage() {
  const { user } = useAuth();
  const [data, setData] = useState({ received: [], given: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/reviews/my')
      .then((res) => setData(res.data?.data || { received: [], given: [] }))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Ratings & Reviews</h1>
          <p className="text-sm text-slate-600">
            Feedback received from community deliveries and reviews you submitted.
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-2">
          <Star className="h-5 w-5 text-amber-500 fill-amber-400" />
          <span className="text-lg font-extrabold text-slate-900">
            {user?.ratingSummary?.average || 0}
          </span>
          <span className="text-xs text-slate-600">
            ({user?.ratingSummary?.count || 0} reviews)
          </span>
        </div>
      </div>

      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Loading reviews...
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <h2 className="text-base font-bold text-slate-900">
              Reviews Received ({data.received.length})
            </h2>
            {data.received.length === 0 ? (
              <p className="text-sm text-slate-500">No reviews received yet.</p>
            ) : (
              data.received.map((rev) => (
                <div key={rev._id} className="rounded-xl bg-slate-50 p-4 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-slate-900">
                      {rev.reviewerId?.name}
                    </span>
                    <span className="text-xs font-bold text-amber-600">{rev.rating} ★</span>
                  </div>
                  <p className="text-xs text-slate-600">{rev.comment || 'No written comment.'}</p>
                  <p className="text-[11px] text-slate-400">
                    Parcel: {rev.deliveryId?.requestId?.parcelName || 'Delivery'} •{' '}
                    {new Date(rev.createdAt).toLocaleDateString()}
                  </p>
                </div>
              ))
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <h2 className="text-base font-bold text-slate-900">
              Reviews Given ({data.given.length})
            </h2>
            {data.given.length === 0 ? (
              <p className="text-sm text-slate-500">You have not submitted any reviews yet.</p>
            ) : (
              data.given.map((rev) => (
                <div key={rev._id} className="rounded-xl bg-slate-50 p-4 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-slate-900">
                      {rev.reviewedUserId?.name}
                    </span>
                    <span className="text-xs font-bold text-amber-600">{rev.rating} ★</span>
                  </div>
                  <p className="text-xs text-slate-600">{rev.comment || 'No written comment.'}</p>
                  <p className="text-[11px] text-slate-400">
                    Parcel: {rev.deliveryId?.requestId?.parcelName || 'Delivery'} •{' '}
                    {new Date(rev.createdAt).toLocaleDateString()}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
