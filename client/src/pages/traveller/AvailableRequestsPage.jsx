import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Compass, Package, Trash2, Edit3, Route, Plus } from 'lucide-react';
import { api } from '../../services/api';
import { StatusBadge } from '../../components/StatusBadge';

export function AvailableRequestsPage() {
  const [journeys, setJourneys] = useState([]);
  const [openRequests, setOpenRequests] = useState([]);
  const [editingJourney, setEditingJourney] = useState(null);
  const [editCapacity, setEditCapacity] = useState('');
  const [editDeparture, setEditDeparture] = useState('');
  const [feedback, setFeedback] = useState('');
  const [loading, setLoading] = useState(true);

  const loadData = () => {
    setLoading(true);
    Promise.all([api.get('/journeys/my'), api.get('/deliveries/requests/open')])
      .then(([jRes, rRes]) => {
        setJourneys(jRes.data?.data?.journeys || []);
        setOpenRequests(rRes.data?.data?.requests || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCancelJourney = async (id) => {
    setFeedback('');
    try {
      await api.patch(`/journeys/${id}/cancel`);
      loadData();
    } catch (err) {
      setFeedback(err.message || 'Could not cancel journey');
    }
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    setFeedback('');
    try {
      await api.put(`/journeys/${editingJourney._id}`, {
        availableCapacity: Number(editCapacity),
        departureTime: editDeparture,
      });
      setEditingJourney(null);
      loadData();
    } catch (err) {
      setFeedback(err.message || 'Could not update journey');
    }
  };

  return (
    <div className="space-y-8">
      {/* My Journeys Section */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">
              My Journeys & Available Requests
            </h1>
            <p className="text-sm text-slate-600">
              Manage your published trips and browse open parcels looking for a ride.
            </p>
          </div>
          <Link
            to="/traveller/publish-journey"
            className="inline-flex items-center gap-2 rounded-xl bg-emeraldBrand-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-emeraldBrand-700"
          >
            <Plus className="h-4 w-4" />
            Publish Journey
          </Link>
        </div>

        {feedback && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">
            {feedback}
          </div>
        )}

        {editingJourney && (
          <form
            onSubmit={handleSaveEdit}
            className="rounded-2xl border border-brand-200 bg-brand-50 p-5 flex flex-wrap items-end gap-4"
          >
            <div>
              <label className="block text-xs font-semibold uppercase text-brand-900">
                Capacity (kg)
              </label>
              <input
                type="number"
                step="0.5"
                min="0.5"
                value={editCapacity}
                onChange={(e) => setEditCapacity(e.target.value)}
                className="mt-1 rounded-xl border border-brand-300 bg-white px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-brand-900">
                Departure Time
              </label>
              <input
                type="time"
                value={editDeparture}
                onChange={(e) => setEditDeparture(e.target.value)}
                className="mt-1 rounded-xl border border-brand-300 bg-white px-3 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              className="rounded-xl bg-brand-700 px-4 py-2 text-xs font-bold text-white"
            >
              Save Changes
            </button>
            <button
              type="button"
              onClick={() => setEditingJourney(null)}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700"
            >
              Cancel
            </button>
          </form>
        )}

        <div className="grid gap-4 md:grid-cols-2">
          {journeys.map((j) => (
            <div
              key={j._id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Compass className="h-5 w-5 text-brand-700 shrink-0" />
                  <h3 className="text-sm font-bold text-slate-900">
                    {j.startingLocation} → {j.destination}
                  </h3>
                </div>
                <StatusBadge status={j.status} />
              </div>
              <div className="text-xs text-slate-600 space-y-1">
                <p>
                  Date: <strong>{new Date(j.travelDate).toLocaleDateString()}</strong> •{' '}
                  {j.departureTime} – {j.arrivalTime}
                </p>
                <p>
                  Remaining Capacity: <strong>{j.availableCapacity} kg</strong> (Max size:{' '}
                  {j.maxParcelSize}) • Route: {j.routeDistanceKm} km
                </p>
              </div>
              <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-3">
                {j.status === 'ACTIVE' && (
                  <>
                    <Link
                      to={`/traveller/matching-deliveries?journeyId=${j._id}`}
                      className="inline-flex items-center gap-1 rounded-xl bg-brand-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-brand-800"
                    >
                      <Route className="h-3.5 w-3.5" />
                      Find Matching Parcels
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingJourney(j);
                        setEditCapacity(String(j.availableCapacity));
                        setEditDeparture(j.departureTime);
                      }}
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCancelJourney(j._id)}
                      className="inline-flex items-center gap-1 rounded-xl border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Cancel
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Open Parcel Requests */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold text-slate-900">
          Open Community Delivery Requests ({openRequests.length})
        </h2>

        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            Loading requests...
          </div>
        ) : openRequests.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            No open parcel requests right now.
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {openRequests.map((r) => (
              <div
                key={r._id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Package className="h-4 w-4 text-emeraldBrand-600 shrink-0" />
                    <h3 className="text-sm font-bold text-slate-900">{r.parcelName}</h3>
                  </div>
                  <span className="rounded-lg bg-emeraldBrand-50 px-2 py-0.5 text-xs font-bold text-emeraldBrand-700">
                    ${r.reward}
                  </span>
                </div>
                <p className="text-xs text-slate-600">
                  <strong>From:</strong> {r.pickupAddress}
                </p>
                <p className="text-xs text-slate-600">
                  <strong>To:</strong> {r.deliveryAddress}
                </p>
                <p className="text-xs text-slate-500">
                  {r.parcelSize} • {r.parcelWeight} kg • Deadline:{' '}
                  {new Date(r.deliveryDeadline).toLocaleDateString()}
                </p>
                <p className="text-[11px] text-slate-500">
                  Sender: {r.senderId?.name} ({r.senderId?.verificationStatus})
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
