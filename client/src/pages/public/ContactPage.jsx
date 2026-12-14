import { useState } from 'react';
import { Mail, MessageSquare, ShieldCheck, CheckCircle2, AlertCircle } from 'lucide-react';
import { api } from '../../services/api';

const TOPICS = [
  'General Inquiry',
  'Delivery Support',
  'Traveller Onboarding',
  'Safety & Compliance',
];

export function ContactPage() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    topic: 'General Inquiry',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState({ type: '', text: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ type: '', text: '' });
    if (form.message.trim().length < 10) {
      setStatus({ type: 'error', text: 'Please enter a message of at least 10 characters.' });
      return;
    }

    try {
      setSubmitting(true);
      const res = await api.post('/contact', form);
      setStatus({
        type: 'success',
        text: res.data?.message || 'Message submitted successfully!',
      });
      setForm({ name: '', email: '', topic: 'General Inquiry', message: '' });
    } catch (err) {
      setStatus({
        type: 'error',
        text: err.message || 'Could not submit your inquiry. Please try again.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-5 space-y-5">
          <span className="text-xs font-bold uppercase tracking-widest text-brand-700">
            Contact RelayDrop
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
            Need help with a parcel or journey?
          </h1>
          <p className="text-sm leading-relaxed text-slate-600">
            Reach out to the RelayDrop operations team for traveller onboarding questions, permitted-item clarification, or general feedback. For active delivery disputes, please log in and file a complaint directly from your delivery details page.
          </p>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
            <div className="flex items-start gap-3">
              <Mail className="h-5 w-5 text-brand-700 mt-0.5" />
              <div>
                <p className="text-sm font-bold text-slate-900">Support Desk</p>
                <p className="text-xs text-slate-600">support@relaydrop.local (Mon–Sat, 9 AM – 7 PM)</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <ShieldCheck className="h-5 w-5 text-emeraldBrand-600 mt-0.5" />
              <div>
                <p className="text-sm font-bold text-slate-900">Trust & Safety Escalations</p>
                <p className="text-xs text-slate-600">Handled by platform admins with full audit history</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MessageSquare className="h-5 w-5 text-brand-700 mt-0.5" />
              <div>
                <p className="text-sm font-bold text-slate-900">Persisted Inquiries</p>
                <p className="text-xs text-slate-600">Every contact submission is recorded in MongoDB</p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 space-y-5"
          >
            <h2 className="text-lg font-bold text-slate-900">Send us a message</h2>

            {status.text && (
              <div
                className={`flex items-start gap-2.5 rounded-xl p-3.5 text-sm ${
                  status.type === 'success'
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-rose-50 text-rose-800 border border-rose-200'
                }`}
              >
                {status.type === 'success' ? (
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                ) : (
                  <AlertCircle className="h-5 w-5 shrink-0 text-rose-600" />
                )}
                <span>{status.text}</span>
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Alex Rivera"
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-100"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="alex@example.com"
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-100"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                Topic
              </label>
              <select
                value={form.topic}
                onChange={(e) => setForm({ ...form, topic: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-100"
              >
                {TOPICS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                Message *
              </label>
              <textarea
                rows={4}
                required
                minLength={10}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="Tell us how we can assist you..."
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-100"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-brand-700 px-5 py-3 text-sm font-bold text-white hover:bg-brand-800 disabled:opacity-60 transition-colors"
            >
              {submitting ? 'Sending Message...' : 'Send Inquiry'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
