import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { KeyRound, Mail, CheckCircle2, AlertCircle, ArrowLeft } from 'lucide-react';
import { api } from '../../services/api';

export function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // 1: email, 2: otp, 3: new password
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [devPreview, setDevPreview] = useState('');
  const [status, setStatus] = useState({ type: '', text: '' });
  const [submitting, setSubmitting] = useState(false);

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setStatus({ type: '', text: '' });
    setDevPreview('');
    try {
      setSubmitting(true);
      const res = await api.post('/auth/forgot-password', { email });
      const data = res.data?.data || {};
      if (data.devOtpPreview) {
        setDevPreview(data.devOtpPreview);
      }
      if (data.emailProvider === 'smtp') {
        setStatus({
          type: 'success',
          text: `A 6-digit OTP has been sent to ${email} (valid for ${data.expiresInMinutes || 10} minutes).`,
        });
        setStep(2);
      } else if (data.devOtpPreview) {
        setStatus({
          type: 'success',
          text: `Development mode: SMTP_HOST is not configured in server/.env, so no real email was sent. Use the dev OTP below (valid for ${data.expiresInMinutes || 10} minutes).`,
        });
        setStep(2);
      } else {
        setStatus({
          type: 'error',
          text: `SMTP_HOST is not configured in server/.env, and no active account was found for "${email}". Double-check the email spelling or configure SMTP_HOST=smtp.gmail.com with a Gmail App Password.`,
        });
      }
    } catch (err) {
      setStatus({ type: 'error', text: err.message || 'Could not send reset OTP.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setStatus({ type: '', text: '' });
    try {
      setSubmitting(true);
      await api.post('/auth/verify-reset-otp', { email, otp: otp.trim() });
      setStatus({
        type: 'success',
        text: 'OTP verified. Enter your new password below.',
      });
      setStep(3);
    } catch (err) {
      setStatus({ type: 'error', text: err.message || 'Invalid or expired OTP.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setStatus({ type: '', text: '' });
    if (newPassword.length < 6) {
      setStatus({ type: 'error', text: 'New password must be at least 6 characters.' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setStatus({ type: 'error', text: 'Passwords do not match.' });
      return;
    }

    try {
      setSubmitting(true);
      const res = await api.post('/auth/reset-password', {
        email,
        otp: otp.trim(),
        newPassword,
      });
      setStatus({
        type: 'success',
        text: res.data?.message || 'Password reset successful! Redirecting to login...',
      });
      setTimeout(() => navigate('/login', { replace: true }), 1500);
    } catch (err) {
      setStatus({ type: 'error', text: err.message || 'Could not reset password.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-100 text-brand-700">
            <KeyRound className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-slate-900">Reset Your Password</h1>
            <p className="text-xs text-slate-500">
              {step === 1 && 'Step 1 of 3 — Request a 6-digit email OTP'}
              {step === 2 && 'Step 2 of 3 — Verify OTP sent to your email'}
              {step === 3 && 'Step 3 of 3 — Choose a new password'}
            </p>
          </div>
        </div>

        {status.text && (
          <div
            className={`mt-5 flex items-start gap-2 rounded-xl border p-3 text-sm ${
              status.type === 'success'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border-rose-200 bg-rose-50 text-rose-800'
            }`}
          >
            {status.type === 'success' ? (
              <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
            )}
            <span>{status.text}</span>
          </div>
        )}

        {devPreview && (
          <div className="mt-4 rounded-xl border border-brand-200 bg-brand-50 p-3 text-xs text-brand-900">
            <strong>Nodemailer Dev Fallback (SMTP not configured):</strong> Your reset OTP is{' '}
            <span className="font-extrabold tracking-widest text-brand-700">{devPreview}</span>
          </div>
        )}

        {step === 1 && (
          <form onSubmit={handleSendOtp} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                Registered Email Address
              </label>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-slate-300 pl-10 pr-3.5 py-2.5 text-sm focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-100"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-brand-700 px-4 py-3 text-sm font-bold text-white hover:bg-brand-800 disabled:opacity-60 transition-colors"
            >
              {submitting ? 'Sending OTP...' : 'Send Reset OTP to Email'}
            </button>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={handleVerifyOtp} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                6-Digit OTP for {email}
              </label>
              <input
                type="text"
                required
                maxLength={6}
                minLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                placeholder="123456"
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-center text-lg font-extrabold tracking-widest focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-100"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-emeraldBrand-600 px-4 py-3 text-sm font-bold text-white hover:bg-emeraldBrand-700 disabled:opacity-60 transition-colors"
            >
              {submitting ? 'Verifying...' : 'Verify OTP'}
            </button>

            <div className="flex items-center justify-between text-xs">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="font-semibold text-slate-500 hover:text-slate-800"
              >
                Change email
              </button>
              <button
                type="button"
                onClick={handleSendOtp}
                disabled={submitting}
                className="font-semibold text-brand-700 hover:underline"
              >
                Resend OTP
              </button>
            </div>
          </form>
        )}

        {step === 3 && (
          <form onSubmit={handleResetPassword} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                New Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-100"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                Confirm New Password
              </label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repeat new password"
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-100"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-brand-700 px-4 py-3 text-sm font-bold text-white hover:bg-brand-800 disabled:opacity-60 transition-colors"
            >
              {submitting ? 'Updating Password...' : 'Reset Password'}
            </button>
          </form>
        )}

        <div className="mt-6 border-t border-slate-100 pt-4 text-center">
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-brand-700"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
