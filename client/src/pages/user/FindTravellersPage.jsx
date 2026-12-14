import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Route, Star, ShieldCheck, CheckCircle2, AlertCircle, SlidersHorizontal } from 'lucide-react';
import { api } from '../../services/api';
import { RouteMap } from '../../components/RouteMap';
import { StatusBadge } from '../../components/StatusBadge';

export function FindTravellersPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [requests, setRequests] = useState([]);
  const [selectedRequestId, setSelectedRequestId] = useState(searchParams.get('requestId') || '');
  const [thresholds, setThresholds] = useState({ maxPickupKm: 25, maxRouteDeviationKm: 25 });
  const [matchResult, setMatchResult] = useState(null);
  const [selectedJourneyId, setSelectedJourneyId] = useState(null);
  const [parcelRoute, setParcelRoute] = useState(null);
  const [loading, setLoading] = useState(false);
  const [proposingId, setProposingId] = useState(null);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    api
      .get('/deliveries/requests/my')
      .then((res) => {
        const openReqs = (res.data?.data?.requests || []).filter((r) =>
          ['OPEN', 'MATCHED'].includes(r.status)
        );
        setRequests(openReqs);
        if (!selectedRequestId && openReqs.length > 0) {
          setSelectedRequestId(openReqs[0]._id);
        }
      })
      .catch(() => {});
  }, []);

  const runMatching = async (reqId = selectedRequestId) => {
    if (!reqId) return;
    setMessage({ type: '', text: '' });
    try {
      setLoading(true);
      const res = await api.get(`/matching/request/${reqId}`, {
        params: thresholds,
      });
      const data = res.data?.data;
      setMatchResult(data);
      setSelectedJourneyId(data?.matches?.[0]?.journey?._id || null);

      if (data?.request) {
        api
          .post('/geo/route', {
            waypoints: [
              data.request.pickupCoordinates,
              data.request.deliveryCoordinates,
            ],
          })
          .then((r) => setParcelRoute(r.data?.data))
          .catch(() => setParcelRoute(null));
      }
    } catch (err) {
      setMessage({ type: 'error', text: err.message || 'Could not compute matches.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedRequestId) {
      runMatching(selectedRequestId);
    }
  }, [selectedRequestId]);

  const handleSelectTraveller = async (match) => {
    setMessage({ type: '', text: '' });
    try {
      setProposingId(match.journey._id);
      const res = await api.post('/deliveries', {
        requestId: selectedRequestId,
        journeyId: match.journey._id,
        matchScore: match.matchScore,
        matchExplanation: match.explanation,
      });
      const deliveryId = res.data?.data?.delivery?._id;
      navigate(`/deliveries/${deliveryId}`);
    } catch (err) {
      setMessage({ type: 'error', text: err.message || 'Could not propose delivery' });
    } finally {
      setProposingId(null);
    }
  };

  const activeMatch =
    matchResult?.matches?.find((m) => m.journey._id === selectedJourneyId) ||
    matchResult?.matches?.[0];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Find Matching Travellers</h1>
        <p className="text-sm text-slate-600">
          Ranked journeys based on coordinate proximity, OSRM route alignment, departure schedule, and luggage capacity.
        </p>
      </div>

      {/* Controls */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm grid gap-4 md:grid-cols-12 items-end">
        <div className="md:col-span-5">
          <label className="block text-xs font-semibold uppercase text-slate-600">
            Select Parcel Request
          </label>
          <select
            value={selectedRequestId}
            onChange={(e) => setSelectedRequestId(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm bg-white"
          >
            {requests.length === 0 && <option value="">No open parcel requests</option>}
            {requests.map((r) => (
              <option key={r._id} value={r._id}>
                {r.parcelName} ({r.pickupAddress} → {r.deliveryAddress})
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <label className="block text-xs font-semibold uppercase text-slate-600">
            Max Pickup (km)
          </label>
          <input
            type="number"
            min="1"
            max="200"
            value={thresholds.maxPickupKm}
            onChange={(e) =>
              setThresholds({ ...thresholds, maxPickupKm: Number(e.target.value) })
            }
            className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
          />
        </div>

        <div className="md:col-span-3">
          <label className="block text-xs font-semibold uppercase text-slate-600">
            Max Route Deviation (km)
          </label>
          <input
            type="number"
            min="1"
            max="200"
            value={thresholds.maxRouteDeviationKm}
            onChange={(e) =>
              setThresholds({ ...thresholds, maxRouteDeviationKm: Number(e.target.value) })
            }
            className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
          />
        </div>

        <div className="md:col-span-2">
          <button
            type="button"
            onClick={() => runMatching(selectedRequestId)}
            disabled={loading || !selectedRequestId}
            className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-brand-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-brand-800 disabled:opacity-50"
          >
            <SlidersHorizontal className="h-4 w-4" />
            {loading ? 'Matching...' : 'Match'}
          </button>
        </div>
      </div>

      {message.text && (
        <div
          className={`flex items-start gap-2 rounded-xl border p-3.5 text-sm ${
            message.type === 'error'
              ? 'border-rose-200 bg-rose-50 text-rose-800'
              : 'border-emerald-200 bg-emerald-50 text-emerald-800'
          }`}
        >
          <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
          <span>{message.text}</span>
        </div>
      )}

      {matchResult?.request && (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Ranked Results List */}
          <div className="space-y-4 lg:col-span-6">
            <h2 className="text-base font-bold text-slate-900">
              Matched Journeys ({matchResult.matches.length})
            </h2>

            {matchResult.matches.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
                No matching journeys within {thresholds.maxPickupKm} km pickup and{' '}
                {thresholds.maxRouteDeviationKm} km route deviation thresholds. Try widening the distance thresholds.
              </div>
            ) : (
              matchResult.matches.map((m) => {
                const j = m.journey;
                const t = j.travellerId;
                const isSelected = activeMatch?.journey?._id === j._id;
                return (
                  <div
                    key={j._id}
                    onClick={() => setSelectedJourneyId(j._id)}
                    className={`cursor-pointer rounded-2xl border bg-white p-5 shadow-sm transition-all ${
                      isSelected
                        ? 'border-brand-600 ring-2 ring-brand-100'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-base font-bold text-slate-900">{t?.name}</h3>
                          <StatusBadge status={t?.verificationStatus} />
                        </div>
                        <p className="mt-0.5 text-xs text-slate-500 flex items-center gap-2">
                          <span>{j.vehicleMode}</span>
                          <span>•</span>
                          <span className="inline-flex items-center gap-1">
                            <Star className="h-3.5 w-3.5 text-amber-500 fill-amber-400" />
                            {t?.ratingSummary?.average || 'New'} ({t?.ratingSummary?.count || 0})
                          </span>
                        </p>
                      </div>

                      <div className="rounded-xl bg-emeraldBrand-50 px-3 py-1.5 text-center border border-emeraldBrand-200">
                        <p className="text-lg font-extrabold text-emeraldBrand-700 leading-none">
                          {m.matchScore}%
                        </p>
                        <p className="text-[10px] font-semibold uppercase text-emeraldBrand-700">
                          Match
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 rounded-xl bg-slate-50 p-3 text-xs text-slate-700 space-y-1">
                      <p>
                        <strong>Route:</strong> {j.startingLocation} → {j.destination}
                      </p>
                      <p>
                        <strong>Departure:</strong> {new Date(j.travelDate).toLocaleDateString()} at{' '}
                        {j.departureTime} (Est. {j.arrivalTime})
                      </p>
                      <p>
                        <strong>Spare Capacity:</strong> {j.availableCapacity} kg (Max size: {j.maxParcelSize})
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

                    <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                      <span className="text-xs font-medium text-slate-500">
                        Click card to compare routes on map
                      </span>
                      <button
                        type="button"
                        disabled={proposingId === j._id}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelectTraveller(m);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-brand-700 px-4 py-2 text-xs font-bold text-white hover:bg-brand-800 disabled:opacity-60"
                      >
                        <ShieldCheck className="h-3.5 w-3.5" />
                        {proposingId === j._id ? 'Sending...' : 'Select Traveller'}
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Interactive Route Comparison Map */}
          <div className="space-y-4 lg:col-span-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Route className="h-4 w-4 text-brand-700" />
                  <h2 className="text-base font-bold text-slate-900">Route Comparison Map</h2>
                </div>
                {parcelRoute && (
                  <span className="text-xs font-semibold text-slate-600">
                    Parcel route: {parcelRoute.distanceKm} km (~{parcelRoute.durationMinutes} min)
                  </span>
                )}
              </div>

              <RouteMap
                pickup={{
                  ...matchResult.request.pickupCoordinates,
                  label: `Pickup: ${matchResult.request.pickupAddress}`,
                }}
                delivery={{
                  ...matchResult.request.deliveryCoordinates,
                  label: `Delivery: ${matchResult.request.deliveryAddress}`,
                }}
                travellerStart={
                  activeMatch
                    ? {
                        ...activeMatch.journey.startingCoordinates,
                        label: `Traveller Start: ${activeMatch.journey.startingLocation}`,
                      }
                    : null
                }
                travellerEnd={
                  activeMatch
                    ? {
                        ...activeMatch.journey.destinationCoordinates,
                        label: `Traveller End: ${activeMatch.journey.destination}`,
                      }
                    : null
                }
                parcelRouteGeometry={parcelRoute?.geometry || []}
                travellerRouteGeometry={activeMatch?.journey?.routeGeometry || []}
                heightClass="h-96"
              />

              <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-5 rounded bg-brand-600 inline-block" /> Parcel Route (dashed)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-5 rounded bg-emeraldBrand-600 inline-block" /> Traveller OSRM Route
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
