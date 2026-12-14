import { useEffect, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';

function createPinIcon(color, label) {
  return L.divIcon({
    className: 'relaydrop-custom-pin',
    html: `<div style="display:flex;align-items:center;gap:4px;background:${color};color:#fff;padding:4px 8px;border-radius:9999px;font-size:11px;font-weight:700;box-shadow:0 2px 8px rgba(0,0,0,0.28);white-space:nowrap;border:2px solid #fff;">${label}</div>`,
    iconSize: [90, 26],
    iconAnchor: [45, 13],
  });
}

function FitBounds({ points }) {
  const map = useMap();

  useEffect(() => {
    if (!points || points.length === 0) return;
    if (points.length === 1) {
      map.setView(points[0], 13);
      return;
    }
    const bounds = L.latLngBounds(points);
    map.fitBounds(bounds, { padding: [45, 45] });
  }, [map, points]);

  return null;
}

export function RouteMap({
  pickup,
  delivery,
  travellerStart,
  travellerEnd,
  parcelRouteGeometry = [],
  travellerRouteGeometry = [],
  heightClass = 'h-80',
}) {
  const markers = useMemo(() => {
    const list = [];
    if (pickup?.lat && pickup?.lng) {
      list.push({
        key: 'pickup',
        pos: [pickup.lat, pickup.lng],
        icon: createPinIcon('#1d4ed8', 'Pickup'),
        title: pickup.label || 'Parcel Pickup',
      });
    }
    if (delivery?.lat && delivery?.lng) {
      list.push({
        key: 'delivery',
        pos: [delivery.lat, delivery.lng],
        icon: createPinIcon('#059669', 'Delivery'),
        title: delivery.label || 'Parcel Delivery',
      });
    }
    if (travellerStart?.lat && travellerStart?.lng) {
      list.push({
        key: 'tStart',
        pos: [travellerStart.lat, travellerStart.lng],
        icon: createPinIcon('#0f172a', 'Traveller Start'),
        title: travellerStart.label || 'Traveller Origin',
      });
    }
    if (travellerEnd?.lat && travellerEnd?.lng) {
      list.push({
        key: 'tEnd',
        pos: [travellerEnd.lat, travellerEnd.lng],
        icon: createPinIcon('#0f766e', 'Traveller End'),
        title: travellerEnd.label || 'Traveller Destination',
      });
    }
    return list;
  }, [pickup, delivery, travellerStart, travellerEnd]);

  const allPoints = useMemo(() => {
    const pts = markers.map((m) => m.pos);
    if (parcelRouteGeometry?.length) pts.push(...parcelRouteGeometry);
    if (travellerRouteGeometry?.length) pts.push(...travellerRouteGeometry);
    return pts;
  }, [markers, parcelRouteGeometry, travellerRouteGeometry]);

  const defaultCenter = markers[0]?.pos || [20.5937, 78.9629];

  const parcelLine =
    parcelRouteGeometry?.length >= 2
      ? parcelRouteGeometry
      : pickup?.lat && delivery?.lat
        ? [
            [pickup.lat, pickup.lng],
            [delivery.lat, delivery.lng],
          ]
        : [];

  const travellerLine =
    travellerRouteGeometry?.length >= 2
      ? travellerRouteGeometry
      : travellerStart?.lat && travellerEnd?.lat
        ? [
            [travellerStart.lat, travellerStart.lng],
            [travellerEnd.lat, travellerEnd.lng],
          ]
        : [];

  return (
    <div className={`w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 ${heightClass}`}>
      <MapContainer
        center={defaultCenter}
        zoom={6}
        scrollWheelZoom={false}
        className="h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <FitBounds points={allPoints} />

        {travellerLine.length >= 2 && (
          <Polyline
            positions={travellerLine}
            pathOptions={{ color: '#059669', weight: 4, opacity: 0.85 }}
          />
        )}

        {parcelLine.length >= 2 && (
          <Polyline
            positions={parcelLine}
            pathOptions={{ color: '#1d4ed8', weight: 4, dashArray: '8 6', opacity: 0.9 }}
          />
        )}

        {markers.map((m) => (
          <Marker key={m.key} position={m.pos} icon={m.icon}>
            <Popup>
              <span className="text-xs font-semibold">{m.title}</span>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
