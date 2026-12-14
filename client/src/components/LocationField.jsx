import { useState } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';
import { Search, MapPin, Loader2 } from 'lucide-react';
import { api } from '../services/api';

const pickerIcon = L.divIcon({
  className: 'relaydrop-picker-pin',
  html: '<div style="height:18px;width:18px;border-radius:9999px;background:#1d4ed8;border:3px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,0.4)"></div>',
  iconSize: [18, 18],
  iconAnchor: [9, 9],
});

function MapClickHandler({ onSelect }) {
  useMapEvents({
    click(e) {
      onSelect(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

function Recenter({ coords }) {
  const map = useMap();
  if (coords?.lat && coords?.lng) {
    map.setView([coords.lat, coords.lng], 13);
  }
  return null;
}

export function LocationField({
  label,
  placeholder,
  address,
  coordinates,
  onChange,
  required = true,
}) {
  const [searching, setSearching] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [showMap, setShowMap] = useState(false);
  const [geoError, setGeoError] = useState('');

  const handleGeocodeSearch = async () => {
    if (!address.trim()) return;
    setGeoError('');
    try {
      setSearching(true);
      const res = await api.get('/geo/geocode', { params: { q: address } });
      const results = res.data?.data?.results || [];
      setSuggestions(results);
      if (results.length === 0) {
        setGeoError('No matching addresses found. Try adding city/state or pick on the map.');
      }
    } catch (err) {
      setGeoError(err.message || 'Geocoding failed. You can pick directly on the map.');
      setShowMap(true);
    } finally {
      setSearching(false);
    }
  };

  const handleMapPick = async (lat, lng) => {
    setGeoError('');
    onChange({ address: address || `${lat.toFixed(5)}, ${lng.toFixed(5)}`, coordinates: { lat, lng } });
    try {
      const res = await api.get('/geo/reverse', { params: { lat, lng } });
      const displayName = res.data?.data?.displayName;
      if (displayName) {
        onChange({ address: displayName, coordinates: { lat, lng } });
      }
    } catch {
      // Keep coordinate fallback string
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
          {label} {required ? '*' : ''}
        </label>
        <button
          type="button"
          onClick={() => setShowMap((s) => !s)}
          className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:underline"
        >
          <MapPin className="h-3.5 w-3.5" />
          {showMap ? 'Hide Map Picker' : 'Pick on Map'}
        </button>
      </div>

      <div className="flex gap-2">
        <input
          type="text"
          required={required}
          value={address}
          onChange={(e) => onChange({ address: e.target.value, coordinates: null })}
          placeholder={placeholder}
          className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-100"
        />
        <button
          type="button"
          onClick={handleGeocodeSearch}
          disabled={searching || !address.trim()}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-50"
        >
          {searching ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Search className="h-3.5 w-3.5" />}
          Locate
        </button>
      </div>

      {coordinates?.lat && coordinates?.lng && (
        <p className="text-[11px] font-medium text-emeraldBrand-700">
          Coordinates locked: {coordinates.lat.toFixed(5)}, {coordinates.lng.toFixed(5)}
        </p>
      )}

      {geoError && <p className="text-xs text-rose-600">{geoError}</p>}

      {suggestions.length > 0 && (
        <ul className="max-h-40 overflow-y-auto rounded-xl border border-slate-200 bg-white divide-y divide-slate-100 shadow-sm">
          {suggestions.map((item, idx) => (
            <li key={`${item.lat}-${item.lng}-${idx}`}>
              <button
                type="button"
                onClick={() => {
                  onChange({
                    address: item.displayName,
                    coordinates: { lat: item.lat, lng: item.lng },
                  });
                  setSuggestions([]);
                }}
                className="w-full px-3 py-2 text-left text-xs text-slate-700 hover:bg-brand-50"
              >
                {item.displayName}
              </button>
            </li>
          ))}
        </ul>
      )}

      {showMap && (
        <div className="overflow-hidden rounded-xl border border-slate-200">
          <div className="bg-slate-50 px-3 py-1.5 text-[11px] text-slate-600 border-b border-slate-200">
            Click anywhere on the map to set exact coordinates
          </div>
          <div className="h-52 w-full">
            <MapContainer
              center={coordinates?.lat ? [coordinates.lat, coordinates.lng] : [12.9716, 77.5946]}
              zoom={coordinates?.lat ? 13 : 6}
              className="h-full w-full"
            >
              <TileLayer
                attribution='&copy; OpenStreetMap'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <MapClickHandler onSelect={handleMapPick} />
              {coordinates?.lat && (
                <>
                  <Recenter coords={coordinates} />
                  <Marker position={[coordinates.lat, coordinates.lng]} icon={pickerIcon} />
                </>
              )}
            </MapContainer>
          </div>
        </div>
      )}
    </div>
  );
}
