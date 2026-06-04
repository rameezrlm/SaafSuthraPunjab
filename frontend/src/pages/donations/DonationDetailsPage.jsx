import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { HandHeart, MapPin, Phone } from 'lucide-react';
import { useAppData } from '../../contexts/AppDataContext.jsx';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { useToast } from '../../contexts/ToastContext.jsx';

export function DonationDetailsPage() {
  const { donationId } = useParams();
  const navigate = useNavigate();
  const { donations, messages } = useAppData();
  const { role, ngoStatus } = useAuth();
  const { pushToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [d, setD] = useState(null);
  const [imgIdx, setImgIdx] = useState(0);
  const [requesting, setRequesting] = useState(false);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    donations
      .getById(donationId)
      .then((x) => alive && setD(x))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [donations, donationId]);

  if (role === 'ngo' && ngoStatus !== 'approved') {
    return (
      <div className="max-w-2xl mx-auto text-center py-16 px-4">
        <div className="mb-8 relative inline-flex items-center justify-center">
          <div className="absolute inset-0 rounded-full bg-[#d0ede0]/50 animate-ping" />
          <div className="w-20 h-20 rounded-full bg-[#f0fdf7] border border-[#d0ede0] flex items-center justify-center text-[#23b26d] relative z-10">
            <HandHeart className="h-10 w-10 animate-pulse" />
          </div>
        </div>

        <h1 className="text-3xl font-bold text-[#002f34] tracking-tight">Application Under Review</h1>
        <p className="mt-4 text-base text-[#6e6e6e] max-w-lg mx-auto leading-relaxed">
          Thank you for joining Relife! Your NGO organization profile is currently being reviewed by our administration team.
        </p>

        <div className="mt-8 p-6 rounded-lg border border-[#e8e8e8] bg-[#f8fffe] text-[#002f34] text-sm max-w-md mx-auto shadow-sm flex items-center gap-3">
          <div className="w-1.5 h-1.5 bg-[#f0fdf7]0 rounded-full shrink-0 animate-ping" />
          <p className="text-left font-medium text-[#444] leading-snug">
            To ensure trust and transparency within our circular economy, all NGOs are verified manually. You will receive full access to browse and request donations as soon as your account is approved.
          </p>
        </div>

        <div className="mt-8 flex justify-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="h-11 px-6 rounded-md bg-[#23b26d] hover:bg-[#1a9058] text-white font-semibold shadow-[0_1px_3px_rgba(0,0,0,0.08)] hover:shadow-[0_4px_12px_rgba(0,0,0,0.10)] hover:-translate-y-0.5 transition active:scale-95 duration-200 cursor-pointer"
          >
            Go to Home
          </button>
        </div>
      </div>
    );
  }

  if (loading) return <Skeleton className="h-[520px] w-full" />;

  if (!d) {
    return (
      <section className="rounded-lg border border-[#e8e8e8] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.08)] p-8">
        <div className="font-semibold">Donation not found.</div>
      </section>
    );
  }

  const images = d.images || [];
  const active = images[imgIdx] || images[0];

  return (
    <div className="grid lg:grid-cols-12 gap-6">
      <section className="lg:col-span-8 rounded-lg border border-[#e8e8e8] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.08)] overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-[#e8e8e8]">
          <h1 className="text-2xl font-bold tracking-tight">{d.title}</h1>
          <div className="mt-2 text-sm text-[#6e6e6e] flex items-center gap-2">
            <MapPin className="h-4 w-4 text-[#23b26d]/70" />
            {d.location}
          </div>
        </div>
        <div className="p-5 sm:p-6">
          <div className="rounded-lg overflow-hidden border border-[#e8e8e8]">
            <img src={active} alt={d.title} className="h-[320px] sm:h-[420px] w-full object-cover" />
          </div>
          <div className="mt-4 flex gap-3 overflow-auto pb-2">
            {images.map((src, idx) => (
              <button
                key={src}
                type="button"
                onClick={() => setImgIdx(idx)}
                className={[
                  'h-20 w-24 rounded-md overflow-hidden border transition shrink-0',
                  idx === imgIdx ? 'border-emerald-400 ring-2 ring-emerald-300/40' : 'border-[#e8e8e8] hover:border-[#23b26d]',
                ].join(' ')}
              >
                <img src={src} alt="" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>

          <div className="mt-6">
            <div className="font-bold tracking-tight text-lg">Description</div>
            <p className="mt-3 text-[#444] leading-relaxed">{d.description}</p>
          </div>
        </div>
      </section>

      <aside className="lg:col-span-4 space-y-5">
        <div className="rounded-lg border border-[#d0ede0]/70 bg-[#f0fdf7] shadow-[0_1px_3px_rgba(0,0,0,0.08)] p-5 sm:p-6">
          <div className="flex items-center gap-2 font-bold tracking-tight">
            <HandHeart className="h-5 w-5" />
            Request donation pickup
          </div>
          <p className="mt-2 text-sm text-[#444]">
            Pickup request submitted. The NGO will be notified automatically.
          </p>
          <div className="mt-4">
            <Button
              className={`w-full ${ngoStatus !== 'approved' ? 'bg-[#e8e8e8] text-[#999] cursor-not-allowed border border-slate-300 hover:bg-[#e8e8e8]' : ''}`}
              disabled={requesting || ngoStatus !== 'approved'}
              onClick={async () => {
                if (ngoStatus !== 'approved') {
                  pushToast({ type: 'warning', title: 'Action Required', message: 'Your NGO profile must be approved by an admin before you can request donations.' });
                  return;
                }
                // Bug fix: d.seller is the correct field (not d.donor)
                const sellerId = d.seller?.id || d.seller?._id;
                if (!sellerId) {
                  pushToast({ type: 'error', title: 'Cannot start chat', message: 'This donation has no donor info.' });
                  return;
                }
                setRequesting(true);
                try {
                  const msg = `Hi! Our NGO would like to request a pickup for your donated item: "${d.title}". Please let us know when it's convenient for collection.`;
                  // Bug fix: await the async call — without await, chatId is a Promise object
                  const chatId = await messages.startChat(d.seller?.name || 'Donor', null, sellerId);
                  if (chatId) {
                    pushToast({ type: 'success', title: 'Request sent', message: 'Chat started with donor!' });
                    navigate(`/messages?chatId=${chatId}&message=${encodeURIComponent(msg)}`);
                  } else {
                    pushToast({ type: 'error', title: 'Chat Failed', message: 'Could not start chat. Please try again.' });
                  }
                } catch (err) {
                  pushToast({ type: 'error', title: 'Error', message: err.message || 'Could not start chat.' });
                } finally {
                  setRequesting(false);
                }
              }}
            >
              {ngoStatus !== 'approved' ? 'Pending Approval' : requesting ? 'Starting chat…' : 'Request donation'}
            </Button>
          </div>
        </div>

        <div className="rounded-lg border border-[#e8e8e8] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.08)] p-5 sm:p-6">
          <div className="font-bold tracking-tight">Donor details</div>
          <div className="mt-3 text-sm text-[#444]">
            <div className="font-semibold">{d.seller?.name || 'Anonymous Donor'}</div>
            <div className="mt-1 inline-flex items-center gap-2 text-[#6e6e6e]">
              <Phone className="h-4 w-4" />
              {d.seller?.phone || 'Contact via chat'}
            </div>
          </div>
          <div className="mt-4 rounded-lg border border-[#e8e8e8] bg-white p-4 text-sm text-[#444]">
            <div className="text-xs font-semibold text-[#6e6e6e]">Pickup notes</div>
            <div className="mt-1">{d.pickupNotes}</div>
          </div>
        </div>

        <div className="rounded-lg border border-[#e8e8e8] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.08)] overflow-hidden">
          <div className="p-5 font-bold tracking-tight">Pickup map</div>
          <div className="h-52 w-full border-t border-[#e8e8e8] relative z-0">
            {d.coords ? (
              <MapContainer center={d.coords} zoom={14} style={{ height: '100%', width: '100%' }} zoomControl={false}>
                <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                <Marker position={d.coords} />
              </MapContainer>
            ) : (
              <div className="h-full bg-[#fafafa] flex items-center justify-center text-sm text-[#999] italic">
                Location map unavailable
              </div>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
}

// Map Dependencies
import { MapContainer, TileLayer, Marker } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: markerIcon,
    shadowUrl: markerShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

