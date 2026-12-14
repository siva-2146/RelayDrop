import { useState } from 'react';
import { ShieldCheck, Upload, CheckCircle2, AlertCircle, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { StatusBadge } from '../../components/StatusBadge';

export function ProfileVerificationPage() {
  const { user, setUser } = useAuth();
  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    vehicleType: user?.travellerProfile?.vehicleType || '',
    bio: user?.travellerProfile?.bio || '',
    preferredRoutes: user?.travellerProfile?.preferredRoutes || '',
  });
  const [avatarFile, setAvatarFile] = useState(null);
  const [verifyForm, setVerifyForm] = useState({
    documentType: user?.verificationDetails?.documentType || 'National ID / Driving License',
    documentLast4: user?.verificationDetails?.documentLast4 || '',
    vehicleInfo: user?.verificationDetails?.vehicleInfo || '',
    notes: user?.verificationDetails?.notes || '',
  });
  const [feedback, setFeedback] = useState({ type: '', text: '' });
  const [savingProfile, setSavingProfile] = useState(false);
  const [submittingVerify, setSubmittingVerify] = useState(false);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', text: '' });
    try {
      setSavingProfile(true);
      const fd = new FormData();
      fd.append('name', profileForm.name);
      fd.append('phone', profileForm.phone);
      fd.append('vehicleType', profileForm.vehicleType);
      fd.append('bio', profileForm.bio);
      fd.append('preferredRoutes', profileForm.preferredRoutes);
      if (avatarFile) {
        fd.append('profileImage', avatarFile);
      }
      const res = await api.put('/users/profile', fd);
      setUser(res.data.data.user);
      setAvatarFile(null);
      setFeedback({ type: 'success', text: 'Profile updated successfully.' });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Could not update profile.' });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleVerificationSubmit = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', text: '' });
    try {
      setSubmittingVerify(true);
      const res = await api.post('/users/verification-request', verifyForm);
      setUser(res.data.data.user);
      setFeedback({
        type: 'success',
        text: 'Verification request submitted. An admin will review it shortly.',
      });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Verification submission failed.' });
    } finally {
      setSubmittingVerify(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Profile & Verification</h1>
          <p className="text-sm text-slate-600">
            Manage your contact information, traveller profile, and identity verification status.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold uppercase text-slate-500">Verification:</span>
          <StatusBadge status={user?.verificationStatus} />
        </div>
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

      <div className="grid gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleProfileSave}
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7 space-y-4"
        >
          <div className="flex items-center gap-4 border-b border-slate-100 pb-4">
            {user?.profileImage ? (
              <img
                src={user.profileImage}
                alt={user.name}
                className="h-14 w-14 rounded-full object-cover border border-slate-200"
              />
            ) : (
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-100 text-brand-700">
                <User className="h-6 w-6" />
              </div>
            )}
            <div>
              <p className="text-base font-bold text-slate-900">{user?.name}</p>
              <p className="text-xs text-slate-500">{user?.email}</p>
              <label className="mt-1.5 inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-brand-700 hover:underline">
                <Upload className="h-3.5 w-3.5" />
                {avatarFile ? avatarFile.name : 'Upload new photo'}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => setAvatarFile(e.target.files?.[0] || null)}
                />
              </label>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600">Full Name</label>
              <input
                type="text"
                required
                value={profileForm.name}
                onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600">Phone</label>
              <input
                type="text"
                required
                value={profileForm.phone}
                onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"
              />
            </div>
          </div>

          {user?.role === 'traveller' && (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-600">
                    Primary Travel Mode
                  </label>
                  <select
                    value={profileForm.vehicleType}
                    onChange={(e) => setProfileForm({ ...profileForm, vehicleType: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white focus:border-brand-600 focus:outline-none"
                  >
                    <option value="">Select mode</option>
                    {['Car', 'SUV', 'Bike', 'Train', 'Bus', 'Flight', 'Other'].map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-600">
                    Preferred Routes
                  </label>
                  <input
                    type="text"
                    value={profileForm.preferredRoutes}
                    onChange={(e) => setProfileForm({ ...profileForm, preferredRoutes: e.target.value })}
                    placeholder="e.g., Bengaluru - Mysuru"
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-slate-600">
                  Traveller Bio
                </label>
                <textarea
                  rows={3}
                  value={profileForm.bio}
                  onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                  placeholder="Share your usual commute schedule and parcel handling care..."
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"
                />
              </div>
            </>
          )}

          <button
            type="submit"
            disabled={savingProfile}
            className="rounded-xl bg-brand-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-800 disabled:opacity-60"
          >
            {savingProfile ? 'Saving...' : 'Save Profile'}
          </button>
        </form>

        <form
          onSubmit={handleVerificationSubmit}
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-5 space-y-4"
        >
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-5 w-5 text-emeraldBrand-600" />
            <h2 className="text-lg font-bold text-slate-900">Identity Verification</h2>
          </div>

          <p className="text-xs leading-relaxed text-slate-600">
            Verified accounts build stronger trust with senders and travellers. Submit your ID reference for administrator review.
          </p>

          {user?.verificationStatus === 'REJECTED' && user?.verificationDetails?.rejectionReason && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
              <strong>Previous rejection reason:</strong> {user.verificationDetails.rejectionReason}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600">
              Document Type
            </label>
            <select
              value={verifyForm.documentType}
              onChange={(e) => setVerifyForm({ ...verifyForm, documentType: e.target.value })}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
            >
              <option value="National ID / Driving License">National ID / Driving License</option>
              <option value="Passport">Passport</option>
              <option value="Government Employee / Student ID">Government / Institutional ID</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600">
              Last 4–6 Characters of ID *
            </label>
            <input
              type="text"
              required
              minLength={4}
              maxLength={6}
              value={verifyForm.documentLast4}
              onChange={(e) => setVerifyForm({ ...verifyForm, documentLast4: e.target.value })}
              placeholder="e.g., 8492"
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600">
              Vehicle / Travel Details
            </label>
            <input
              type="text"
              value={verifyForm.vehicleInfo}
              onChange={(e) => setVerifyForm({ ...verifyForm, vehicleInfo: e.target.value })}
              placeholder="e.g., White Sedan / Daily Intercity Bus"
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600">
              Additional Notes
            </label>
            <textarea
              rows={2}
              value={verifyForm.notes}
              onChange={(e) => setVerifyForm({ ...verifyForm, notes: e.target.value })}
              placeholder="Optional context for admin reviewer"
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={submittingVerify || user?.verificationStatus === 'VERIFIED'}
            className="w-full rounded-xl bg-emeraldBrand-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-emeraldBrand-700 disabled:opacity-60"
          >
            {user?.verificationStatus === 'VERIFIED'
              ? 'Already Verified'
              : submittingVerify
                ? 'Submitting...'
                : user?.verificationStatus === 'PENDING'
                  ? 'Resubmit Verification'
                  : 'Request Verification'}
          </button>
        </form>
      </div>
    </div>
  );
}
