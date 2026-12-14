import { Link } from 'react-router-dom';
import { Package, ShieldCheck, MapPin, Mail } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-900 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-1">
            <div className="flex items-center gap-2.5 text-white">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600">
                <Package className="h-5 w-5" />
              </div>
              <span className="text-lg font-extrabold tracking-tight">
                Relay<span className="text-emeraldBrand-500">Drop</span>
              </span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-slate-400">
              Connecting parcel senders with verified everyday travellers heading the same way — faster, greener, and community-powered.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white">Platform</h4>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link to="/about" className="hover:text-white transition-colors">
                  About RelayDrop
                </Link>
              </li>
              <li>
                <Link to="/how-it-works" className="hover:text-white transition-colors">
                  How It Works
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-white transition-colors">
                  Send a Parcel
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-white transition-colors">
                  Become a Traveller
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white">Trust & Safety</h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-400">
              <li className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-emeraldBrand-500 shrink-0" />
                Two-Stage Pickup & Delivery OTP
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-emeraldBrand-500 shrink-0" />
                OSRM Route & Coordinate Matching
              </li>
              <li>Permitted Parcels Policy Only</li>
              <li>Verified Community Profiles</li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white">Support</h4>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link to="/contact" className="inline-flex items-center gap-2 hover:text-white transition-colors">
                  <Mail className="h-4 w-4 text-emeraldBrand-500" />
                  Contact Support
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-white transition-colors">
                  Member Login
                </Link>
              </li>
              <li>
                <Link to="/admin/login" className="hover:text-white transition-colors text-slate-400">
                  Admin Portal
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-slate-800 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} RelayDrop Community Delivery Platform. All rights reserved.</p>
          <p>OpenStreetMap & OSRM powered routing • Secure OTP verification</p>
        </div>
      </div>
    </footer>
  );
}
