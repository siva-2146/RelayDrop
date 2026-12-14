import { useEffect, useState, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import {
  KeyRound,
  CheckCircle2,
  Truck,
  Clock,
  Star,
  AlertTriangle,
  RefreshCw,
  AlertCircle,
} from 'lucide-react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { StatusBadge } from '../../components/StatusBadge';
import { RouteMap } from '../../components/RouteMap';

export function DeliveryDetailsPage() {
  const { id } = useParams();
  const { user, socket } = useAuth();

  const [delivery, setDelivery] = useState(null);
  const [parcelRoute, setParcelRoute] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  // OTP inputs
  const [pickupOtpInput, setPickupOtpInput] = useState('');
  const [deliveryOtpInput, setDeliveryOtpInput] = useState('');
  const [otpSubmitting, setOtpSubmitting] = useState(false);

  // Review state
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  // Complaint state
  const [showComplaint, setShowComplaint] = useState(false);
  const [complaintForm, setComplaintForm] = useState({
    reason: 'Delayed Delivery',
    description: '',
  });
  const [complaintEvidence, setComplaintEvidence] = useState(null);

  const loadDelivery = useCallback(async () => {
    try {
      const res = await api.get(`/deliveries/${id}`);
      const del = res.data?.data?.delivery;
      setDelivery(del);
      if (del?.requestId) {
        api
          .post('/geo/route', {
            waypoints: [
              del.requestId.pickupCoordinates,
              del.requestId.deliveryCoordinates,
            ],
          })
          .then((r) => setParcelRoute(r.data?.data))
          .catch(() => {});
      }
    } catch (err) {
      setError(err.message || 'Could not load delivery details');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadDelivery();
  }, [loadDelivery]);

  useEffect(() => {
    if (!socket) return undefined;
    const onNotif = (payload) => {
      if (payload?.notification?.relatedDeliveryId === id) {
        loadDelivery();
      }
    };
    socket.on('notification:new', onNotif);
    return () => socket.off('notification:new', onNotif);
  }, [socket, id, loadDelivery]);

  const handleTravellerDecision = async (action) => {
    setFeedback({ type: '', text: '' });
    try {
      await api.patch(`/deliveries/${id}/respond`, { action });
      setFeedback({
        type: 'success',
        text: action === 'accept' ? 'Delivery accepted! Pickup OTP generated.' : 'Delivery declined.',
      });
      loadDelivery();
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleVerifyPickupOtp = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', text: '' });
    try {
      setOtpSubmitting(true);
      await api.post(`/otp/verify-pickup/${id}`, { otp: pickupOtpInput });
      setPickupOtpInput('');
      setFeedback({ type: 'success', text: 'Pickup OTP verified! Parcel is now PICKED_UP.' });
      loadDelivery();
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setOtpSubmitting(false);
    }
  };

  const handleRegeneratePickupOtp = async () => {
    setFeedback({ type: '', text: '' });
    try {
      await api.post(`/otp/generate-pickup/${id}`);
      setFeedback({ type: 'success', text: 'New Pickup OTP generated.' });
      loadDelivery();
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleMarkInTransit = async () => {
    setFeedback({ type: '', text: '' });
    try {
      await api.patch(`/deliveries/${id}/status`, {
        status: 'IN_TRANSIT',
        note: 'Traveller departed with parcel',
      });
      setFeedback({ type: 'success', text: 'Status updated to IN_TRANSIT.' });
      loadDelivery();
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleVerifyDeliveryOtp = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', text: '' });
    try {
      setOtpSubmitting(true);
      await api.post(`/otp/verify-delivery/${id}`, { otp: deliveryOtpInput });
      setDeliveryOtpInput('');
      setFeedback({ type: 'success', text: 'Delivery OTP verified! Parcel marked DELIVERED.' });
      loadDelivery();
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setOtpSubmitting(false);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', text: '' });
    try {
      await api.post('/reviews', {
        deliveryId: id,
        rating: reviewForm.rating,
        comment: reviewForm.comment,
      });
      setReviewSubmitted(true);
      setFeedback({ type: 'success', text: 'Thank you! Your review has been saved.' });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleComplaintSubmit = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', text: '' });
    try {
      const fd = new FormData();
      fd.append('deliveryId', id);
      fd.append('reason', complaintForm.reason);
      fd.append('description', complaintForm.description);
      if (complaintEvidence) fd.append('evidence', complaintEvidence);

      await api.post('/complaints', fd);
      setShowComplaint(false);
      setComplaintForm({ reason: 'Delayed Delivery', description: '' });
      setFeedback({
        type: 'success',
        text: 'Complaint submitted. An administrator will investigate.',
      });
      loadDelivery();
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
        Loading delivery details...
      </div>
    );
  }

  if (error || !delivery) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-800">
        {error || 'Delivery not found'}
      </div>
    );
  }

  const isSender = delivery.senderId?._id === user?._id;
  const isTraveller = delivery.travellerId?._id === user?._id;
  const req = delivery.requestId;
  const jrn = delivery.journeyId;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-extrabold text-slate-900">{req?.parcelName}</h1>
            <StatusBadge status={delivery.status} />
          </div>
          <p className="mt-1 text-sm text-slate-600">
            {req?.pickupAddress} → {req?.deliveryAddress}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowComplaint((s) => !s)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100"
        >
          <AlertTriangle className="h-4 w-4" />
          Report a Problem
        </button>
      </div>

      {feedback.text && (
        <div
          className={`flex items-start gap-2 rounded-xl border p-3.5 text-sm ${
            feedback.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-rose-200 bg-rose-50 text-rose-800'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Traveller Accept/Reject Banner */}
      {isTraveller && delivery.status === 'REQUESTED' && (
        <div className="rounded-2xl border border-brand-200 bg-brand-50 p-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-brand-900">
              Pending Delivery Proposal from {delivery.senderId?.name}
            </h2>
            <p className="text-xs text-brand-800">
              Reward: ${delivery.agreedReward} • Weight: {req?.parcelWeight} kg ({req?.parcelSize})
            </p>
          </div>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => handleTravellerDecision('reject')}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              Decline
            </button>
            <button
              type="button"
              onClick={() => handleTravellerDecision('accept')}
              className="rounded-xl bg-emeraldBrand-600 px-5 py-2 text-xs font-bold text-white hover:bg-emeraldBrand-700"
            >
              Accept Delivery
            </button>
          </div>
        </div>
      )}

      {/* Two-Stage OTP Action Panels */}
      {delivery.otpAccess?.canViewPickupOtp && delivery.otpAccess?.pickupOtp && (
        <div className="rounded-2xl border border-brand-200 bg-brand-50 p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <KeyRound className="h-6 w-6 text-brand-700 mt-0.5" />
            <div>
              <p className="text-xs font-bold uppercase text-brand-800">
                Stage 1 — Pickup Handover OTP (Share with Traveller at Pickup)
              </p>
              <p className="mt-1 text-3xl font-extrabold tracking-widest text-brand-900">
                {delivery.otpAccess.pickupOtp}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-600">
                Dev Mock OTP Delivery • Valid until{' '}
                {new Date(delivery.otpAccess.pickupOtpExpiresAt).toLocaleTimeString()}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleRegeneratePickupOtp}
            className="inline-flex items-center gap-1.5 rounded-xl border border-brand-300 bg-white px-3.5 py-2 text-xs font-bold text-brand-800 hover:bg-brand-100"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Regenerate OTP
          </button>
        </div>
      )}

      {isTraveller && delivery.status === 'ACCEPTED' && (
        <form
          onSubmit={handleVerifyPickupOtp}
          className="rounded-2xl border border-emeraldBrand-200 bg-emeraldBrand-50 p-5 flex flex-wrap items-end gap-4"
        >
          <div className="flex-1 min-w-[200px]">
            <label className="block text-xs font-bold uppercase text-emeraldBrand-800">
              Stage 1 — Enter Sender Pickup OTP to Confirm Collection
            </label>
            <input
              type="text"
              required
              maxLength={6}
              value={pickupOtpInput}
              onChange={(e) => setPickupOtpInput(e.target.value)}
              placeholder="6-digit Pickup OTP"
              className="mt-1.5 w-full rounded-xl border border-emerald-300 bg-white px-4 py-2.5 text-sm font-bold tracking-widest"
            />
          </div>
          <button
            type="submit"
            disabled={otpSubmitting}
            className="rounded-xl bg-emeraldBrand-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emeraldBrand-700 disabled:opacity-60"
          >
            {otpSubmitting ? 'Verifying...' : 'Verify Pickup OTP'}
          </button>
        </form>
      )}

      {isTraveller && delivery.status === 'PICKED_UP' && (
        <div className="rounded-2xl border border-indigo-200 bg-indigo-50 p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Truck className="h-5 w-5 text-indigo-700" />
            <div>
              <p className="text-sm font-bold text-indigo-950">Parcel Picked Up</p>
              <p className="text-xs text-indigo-700">
                Mark your journey IN_TRANSIT when you are heading toward the destination.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleMarkInTransit}
            className="rounded-xl bg-indigo-700 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-800"
          >
            Mark In Transit
          </button>
        </div>
      )}

      {delivery.otpAccess?.canViewDeliveryOtp && delivery.otpAccess?.deliveryOtp && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 flex items-start gap-3">
          <KeyRound className="h-6 w-6 text-emeraldBrand-700 mt-0.5" />
          <div>
            <p className="text-xs font-bold uppercase text-emeraldBrand-800">
              Stage 2 — Receiver Delivery OTP (Share Only Upon Safe Parcel Arrival)
            </p>
            <p className="mt-1 text-3xl font-extrabold tracking-widest text-slate-900">
              {delivery.otpAccess.deliveryOtp}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-600">
              Only authorized receiver/sender sees this code. Traveller enters it to complete delivery.
            </p>
          </div>
        </div>
      )}

      {isTraveller && ['PICKED_UP', 'IN_TRANSIT'].includes(delivery.status) && (
        <form
          onSubmit={handleVerifyDeliveryOtp}
          className="rounded-2xl border border-brand-200 bg-brand-50 p-5 flex flex-wrap items-end gap-4"
        >
          <div className="flex-1 min-w-[200px]">
            <label className="block text-xs font-bold uppercase text-brand-900">
              Stage 2 — Enter Receiver Delivery OTP to Complete Drop-off
            </label>
            <input
              type="text"
              required
              maxLength={6}
              value={deliveryOtpInput}
              onChange={(e) => setDeliveryOtpInput(e.target.value)}
              placeholder="6-digit Delivery OTP"
              className="mt-1.5 w-full rounded-xl border border-brand-300 bg-white px-4 py-2.5 text-sm font-bold tracking-widest"
            />
          </div>
          <button
            type="submit"
            disabled={otpSubmitting}
            className="rounded-xl bg-brand-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-800 disabled:opacity-60"
          >
            {otpSubmitting ? 'Completing...' : 'Verify Delivery OTP'}
          </button>
        </form>
      )}

      {/* Report Complaint Form */}
      {showComplaint && (
        <form
          onSubmit={handleComplaintSubmit}
          className="rounded-2xl border border-rose-200 bg-white p-6 shadow-sm space-y-4"
        >
          <h2 className="text-base font-bold text-rose-800">File a Delivery Complaint</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600">Reason</label>
              <select
                value={complaintForm.reason}
                onChange={(e) => setComplaintForm({ ...complaintForm, reason: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
              >
                {[
                  'Damaged Parcel',
                  'Delayed Delivery',
                  'Lost or Missing Parcel',
                  'Prohibited Item Suspected',
                  'Unresponsive User',
                  'OTP Handover Issue',
                  'Safety Concern',
                  'Other',
                ].map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600">
                Evidence Photo (Optional)
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setComplaintEvidence(e.target.files?.[0] || null)}
                className="mt-1 w-full text-xs text-slate-600"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600">
              Description *
            </label>
            <textarea
              rows={3}
              required
              minLength={10}
              value={complaintForm.description}
              onChange={(e) =>
                setComplaintForm({ ...complaintForm, description: e.target.value })
              }
              placeholder="Provide detailed context for administrator investigation..."
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="flex gap-3">
            <button
              type="submit"
              className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700"
            >
              Submit Complaint
            </button>
            <button
              type="button"
              onClick={() => setShowComplaint(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Map & Details Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Route & Location Map</h2>
            {parcelRoute && (
              <span className="text-xs font-semibold text-slate-600">
                {parcelRoute.distanceKm} km • ~{parcelRoute.durationMinutes} min
              </span>
            )}
          </div>
          <RouteMap
            pickup={{ ...req?.pickupCoordinates, label: `Pickup: ${req?.pickupAddress}` }}
            delivery={{ ...req?.deliveryCoordinates, label: `Delivery: ${req?.deliveryAddress}` }}
            travellerStart={
              jrn
                ? { ...jrn.startingCoordinates, label: `Traveller Start: ${jrn.startingLocation}` }
                : null
            }
            travellerEnd={
              jrn
                ? { ...jrn.destinationCoordinates, label: `Traveller End: ${jrn.destination}` }
                : null
            }
            parcelRouteGeometry={parcelRoute?.geometry || []}
            travellerRouteGeometry={jrn?.routeGeometry || []}
            heightClass="h-80"
          />

          <div className="grid gap-4 sm:grid-cols-2 text-xs">
            <div className="rounded-xl bg-slate-50 p-3.5 space-y-1">
              <p className="font-bold text-slate-900">Parcel Summary</p>
              <p>Category: {req?.parcelCategory}</p>
              <p>
                Size / Weight: {req?.parcelSize} • {req?.parcelWeight} kg
              </p>
              <p>Agreed Reward: ${delivery.agreedReward}</p>
              <p className="text-slate-600">{req?.parcelDescription}</p>
            </div>
            <div className="rounded-xl bg-slate-50 p-3.5 space-y-1">
              <p className="font-bold text-slate-900">Participants</p>
              <p>Sender: {delivery.senderId?.name}</p>
              <p>
                Traveller: {delivery.travellerId?.name} ({delivery.travellerId?.verificationStatus})
              </p>
              <p>
                Travel Date: {jrn ? new Date(jrn.travelDate).toLocaleDateString() : '—'} (
                {jrn?.departureTime})
              </p>
            </div>
          </div>

          {req?.parcelImage && (
            <div>
              <p className="text-xs font-bold uppercase text-slate-500 mb-2">Parcel Photo</p>
              <img
                src={req.parcelImage}
                alt={req.parcelName}
                className="max-h-56 rounded-xl object-cover border border-slate-200"
              />
            </div>
          )}
        </div>

        {/* Status Timeline & Review */}
        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <Clock className="h-4 w-4 text-brand-700" />
              <h2 className="text-base font-bold text-slate-900">Status History</h2>
            </div>

            <div className="space-y-4">
              {(delivery.statusHistory || []).map((entry, idx) => (
                <div key={idx} className="flex items-start gap-3">
                  <div className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-brand-700" />
                  <div>
                    <div className="flex items-center gap-2">
                      <StatusBadge status={entry.status} />
                      <span className="text-[11px] text-slate-400">
                        {new Date(entry.timestamp).toLocaleString()}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600">{entry.note}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {delivery.status === 'DELIVERED' && (isSender || isTraveller) && !reviewSubmitted && (
            <form
              onSubmit={handleReviewSubmit}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3"
            >
              <div className="flex items-center gap-2">
                <Star className="h-4 w-4 text-amber-500 fill-amber-400" />
                <h2 className="text-base font-bold text-slate-900">
                  Rate {isSender ? delivery.travellerId?.name : delivery.senderId?.name}
                </h2>
              </div>

              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setReviewForm({ ...reviewForm, rating: star })}
                    className={`rounded-lg px-3 py-1.5 text-sm font-bold border ${
                      reviewForm.rating >= star
                        ? 'border-amber-400 bg-amber-50 text-amber-700'
                        : 'border-slate-200 text-slate-400'
                    }`}
                  >
                    {star} ★
                  </button>
                ))}
              </div>

              <textarea
                rows={2}
                value={reviewForm.comment}
                onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                placeholder="Share your experience..."
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />

              <button
                type="submit"
                className="w-full rounded-xl bg-brand-700 px-4 py-2 text-xs font-bold text-white hover:bg-brand-800"
              >
                Submit Review
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
