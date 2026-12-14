import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Compass,
  Leaf,
  Lock,
  MapPin,
  Package,
  Route,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
  Wallet,
} from 'lucide-react';

const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Post a Parcel or Publish a Journey',
    description:
      'Senders list pickup/drop-off addresses, parcel size, photos, and reward. Travellers publish their planned route, departure time, and spare luggage capacity.',
    icon: Package,
  },
  {
    step: '02',
    title: 'Smart Route & Coordinate Matching',
    description:
      'RelayDrop compares pickup proximity, destination closeness to the traveller’s OSRM road route, schedule alignment, and capacity with transparent match scores.',
    icon: Route,
  },
  {
    step: '03',
    title: 'Confirm & Verify with Two-Stage OTP',
    description:
      'Both parties confirm the delivery. A hashed Pickup OTP verifies handover to the traveller, and a Receiver-only Delivery OTP verifies safe drop-off.',
    icon: ShieldCheck,
  },
];

const BENEFITS = [
  {
    title: 'Same-Day & Intercity Flexibility',
    description:
      'Tap into real journeys happening today instead of waiting for rigid courier cutoffs or multi-hub sorting delays.',
    icon: Clock,
  },
  {
    title: 'Fair Community Rewards',
    description:
      'Senders pay less than express couriers while travellers offset fuel or ticket costs along routes they already take.',
    icon: Wallet,
  },
  {
    title: 'Lower Carbon Footprint',
    description:
      'Utilizing existing trips eliminates redundant courier miles and reduces urban congestion.',
    icon: Leaf,
  },
  {
    title: 'Live Map & Status History',
    description:
      'Visualize pickup, drop-off, and road routes on interactive OpenStreetMap views with timestamped status transitions.',
    icon: MapPin,
  },
];

const SAFETY_FEATURES = [
  {
    title: 'Two-Stage Hashed OTP Handover',
    description:
      'Separate Pickup OTP and Receiver-only Delivery OTP generated and verified securely on the backend.',
    icon: Lock,
  },
  {
    title: 'Verified Traveller Screening',
    description:
      'Travellers submit verification profiles reviewed by platform admins before carrying high-trust deliveries.',
    icon: Users,
  },
  {
    title: 'Permitted Parcels Policy',
    description:
      'Strict parcel size, weight, photo documentation, and prohibited-items checks keep every handover transparent.',
    icon: CheckCircle2,
  },
  {
    title: 'Ratings, Reviews & Dispute Resolution',
    description:
      'Two-way ratings after completion plus direct complaint reporting and admin investigation tools.',
    icon: Star,
  },
];

export function LandingPage() {
  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-brand-900 via-brand-800 to-brand-700 text-white">
        <div className="absolute inset-0 opacity-10">
          <div className="h-full w-full bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:24px_24px]" />
        </div>
        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-emerald-200 backdrop-blur">
                <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
                Peer-to-Peer Community Parcel Delivery
              </div>
              <h1 className="mt-5 text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
                Send parcels with people{' '}
                <span className="text-emerald-400">already heading there.</span>
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-relaxed text-blue-100 sm:text-lg">
                RelayDrop matches your small permitted parcels with verified travellers whose existing road journey aligns with your pickup and delivery locations — backed by OSRM route matching, real-time notifications, and two-stage OTP verification.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  to="/register?role=user"
                  className="inline-flex items-center gap-2 rounded-xl bg-emeraldBrand-500 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-emerald-900/20 hover:bg-emeraldBrand-600 transition-colors"
                >
                  Send a Parcel
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/register?role=traveller"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-6 py-3.5 text-sm font-bold text-white backdrop-blur hover:bg-white/20 transition-colors"
                >
                  <Compass className="h-4 w-4 text-emerald-300" />
                  Travel & Earn
                </Link>
                <Link
                  to="/how-it-works"
                  className="text-sm font-semibold text-blue-100 underline-offset-4 hover:text-white hover:underline"
                >
                  See how it works
                </Link>
              </div>

              <div className="mt-10 grid grid-cols-3 gap-4 border-t border-white/15 pt-6 sm:max-w-lg">
                <div>
                  <p className="text-xl font-bold text-white">2-Stage OTP</p>
                  <p className="text-xs text-blue-200">Pickup & Delivery verified</p>
                </div>
                <div>
                  <p className="text-xl font-bold text-white">OSRM + OSM</p>
                  <p className="text-xs text-blue-200">Real road route scoring</p>
                </div>
                <div>
                  <p className="text-xl font-bold text-white">3 Roles</p>
                  <p className="text-xs text-blue-200">Sender, Traveller, Admin</p>
                </div>
              </div>
            </div>

            {/* Interactive-looking workflow summary card */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-white/15 bg-white p-6 text-slate-900 shadow-2xl">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-brand-700">
                      Smart Match Preview
                    </p>
                    <h3 className="mt-0.5 text-lg font-bold text-slate-900">
                      Route-Aligned Delivery Flow
                    </h3>
                  </div>
                  <span className="rounded-full bg-emeraldBrand-50 px-3 py-1 text-xs font-bold text-emeraldBrand-700">
                    OTP Protected
                  </span>
                </div>

                <div className="mt-5 space-y-4">
                  <div className="flex items-start gap-3 rounded-xl bg-slate-50 p-3.5">
                    <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-100 text-brand-700">
                      <MapPin className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        1. Geocoded Pickup & Destination
                      </p>
                      <p className="text-xs text-slate-600">
                        Addresses convert to real coordinates and compare against traveller road routes.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 rounded-xl bg-slate-50 p-3.5">
                    <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emeraldBrand-100 text-emeraldBrand-700">
                      <Route className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        2. Transparent Match Score Breakdown
                      </p>
                      <p className="text-xs text-slate-600">
                        Ranked by pickup proximity, route deviation, departure time, and parcel capacity.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 rounded-xl bg-slate-50 p-3.5">
                    <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-100 text-brand-700">
                      <ShieldCheck className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        3. Mutual Confirmation & Handover OTPs
                      </p>
                      <p className="text-xs text-slate-600">
                        No auto-assignment — sender & traveller agree, then verify pickup and delivery via OTP.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between rounded-xl bg-brand-50 px-4 py-3 text-xs font-medium text-brand-900">
                  <span>Ready to try RelayDrop?</span>
                  <Link
                    to="/register"
                    className="font-bold text-brand-700 hover:text-brand-900 inline-flex items-center gap-1"
                  >
                    Create Free Account <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* What is RelayDrop */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <span className="text-xs font-bold uppercase tracking-widest text-emeraldBrand-600">
            What is RelayDrop?
          </span>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Everyday journeys transformed into trusted local & intercity relays
          </h2>
          <p className="mt-4 text-base text-slate-600 leading-relaxed">
            Instead of dispatching dedicated delivery vehicles for small permitted parcels, RelayDrop coordinates senders with travellers already making the trip. Every step—from photo verification and route matching to OTP handovers and admin oversight—is tracked end-to-end.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {HOW_IT_WORKS_STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="text-2xl font-extrabold text-slate-200">{item.step}</span>
                </div>
                <h3 className="mt-5 text-lg font-bold text-slate-900">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Benefits */}
      <section className="border-y border-slate-200 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-brand-700">
                Why RelayDrop
              </span>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">
                Practical benefits for senders and travellers
              </h2>
            </div>
            <Link
              to="/about"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:text-brand-800"
            >
              Learn about our mission <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {BENEFITS.map((benefit) => {
              const Icon = benefit.icon;
              return (
                <div
                  key={benefit.title}
                  className="rounded-2xl border border-slate-100 bg-slate-50 p-6"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emeraldBrand-100 text-emeraldBrand-700">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-slate-900">{benefit.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{benefit.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Safety & Trust */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <span className="text-xs font-bold uppercase tracking-widest text-emeraldBrand-600">
              Built-In Safeguards
            </span>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">
              Security & accountability at every handover
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-600">
              Peer-to-peer delivery only works when trust is verifiable. RelayDrop enforces strict permitted-item rules, hashes every OTP in the database, logs every status transition, and empowers platform admins to review verifications and investigate complaints.
            </p>
            <div className="mt-6">
              <Link
                to="/how-it-works"
                className="inline-flex items-center gap-2 rounded-xl bg-brand-700 px-5 py-3 text-sm font-semibold text-white hover:bg-brand-800 transition-colors"
              >
                Explore OTP & Verification Flow
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
            {SAFETY_FEATURES.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-3 text-base font-bold text-slate-900">{item.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{item.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-brand-900 px-6 py-12 text-center text-white shadow-xl sm:px-12">
          <h2 className="text-2xl font-extrabold sm:text-3xl">
            Ready to send smarter or earn along your next trip?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-blue-100 sm:text-base">
            Join RelayDrop as a sender or verified traveller and coordinate your first community delivery in minutes.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-4">
            <Link
              to="/register"
              className="rounded-xl bg-emeraldBrand-500 px-6 py-3 text-sm font-bold text-white hover:bg-emeraldBrand-600 transition-colors"
            >
              Create Your Account
            </Link>
            <Link
              to="/login"
              className="rounded-xl border border-white/25 bg-white/10 px-6 py-3 text-sm font-bold text-white hover:bg-white/20 transition-colors"
            >
              Sign In
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
