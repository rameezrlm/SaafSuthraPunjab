import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, HandHeart, Zap, Loader2 } from 'lucide-react';
import { apiClient } from '../../utils/apiClient.js';
import { useAppData } from '../../contexts/AppDataContext.jsx';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { useToast } from '../../contexts/ToastContext.jsx';

const URGENCY_CONFIG = {
  critical: { label: 'Critical', bg: 'bg-rose-50',    text: 'text-rose-600',   border: 'border-rose-200',   bar: 'bg-rose-400'     },
  high:     { label: 'Urgent',   bg: 'bg-amber-50',   text: 'text-amber-700',  border: 'border-amber-200',  bar: 'bg-amber-400'    },
  medium:   { label: 'Needed',   bg: 'bg-[#f0fdf7]', text: 'text-[#23b26d]',border: 'border-[#d0ede0]',bar: 'bg-[#f0fdf7]0'  },
  low:      { label: 'Seeking',  bg: 'bg-[#fafafa]',   text: 'text-[#6e6e6e]',  border: 'border-[#e8e8e8]',  bar: 'bg-slate-400'    },
};

export function UrgentRequestsSection() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [chattingId, setChattingId] = useState(null);
  const navigate = useNavigate();
  const { messages } = useAppData();
  const { user } = useAuth();
  const { pushToast } = useToast();

  useEffect(() => {
    apiClient.get('/urgent-requests/public')
      .then(res => setRequests(res.requests || []))
      .catch(() => setRequests([]))
      .finally(() => setLoading(false));
  }, []);

  if (!loading && requests.length === 0) return null;

  return (
    <section>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-[#23b26d] flex items-center justify-center">
            <Zap className="h-4.5 w-4.5 text-white" strokeWidth={2.5} />
          </div>
          <div>
            <h2 className="text-xl font-bold tracking-tight text-[#002f34]">NGO Urgent Requests</h2>
            <p className="text-xs text-[#999] font-medium mt-0.5">Verified NGOs urgently need these items — you can help today</p>
          </div>
        </div>
        <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#f0fdf7] border border-[#d0ede0]">
          <span className="h-2 w-2 rounded-full bg-[#f0fdf7]0 animate-pulse" />
          <span className="text-[11px] font-bold text-[#23b26d] uppercase tracking-wider">Live</span>
        </div>
      </div>

      {/* Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pb-2">
        {loading
          ? Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="w-full h-[190px] rounded-md bg-[#f5f5f5] animate-pulse" />
            ))
          : requests.map((req) => {
              const cfg = URGENCY_CONFIG[req.urgency] || URGENCY_CONFIG.medium;
              const fulfilled = req.quantityFulfilled || 0;
              const pct = Math.min(100, Math.round((fulfilled / req.quantity) * 100));

              return (
                <div
                  key={req._id}
                  className="w-full rounded-md bg-white border border-[#f0f0f0] shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 flex flex-col overflow-hidden group"
                >
                  {/* Top accent bar — emerald */}
                  <div className="h-1 w-full bg-[#f0fdf7]0" />

                  <div className="p-4 flex flex-col flex-1 gap-2.5">
                    {/* Urgency badge + NGO name */}
                    <div className="flex items-center justify-between gap-2">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${cfg.bg} ${cfg.text} ${cfg.border}`}>
                        {cfg.label}
                      </span>
                      <div className="flex items-center gap-1 text-[11px] text-[#999] font-semibold truncate max-w-[140px]">
                        <HandHeart className="h-3.5 w-3.5 text-[#23b26d] shrink-0" />
                        <span className="truncate">{req.ngoName}</span>
                      </div>
                    </div>

                    {/* Title */}
                    <p className="text-[15px] font-bold text-[#002f34] leading-snug line-clamp-2">
                      {req.title}
                    </p>

                    {/* Description */}
                    <p className="text-[12px] text-[#999] line-clamp-2 flex-1">
                      {req.description}
                    </p>

                    {/* Progress */}
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[11px] font-semibold text-[#999]">
                          {fulfilled} / {req.quantity} fulfilled
                        </span>
                        <span className={`text-[11px] font-bold ${pct >= 75 ? 'text-[#23b26d]' : 'text-[#bbb]'}`}>{pct}%</span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-[#f5f5f5] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#f0fdf7]0 transition-all duration-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>

                    {/* CTA */}
                    <button
                      disabled={chattingId === req._id}
                      onClick={async () => {
                        if (!user) {
                          pushToast({ type: 'warning', title: 'Login Required', message: 'Please login to contact this NGO.' });
                          navigate('/login');
                          return;
                        }
                        setChattingId(req._id);
                        try {
                          const msg = `Hi! I saw your urgent request for "${req.title}" and I would like to donate. Please let me know how to proceed.`;
                          const chatId = await messages.startChat(req.ngoName, null, req.ngo);
                          if (chatId) {
                            navigate(`/messages?chatId=${chatId}&message=${encodeURIComponent(msg)}`);
                          } else {
                            pushToast({ type: 'error', title: 'Chat Failed', message: 'Could not start chat. Please try again.' });
                          }
                        } catch (err) {
                          pushToast({ type: 'error', title: 'Error', message: err.message || 'Could not start chat.' });
                        } finally {
                          setChattingId(null);
                        }
                      }}
                      className="mt-0.5 w-full h-9 rounded-xl bg-[#23b26d] hover:bg-[#1a9058] disabled:opacity-60 disabled:cursor-not-allowed text-white text-[13px] font-bold flex items-center justify-center gap-1.5 transition-all duration-200 shadow-sm shadow-emerald-100 group-hover:shadow-emerald-200"
                    >
                      {chattingId === req._id
                        ? <><Loader2 className="h-3.5 w-3.5 animate-spin" /> Connecting…</>
                        : <>Donate This <ArrowRight className="h-3.5 w-3.5" /></>}
                    </button>
                  </div>
                </div>
              );
            })}
      </div>

      {!loading && requests.length > 0 && (
        <p className="mt-4 text-center text-[11px] text-[#bbb] font-medium">
          Every item donated helps a verified NGO serve their community better.
        </p>
      )}
    </section>
  );
}
