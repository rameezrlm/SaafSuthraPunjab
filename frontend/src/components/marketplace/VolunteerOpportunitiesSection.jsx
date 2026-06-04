import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { HandHeart, Users, MapPin, Calendar, ArrowRight, Loader2 } from 'lucide-react';
import { apiClient } from '../../utils/apiClient.js';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { useToast } from '../../contexts/ToastContext.jsx';

function cx(...xs) { return xs.filter(Boolean).join(' '); }

const CATEGORY_CONFIG = {
  sorting:      { label: 'Sorting',      bg: 'bg-[#f0fdf7]',  text: 'text-[#23b26d]', border: 'border-[#d0ede0]' },
  organizing:   { label: 'Organizing',   bg: 'bg-teal-50',     text: 'text-teal-700',    border: 'border-teal-200' },
  transporting: { label: 'Transporting', bg: 'bg-cyan-50',     text: 'text-cyan-700',    border: 'border-cyan-200' },
  other:        { label: 'Other',        bg: 'bg-[#fafafa]',    text: 'text-[#6e6e6e]',   border: 'border-[#e8e8e8]' },
};

export function VolunteerOpportunitiesSection() {
  const [opportunities, setOpportunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [signingId, setSigningId] = useState(null);
  const navigate = useNavigate();
  const { user } = useAuth();
  const { pushToast } = useToast();

  useEffect(() => {
    apiClient.get('/volunteer-opportunities/public')
      .then(res => {
        const raw = res.opportunities || [];
        const active = raw.filter(opp => opp.status === 'open' && new Date(opp.date) >= new Date());
        setOpportunities(active);
      })
      .catch(() => setOpportunities([]))
      .finally(() => setLoading(false));
  }, []);

  async function handleVolunteerToggle(opp) {
    if (!user) {
      pushToast({ type: 'warning', title: 'Login Required', message: 'Please log in to sign up as a volunteer.' });
      navigate('/login');
      return;
    }

    const isSignedUp = opp.volunteers?.includes(user.id);
    const action = isSignedUp ? 'leave' : 'signup';
    setSigningId(opp._id);

    try {
      const res = await apiClient.post(`/volunteer-opportunities/${opp._id}/${action}`);
      if (res.success) {
        pushToast({
          type: 'success',
          title: isSignedUp ? 'Cancelled Sign Up' : 'Signed Up Successfully!',
          message: res.message || (isSignedUp ? 'You have removed your signup.' : 'Thank you for volunteering!')
        });
        
        // Update local opportunities
        setOpportunities(prev => prev.map(o => {
          if (o._id === opp._id) {
            const nextVolunteers = isSignedUp
              ? o.volunteers.filter(id => id !== user.id)
              : [...(o.volunteers || []), user.id];
            return { ...o, volunteers: nextVolunteers };
          }
          return o;
        }));
      } else {
        pushToast({ type: 'error', title: 'Action Failed', message: res.message || 'Could not complete operation.' });
      }
    } catch (err) {
      pushToast({ type: 'error', title: 'Error', message: err.message || 'An error occurred.' });
    } finally {
      setSigningId(null);
    }
  }

  const formatEventDate = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', {
      month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
    });
  };

  if (!loading && opportunities.length === 0) return null;

  return (
    <section>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-[#23b26d] flex items-center justify-center">
            <Users className="h-4.5 w-4.5 text-white" strokeWidth={2.5} />
          </div>
          <div>
            <h2 className="text-xl font-bold tracking-tight text-[#002f34]">Volunteer Opportunities</h2>
            <p className="text-xs text-[#999] font-medium mt-0.5">Help verified NGOs organize, sort, or transport donations</p>
          </div>
        </div>
        <button
          onClick={() => navigate('/donations/volunteer-opportunities')}
          className="text-sm font-semibold text-[#23b26d] hover:underline flex items-center gap-1 shrink-0"
        >
          View all <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Opportunities Cards Carousel */}
      <div className="flex gap-4 overflow-x-auto pb-2 hide-scrollbar snap-x snap-mandatory -mx-1 px-1">
        {loading
          ? Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="snap-start shrink-0 w-[290px] h-[210px] rounded-md bg-[#f5f5f5] animate-pulse" />
            ))
          : opportunities.map((opp) => {
              const catCfg = CATEGORY_CONFIG[opp.category] || CATEGORY_CONFIG.other;
              const volCount = opp.volunteers?.length || 0;
              const pct = Math.min(100, Math.round((volCount / opp.volunteersNeeded) * 100));

              const isSignedUp = user && opp.volunteers?.includes(user.id);
              const isFull = volCount >= opp.volunteersNeeded;

              return (
                <div
                  key={opp._id}
                  className="snap-start shrink-0 w-[300px] rounded-md bg-white border border-[#f0f0f0] shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 flex flex-col overflow-hidden group"
                >
                  {/* Top accent bar — emerald */}
                  <div className="h-1 w-full bg-[#f0fdf7]0" />

                  <div className="p-4 flex flex-col flex-1 gap-2.5">
                    {/* Category badge + NGO name */}
                    <div className="flex items-center justify-between gap-2">
                      <span className={cx('inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider border', catCfg.bg, catCfg.text, catCfg.border)}>
                        {catCfg.label}
                      </span>
                      <div className="flex items-center gap-1 text-[11px] text-[#999] font-semibold truncate max-w-[150px]">
                        <HandHeart className="h-3.5 w-3.5 text-[#23b26d] shrink-0" />
                        <span className="truncate">{opp.ngoName}</span>
                      </div>
                    </div>

                    {/* Title */}
                    <p className="text-[14px] font-bold text-[#002f34] leading-snug line-clamp-1">
                      {opp.title}
                    </p>

                    {/* Time & Location */}
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5 text-[11px] text-[#999] font-semibold truncate">
                        <Calendar className="h-3.5 w-3.5 text-[#23b26d] shrink-0" />
                        <span>{formatEventDate(opp.date)}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-[11px] text-[#999] font-semibold truncate">
                        <MapPin className="h-3.5 w-3.5 text-[#23b26d] shrink-0" />
                        <span className="truncate">{opp.location}</span>
                      </div>
                    </div>

                    {/* Progress */}
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[10px] font-bold text-[#999]">
                          {volCount} / {opp.volunteersNeeded} spots filled
                        </span>
                        <span className="text-[10px] font-bold text-[#23b26d]">{pct}%</span>
                      </div>
                      <div className="h-1 w-full rounded-full bg-[#f5f5f5] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#f0fdf7]0 transition-all duration-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>

                    {/* CTA Button */}
                    <button
                      disabled={signingId === opp._id || (isFull && !isSignedUp)}
                      onClick={() => handleVolunteerToggle(opp)}
                      className={cx(
                        "mt-1 w-full h-8.5 rounded-xl font-bold text-[12px] flex items-center justify-center gap-1.5 transition duration-200 border shadow-sm",
                        isSignedUp
                          ? "bg-[#f5f5f5] border-[#e8e8e8] text-[#6e6e6e] hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200"
                          : isFull
                            ? "bg-[#f5f5f5] border-[#e8e8e8] text-[#bbb] cursor-not-allowed"
                            : "bg-[#23b26d] border-emerald-600 text-white hover:bg-[#1a9058]"
                      )}
                    >
                      {signingId === opp._id ? (
                        <><Loader2 className="h-3.5 w-3.5 animate-spin" /> processing…</>
                      ) : isSignedUp ? (
                        "Cancel Registration"
                      ) : isFull ? (
                        "Full"
                      ) : (
                        <>Sign Up Now <ArrowRight className="h-3.5 w-3.5" /></>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
      </div>
    </section>
  );
}
