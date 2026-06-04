import React, { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Activity, MapPin } from 'lucide-react';
import { useAppData } from '../../contexts/AppDataContext.jsx';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import { formatRelativeTime } from '../../utils/format.js';

function cx(...xs) {
  return xs.filter(Boolean).join(' ');
}

function Meter({ label, value, color }) {
  return (
    <div className="rounded-md border border-[#e8e8e8] bg-white p-4">
      <div className="flex items-center justify-between text-sm">
        <div className="font-semibold text-[#002f34]">{label}</div>
        <div className="text-[#6e6e6e]">{value}%</div>
      </div>
      <div className="mt-3 h-2.5 rounded-full bg-slate-200 overflow-hidden">
        <div className={cx('h-full rounded-full', color)} style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}

export function SmartBinDetailsPage() {
  const { binId } = useParams();
  const { smartBins } = useAppData();
  const [loading, setLoading] = useState(true);
  const [bin, setBin] = useState(null);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    smartBins
      .getById(binId)
      .then((b) => alive && setBin(b))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [smartBins, binId]);

  const sectionMeters = useMemo(() => {
    const s = bin?.sections || {};
    return [
      { k: 'Plastic', v: s.plastic ?? 0, c: 'bg-rose-500' },
      { k: 'Paper', v: s.paper ?? 0, c: 'bg-amber-500' },
      { k: 'Metal', v: s.metal ?? 0, c: 'bg-[#23b26d]' },
      { k: 'Other', v: s.other ?? 0, c: 'bg-slate-500' },
    ];
  }, [bin]);

  if (loading) return <Skeleton className="h-[520px] w-full" />;

  if (!bin) {
    return (
      <section className="rounded-md border border-[#e8e8e8] bg-white shadow-sm p-8">
        <div className="font-semibold text-[#002f34]">Bin not found.</div>
      </section>
    );
  }

  return (
    <div className="space-y-6">
      <header className="rounded-md border border-[#e8e8e8] bg-white shadow-sm p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="text-xs font-semibold text-[#23b26d]">Smart bin</div>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#002f34]">{bin.id}</h1>
            <div className="mt-2 text-sm text-[#6e6e6e] inline-flex items-center gap-2">
              <MapPin className="h-4 w-4 text-[#23b26d]" />
              {bin.location}
            </div>
          </div>
          <div className="rounded-md border border-[#e8e8e8] bg-slate-50 p-4">
            <div className="text-xs text-[#6e6e6e]">Last updated</div>
            <div className="font-semibold text-[#002f34]">{formatRelativeTime(bin.lastUpdated)}</div>
          </div>
        </div>
      </header>

      <section className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 rounded-md border border-[#e8e8e8] bg-white shadow-sm p-6">
          <div className="font-bold tracking-tight text-[#002f34]">Overall fill</div>
          <div className="mt-4 flex items-end justify-between">
            <div className="text-5xl font-bold tracking-tight text-[#002f34]">{bin.fillLevel}%</div>
            <div className="text-sm text-[#6e6e6e] inline-flex items-center gap-2">
              <Activity className="h-4 w-4 text-[#23b26d]" />
              Status: <span className="font-semibold capitalize text-[#002f34]">{bin.status}</span>
            </div>
          </div>
          <div className="mt-5 h-3 rounded-full bg-slate-200 overflow-hidden">
            <div
              className={cx('h-full rounded-full', bin.fillLevel >= 80 ? 'bg-rose-500' : bin.fillLevel >= 60 ? 'bg-amber-500' : 'bg-[#23b26d]')}
              style={{ width: `${bin.fillLevel}%` }}
            />
          </div>

          <div className="mt-6 grid sm:grid-cols-2 gap-4">
            {sectionMeters.map((m) => (
              <Meter key={m.k} label={m.k} value={m.v} color={m.c} />
            ))}
          </div>
        </div>

        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-md border border-[#e8e8e8] bg-white shadow-sm p-6">
            <div className="font-bold tracking-tight text-[#002f34]">Historical chart (placeholder)</div>
            <div className="mt-3 h-44 rounded-md border border-[#e8e8e8] bg-slate-50 flex items-center justify-center text-sm text-[#6e6e6e]">
              History integration point
            </div>
          </div>

          <div className="rounded-md border border-[#e8e8e8] bg-white shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-[#e8e8e8]">
              <div className="font-bold tracking-tight text-[#002f34]">Activity logs</div>
            </div>
            <div className="divide-y divide-[#e8e8e8]">
              {bin.logs?.map((l) => (
                <div key={l.id} className="px-6 py-4">
                  <div className="text-xs text-slate-400">{formatRelativeTime(l.at)}</div>
                  <div className="mt-1 text-sm text-[#6e6e6e]">{l.text}</div>
                </div>
              ))}
              {!bin.logs?.length ? (
                <div className="px-6 py-10 text-center text-sm text-[#6e6e6e]">No logs available.</div>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      <section className="rounded-md border border-[#e8e8e8] bg-white shadow-sm overflow-hidden">
        <div className="p-5 font-bold tracking-tight text-[#002f34]">Location on map</div>
        <div className="h-[300px] w-full border-t border-[#e8e8e8] relative z-0">
          {bin.coords ? (
            <MapContainer center={bin.coords} zoom={15} style={{ height: '100%', width: '100%' }}>
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <Marker position={bin.coords}>
                <Popup>
                  <div className="text-sm">
                    <div className="font-bold text-[#002f34]">{bin.id}</div>
                    <div className="text-[#6e6e6e]">{bin.location}</div>
                  </div>
                </Popup>
              </Marker>
            </MapContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-sm text-slate-400 italic">
              Coordinates not available for this bin.
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

// Map Dependencies (Dynamic Import would be better, but we'll import here)
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for default marker icons in Leaflet + Webpack/Vite
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';

let DefaultIcon = L.icon({
    iconUrl: markerIcon,
    iconRetinaUrl: markerIcon2x,
    shadowUrl: markerShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

