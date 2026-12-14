import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Route, CheckCircle2, AlertCircle } from 'lucide-react';
import { api } from '../../services/api';
import { RouteMap } from '../../components/RouteMap';
import { StatusBadge } from '../../components/StatusBadge';

export function MatchingDeliveriesPage() {
  const [searchParams] = useSearchParams();
  const [journeys, setJourneys] = useState([]);
  const [selectedJourneyId, setSelectedJourneyId] = useState(searchParams.get('journeyId') || '');
  const [matchResult, setMatchResult] = useState(null);
  const [selectedReqId, setSelectedReqId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/journeys/my')
      .then((res) => {
        const active = (res.data?.data?.journeys || []).filter((j) =>
          ['ACTIVE', 'IN_PROGRESS'].includes(j.status)
        );
        setJourneys(active);
        if (!selectedJourneyId && active.length > 0) {
          setSelectedJourneyId(active[0]._id);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!selectedJourneyId) return;
    setError('');
    setLoading(true);
    api
      .get(`/matching/journey/${selectedJourneyId}`)
      .then((res) => {
        const data = res.data?.data;
        setMatchResult(data);
        setSelectedReqId(data?.matches?.[0]?.request?._id || null);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [selectedJourneyId]);

  const activeMatch =
    matchResult?.matches?.find((m) => m.request._id === selectedReqId) ||
    matchResult?.matches?.[0];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Matching Deliveries for Your Route</h1>
        <p className="text-sm text-slate-600">
          Open parcel requests compatible with your route corridor, travel schedule, and remaining luggage capacity.
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <label className="block text-xs font-semibold uppercase text-slate-600">
          Select Active Journey
        </label>
        <select
          value={selectedJourneyId}
          onChange={(e) => setSelectedJourneyId(e.target.value)}
          className="mt-1.5 w-full max-w-xl rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white"
        >
          {journeys.length === 0 && <option value="">No active journeys published</option>}
          {journeys.map((j) => (
            <option key={j._id} value={j._id}>
              {j.startingLocation} → {j.destination} ({new Date(j.travelDate).toLocaleDateString()})
            </option>
          ))}
        </select>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-800">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Evaluating route matches...
        </div>
      ) : matchResult?.journey ? (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-6">
            {matchResult.matches.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
                No matching open parcel requests found along this journey right now.
              </div>
            ) : (
              matchResult.matches.map((m) => {
                const r = m.request;
                return (
                  <div
                    key={r._id}
                    onClick={() => setSelectedReqId(r._id)}
                    className={`cursor-pointer rounded-2xl border bg-white p-5 shadow-sm transition-all ${
                      activeMatch?.request?._id === r._id
                        ? 'border-brand-600 ring-2 ring-brand-100'
                        : 'border-slate-200'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-base font-bold text-slate-900">{r.parcelName}</h3>
                        <p className="text-xs text-slate-500">
                          Sender: {r.senderId?.name} • <StatusBadge status={r.senderId?.verificationStatus} />
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="rounded-lg bg-emeraldBrand-50 px-2.5 py-1 text-sm font-extrabold text-emeraldBrand-700">
                          {m.matchScore}% Match
                        </span>
                        <p className="mt-1 text-xs font-bold text-slate-700">Reward: ${r.reward}</p>
                      </div>
                    </div>

                    <div className="mt-3 rounded-xl bg-slate-50 p-3 text-xs text-slate-700 space-y-1">
                      <p>
                        <strong>Pickup:</strong> {r.pickupAddress}
                      </p>
                      <p>
                        <strong>Delivery:</strong> {r.deliveryAddress}
                      </p>
                      <p>
                        <strong>Parcel:</strong> {r.parcelSize} • {r.parcelWeight} kg
                      </p>
                    </div>

                    <ul className="mt-3 space-y-1">
                      {m.explanation.map((line) => (
                        <li key={line} className="flex items-start gap-1.5 text-xs text-slate-600">
                          <CheckCircle2 className="h-3.5 w-3.5 text-emeraldBrand-600 shrink-0 mt-0.5" />
                          <span>{line}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })
            )}
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-2 mb-3">
                <Route className="h-4 w-4 text-brand-700" />
                <h2 className="text-base font-bold text-slate-900">Route & Parcel Overlay</h2>
              </div>
              <RouteMap
                travellerStart={{
                  ...matchResult.journey.startingCoordinates,
                  label: matchResult.journey.startingLocation,
                }}
                travellerEnd={{
                  ...matchResult.journey.destinationCoordinates,
                  label: matchResult.journey.destination,
                }}
                travellerRouteGeometry={matchResult.journey.routeGeometry || []}
                pickup={
                  activeMatch
                    ? {
                        ...activeMatch.request.pickupCoordinates,
                        label: activeMatch.request.pickupAddress,
                      }
                    : null
                }
                delivery={
                  activeMatch
                    ? {
                        ...activeMatch.request.deliveryCoordinates,
                        label: activeMatch.request.deliveryAddress,
                      }
                    : null
                }
                heightClass="h-96"
              />
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
