import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Compass, AlertCircle } from 'lucide-react';
import { api } from '../../services/api';
import { LocationField } from '../../components/LocationField';

export function PublishJourneyPage() {
  const navigate = useNavigate();
  const todayStr = new Date().toISOString().split('T')[0];

  const [origin, setOrigin] = useState({ address: '', coordinates: null });
  const [destination, setDestination] = useState({ address: '', coordinates: null });
  const [form, setForm] = useState({
    travelDate: todayStr,
    departureTime: '08:30',
    arrivalTime: '12:00',
    availableCapacity: '8',
    maxParcelSize: 'Medium',
    vehicleMode: 'Car',
    notes: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      setSubmitting(true);
      await api.post('/journeys', {
        startingLocation: origin.address,
        startingCoordinates: origin.coordinates,
        destination: destination.address,
        destinationCoordinates: destination.coordinates,
        ...form,
        availableCapacity: Number(form.availableCapacity),
      });
      navigate('/traveller/available-requests');
    } catch (err) {
      setError(err.message || 'Could not publish journey');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emeraldBrand-100 text-emeraldBrand-700">
          <Compass className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Publish a Journey</h1>
          <p className="text-sm text-slate-600">
            RelayDrop calculates your OSRM road route so nearby senders can match parcels to your trip.
          </p>
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-800">
          <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-6"
      >
        <div className="grid gap-6 md:grid-cols-2">
          <LocationField
            label="Starting Location"
            placeholder="e.g., Koramangala, Bengaluru"
            address={origin.address}
            coordinates={origin.coordinates}
            onChange={setOrigin}
          />
          <LocationField
            label="Destination"
            placeholder="e.g., Mysuru City Centre"
            address={destination.address}
            coordinates={destination.coordinates}
            onChange={setDestination}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600">
              Travel Date *
            </label>
            <input
              type="date"
              required
              value={form.travelDate}
              onChange={(e) => setForm({ ...form, travelDate: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600">
              Departure Time *
            </label>
            <input
              type="time"
              required
              value={form.departureTime}
              onChange={(e) => setForm({ ...form, departureTime: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600">
              Expected Arrival Time *
            </label>
            <input
              type="time"
              required
              value={form.arrivalTime}
              onChange={(e) => setForm({ ...form, arrivalTime: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600">
              Available Capacity (kg) *
            </label>
            <input
              type="number"
              step="0.5"
              min="0.5"
              max="50"
              required
              value={form.availableCapacity}
              onChange={(e) => setForm({ ...form, availableCapacity: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600">
              Max Parcel Size *
            </label>
            <select
              value={form.maxParcelSize}
              onChange={(e) => setForm({ ...form, maxParcelSize: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white"
            >
              <option value="Small">Small</option>
              <option value="Medium">Medium</option>
              <option value="Large">Large</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600">
              Travel Mode
            </label>
            <select
              value={form.vehicleMode}
              onChange={(e) => setForm({ ...form, vehicleMode: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white"
            >
              {['Car', 'SUV', 'Bike', 'Train', 'Bus', 'Flight', 'Other'].map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase text-slate-600">
            Journey Notes (Optional)
          </label>
          <textarea
            rows={2}
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            placeholder="e.g., Passing via highway toll booths, flexible pickup near metro stations"
            className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-xl bg-emeraldBrand-600 px-6 py-3 text-sm font-bold text-white hover:bg-emeraldBrand-700 disabled:opacity-60 transition-colors"
        >
          {submitting ? 'Calculating OSRM Route & Publishing...' : 'Publish Journey'}
        </button>
      </form>
    </div>
  );
}
