import { Link } from 'react-router-dom';
import { ShieldAlert, CheckCircle2, Globe2, Users, ArrowRight } from 'lucide-react';

const PERMITTED_ITEMS = [
  'Documents, books, stationery, and personal paperwork',
  'Everyday electronics accessories, clothing, and sealed retail gifts',
  'Non-perishable packaged snacks and household items within size limits',
  'Small tools, spare parts, or hobby gear properly boxed and photographed',
];

const PROHIBITED_ITEMS = [
  'Illegal substances, narcotics, weapons, ammunition, or explosives',
  'Flammable liquids, pressurized gases, corrosive chemicals, or biohazards',
  'Cash, bearer financial instruments, unverified high-value bullion',
  'Perishable open food, live animals, or unsealed hazardous batteries',
];

export function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="rounded-3xl bg-white p-8 shadow-sm border border-slate-200 sm:p-10">
        <span className="text-xs font-bold uppercase tracking-widest text-emeraldBrand-600">
          About RelayDrop
        </span>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          Community logistics powered by existing journeys
        </h1>
        <p className="mt-4 text-base leading-relaxed text-slate-600">
          Every day, thousands of commuters, intercity drivers, and rail or bus travellers cover routes with empty trunk or backpack space. Meanwhile, people needing to send urgent small parcels pay high fees for dedicated delivery fleets. RelayDrop bridges that gap safely.
        </p>

        <div className="mt-8 grid gap-6 sm:grid-cols-2">
          <div className="rounded-2xl bg-brand-50 p-6">
            <Globe2 className="h-6 w-6 text-brand-700" />
            <h2 className="mt-3 text-lg font-bold text-brand-900">Sustainable by Design</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-700">
              By matching parcels to trips that are already occurring, RelayDrop reduces duplicate vehicle trips and keeps small-parcel delivery accessible across towns and cities.
            </p>
          </div>
          <div className="rounded-2xl bg-emeraldBrand-50 p-6">
            <Users className="h-6 w-6 text-emeraldBrand-700" />
            <h2 className="mt-3 text-lg font-bold text-slate-900">Mutual Consent & Transparency</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-700">
              RelayDrop never forces an assignment. Senders review route match scores and traveller profiles, travellers accept only parcels that fit their trip, and both verify handovers via OTP.
            </p>
          </div>
        </div>

        <div className="mt-10 border-t border-slate-200 pt-8">
          <h2 className="text-xl font-bold text-slate-900">Permitted vs. Prohibited Parcels</h2>
          <p className="mt-1 text-sm text-slate-600">
            Community safety depends on clear parcel rules enforced before every handover.
          </p>

          <div className="mt-6 grid gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-5">
              <div className="flex items-center gap-2 text-emeraldBrand-700 font-bold text-sm">
                <CheckCircle2 className="h-5 w-5" />
                Permitted Categories
              </div>
              <ul className="mt-3 space-y-2 text-sm text-slate-700">
                {PERMITTED_ITEMS.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emeraldBrand-600" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-rose-200 bg-rose-50/50 p-5">
              <div className="flex items-center gap-2 text-rose-700 font-bold text-sm">
                <ShieldAlert className="h-5 w-5" />
                Strictly Prohibited Items
              </div>
              <ul className="mt-3 space-y-2 text-sm text-slate-700">
                {PROHIBITED_ITEMS.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-600" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-slate-900 p-6 text-white">
          <div>
            <h3 className="text-lg font-bold">Join our verified community</h3>
            <p className="text-sm text-slate-300">Start sending or carrying permitted parcels today.</p>
          </div>
          <Link
            to="/register"
            className="inline-flex items-center gap-2 rounded-xl bg-emeraldBrand-500 px-5 py-2.5 text-sm font-bold text-white hover:bg-emeraldBrand-600 transition-colors"
          >
            Get Started <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
