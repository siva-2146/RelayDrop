import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PackagePlus, Upload, ShieldAlert, AlertCircle } from 'lucide-react';
import { api } from '../../services/api';
import { LocationField } from '../../components/LocationField';

const CATEGORIES = [
  'Documents & Books',
  'Clothing & Accessories',
  'Electronics Accessories',
  'Household & Personal Items',
  'Packaged Non-Perishable Food',
  'Gifts & Crafts',
  'Other Permitted',
];

export function CreateDeliveryRequestPage() {
  const navigate = useNavigate();
  const todayStr = new Date().toISOString().split('T')[0];

  const [pickup, setPickup] = useState({ address: '', coordinates: null });
  const [delivery, setDelivery] = useState({ address: '', coordinates: null });
  const [form, setForm] = useState({
    parcelName: '',
    parcelCategory: 'Documents & Books',
    parcelDescription: '',
    parcelSize: 'Small',
    parcelWeight: '1',
    preferredDate: todayStr,
    deliveryDeadline: todayStr,
    reward: '15',
    receiverName: '',
    receiverEmail: '',
    receiverPhone: '',
    permittedDeclaration: false,
  });
  const [parcelImage, setParcelImage] = useState(null);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.permittedDeclaration) {
      setError('Please confirm that your parcel contains only permitted items.');
      return;
    }

    try {
      setSubmitting(true);
      const fd = new FormData();
      fd.append('pickupAddress', pickup.address);
      if (pickup.coordinates) {
        fd.append('pickupCoordinates', JSON.stringify(pickup.coordinates));
      }
      fd.append('deliveryAddress', delivery.address);
      if (delivery.coordinates) {
        fd.append('deliveryCoordinates', JSON.stringify(delivery.coordinates));
      }

      Object.entries(form).forEach(([k, v]) => {
        fd.append(k, String(v));
      });
      if (parcelImage) {
        fd.append('parcelImage', parcelImage);
      }

      const res = await api.post('/deliveries/requests', fd);
      const createdId = res.data?.data?.request?._id;
      navigate(`/dashboard/find-travellers?requestId=${createdId}`);
    } catch (err) {
      setError(err.message || 'Could not create delivery request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-100 text-brand-700">
          <PackagePlus className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Create Delivery Request</h1>
          <p className="text-sm text-slate-600">
            Geocode pickup and delivery locations, attach parcel photos, and set your reward.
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
            label="Pickup Location"
            placeholder="e.g., Indiranagar, Bengaluru"
            address={pickup.address}
            coordinates={pickup.coordinates}
            onChange={setPickup}
          />
          <LocationField
            label="Delivery Destination"
            placeholder="e.g., Vijayanagar, Mysuru"
            address={delivery.address}
            coordinates={delivery.coordinates}
            onChange={setDelivery}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
              Parcel Name *
            </label>
            <input
              type="text"
              required
              value={form.parcelName}
              onChange={(e) => setForm({ ...form, parcelName: e.target.value })}
              placeholder="e.g., Signed Legal Documents"
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
              Permitted Category *
            </label>
            <select
              value={form.parcelCategory}
              onChange={(e) => setForm({ ...form, parcelCategory: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white focus:border-brand-600 focus:outline-none"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
            Parcel Description *
          </label>
          <textarea
            rows={3}
            required
            value={form.parcelDescription}
            onChange={(e) => setForm({ ...form, parcelDescription: e.target.value })}
            placeholder="Describe dimensions, packaging, and handling instructions..."
            className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-600 focus:outline-none"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
              Parcel Size *
            </label>
            <select
              value={form.parcelSize}
              onChange={(e) => setForm({ ...form, parcelSize: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white"
            >
              <option value="Small">Small (Envelope / Backpack)</option>
              <option value="Medium">Medium (Shoebox / Tote)</option>
              <option value="Large">Large (Cabin Bag / Box)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
              Approx. Weight (kg) *
            </label>
            <input
              type="number"
              step="0.1"
              min="0.1"
              max="30"
              required
              value={form.parcelWeight}
              onChange={(e) => setForm({ ...form, parcelWeight: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
              Proposed Reward ($) *
            </label>
            <input
              type="number"
              min="1"
              step="1"
              required
              value={form.reward}
              onChange={(e) => setForm({ ...form, reward: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
              Preferred Delivery Date *
            </label>
            <input
              type="date"
              required
              value={form.preferredDate}
              onChange={(e) => setForm({ ...form, preferredDate: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
              Delivery Deadline *
            </label>
            <input
              type="date"
              required
              value={form.deliveryDeadline}
              onChange={(e) => setForm({ ...form, deliveryDeadline: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>

        {/* Receiver & Image */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
              Receiver Name
            </label>
            <input
              type="text"
              value={form.receiverName}
              onChange={(e) => setForm({ ...form, receiverName: e.target.value })}
              placeholder="Optional"
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
              Receiver Email (links OTP access)
            </label>
            <input
              type="email"
              value={form.receiverEmail}
              onChange={(e) => setForm({ ...form, receiverEmail: e.target.value })}
              placeholder="receiver@example.com"
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
              Parcel Photo
            </label>
            <label className="mt-1.5 flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-slate-300 px-3.5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">
              <Upload className="h-4 w-4 text-brand-700 shrink-0" />
              <span className="truncate">{parcelImage ? parcelImage.name : 'Upload image (max 5MB)'}</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => setParcelImage(e.target.files?.[0] || null)}
              />
            </label>
          </div>
        </div>

        {/* Prohibited Items Declaration */}
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
          <div className="flex items-start gap-3">
            <ShieldAlert className="h-5 w-5 text-amber-700 shrink-0 mt-0.5" />
            <div className="text-xs text-amber-900 space-y-2">
              <p className="font-bold">Permitted Parcel Compliance Declaration</p>
              <p>
                RelayDrop prohibits illegal goods, narcotics, weapons, explosives, flammable liquids, hazardous batteries, and cash.
              </p>
              <label className="flex items-center gap-2 font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.permittedDeclaration}
                  onChange={(e) => setForm({ ...form, permittedDeclaration: e.target.checked })}
                  className="h-4 w-4 rounded border-amber-400 text-brand-700"
                />
                I confirm this parcel contains only legal, safe, permitted items.
              </label>
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-xl bg-brand-700 px-6 py-3 text-sm font-bold text-white hover:bg-brand-800 disabled:opacity-60 transition-colors"
        >
          {submitting ? 'Geocoding & Posting Request...' : 'Post Delivery Request & Find Travellers'}
        </button>
      </form>
    </div>
  );
}
