import { Link } from 'react-router-dom';
import { PackagePlus, Compass, Route, KeyRound, CheckCircle2, ArrowRight } from 'lucide-react';

const SENDER_STEPS = [
  'Create an account and post a parcel request with pickup/delivery locations, photo, size, weight, deadline, and proposed reward.',
  'Run Smart Matching to rank travellers whose start, OSRM road route, date, time, and capacity fit your parcel.',
  'Inspect the interactive route map and match breakdown, then send a delivery request to your preferred traveller.',
  'Once accepted, share the Pickup OTP at handover and let the receiver confirm drop-off using the Receiver-only Delivery OTP.',
];

const TRAVELLER_STEPS = [
  'Register as a traveller and submit your verification profile for admin approval.',
  'Publish a journey with starting point, destination, travel date, departure/arrival times, and spare parcel capacity.',
  'Review matching or incoming delivery requests, check route detour distance, and accept or reject at your discretion.',
  'Verify Pickup OTP when collecting the parcel, update transit status, complete delivery with Receiver OTP, and track earnings.',
];

const STATUS_WORKFLOW = [
  { code: 'REQUESTED', label: 'Request Sent', desc: 'Sender selected a matching traveller and awaits acceptance.' },
  { code: 'ACCEPTED', label: 'Traveller Accepted', desc: 'Traveller confirmed the trip; Pickup OTP is ready.' },
  { code: 'PICKED_UP', label: 'Picked Up', desc: 'Pickup OTP verified at handover; Delivery OTP generated for receiver.' },
  { code: 'IN_TRANSIT', label: 'In Transit', desc: 'Parcel is on the road toward the delivery destination.' },
  { code: 'DELIVERED', label: 'Delivered', desc: 'Receiver OTP verified; delivery completed and ready for review.' },
];

export function HowItWorksPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="text-center max-w-3xl mx-auto">
        <span className="text-xs font-bold uppercase tracking-widest text-brand-700">
          Platform Workflow
        </span>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          How RelayDrop Coordinates Every Delivery
        </h1>
        <p className="mt-3 text-base text-slate-600">
          From geocoded coordinates and smart route scoring to two-stage OTP confirmation.
        </p>
      </div>

      <div className="mt-12 grid gap-8 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-100 text-brand-700">
              <PackagePlus className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900">For Senders & Receivers</h2>
              <p className="text-xs text-slate-500">Post parcels & track to completion</p>
            </div>
          </div>
          <ol className="mt-6 space-y-4">
            {SENDER_STEPS.map((text, idx) => (
              <li key={text} className="flex items-start gap-3 text-sm text-slate-700">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-700 text-xs font-bold text-white">
                  {idx + 1}
                </span>
                <span className="leading-relaxed">{text}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emeraldBrand-100 text-emeraldBrand-700">
              <Compass className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900">For Travellers</h2>
              <p className="text-xs text-slate-500">Monetize spare luggage capacity</p>
            </div>
          </div>
          <ol className="mt-6 space-y-4">
            {TRAVELLER_STEPS.map((text, idx) => (
              <li key={text} className="flex items-start gap-3 text-sm text-slate-700">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emeraldBrand-600 text-xs font-bold text-white">
                  {idx + 1}
                </span>
                <span className="leading-relaxed">{text}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>

      {/* Matching & OTP Highlight */}
      <div className="mt-10 grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl bg-brand-900 p-7 text-white">
          <Route className="h-6 w-6 text-emerald-400" />
          <h3 className="mt-3 text-lg font-bold">Smart Route & Schedule Scoring</h3>
          <p className="mt-2 text-sm leading-relaxed text-blue-100">
            RelayDrop evaluates pickup distance from the traveller’s starting point, delivery proximity to the traveller’s OSRM road route, departure time compatibility, and remaining capacity—explaining every match score clearly.
          </p>
        </div>

        <div className="rounded-2xl bg-slate-900 p-7 text-white">
          <KeyRound className="h-6 w-6 text-emerald-400" />
          <h3 className="mt-3 text-lg font-bold">Two-Stage Hashed OTP Verification</h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-300">
            Pickup OTP and Delivery OTP are generated as random codes, stored exclusively as salted bcrypt hashes on the server, expire automatically, and transition delivery states only upon backend verification.
          </p>
        </div>
      </div>

      {/* Status Workflow */}
      <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
        <h2 className="text-xl font-bold text-slate-900">Delivery Lifecycle States</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {STATUS_WORKFLOW.map((st) => (
            <div key={st.code} className="rounded-xl border border-slate-100 bg-slate-50 p-4">
              <div className="flex items-center gap-1.5 text-xs font-bold text-brand-700">
                <CheckCircle2 className="h-4 w-4 text-emeraldBrand-600" />
                {st.code}
              </div>
              <p className="mt-1.5 text-sm font-bold text-slate-900">{st.label}</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">{st.desc}</p>
            </div>
          ))}
        </div>

        <div className="mt-8 flex justify-center">
          <Link
            to="/register"
            className="inline-flex items-center gap-2 rounded-xl bg-brand-700 px-6 py-3 text-sm font-bold text-white hover:bg-brand-800 transition-colors"
          >
            Start Using RelayDrop <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
