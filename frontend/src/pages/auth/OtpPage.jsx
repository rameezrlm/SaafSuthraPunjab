import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { KeyRound, ShieldCheck, Clock, RefreshCw } from 'lucide-react';
import { useToast } from '../../contexts/ToastContext.jsx';
import { authService } from '../../services/authService.js';

const OTP_DURATION_SECONDS = 3 * 60;

function clampDigit(v) {
  const s = String(v || '').replace(/\D/g, '');
  return s.slice(-1);
}

function formatTime(secs) {
  const m = Math.floor(secs / 60).toString().padStart(2, '0');
  const s = (secs % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

function cx(...xs) { return xs.filter(Boolean).join(' '); }

export function OtpPage() {
  const { pushToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const email = location.state?.email || '';
  const mode  = location.state?.mode  || 'signup';

  const [digits, setDigits]     = useState(['', '', '', '', '', '']);
  const [loading, setLoading]   = useState(false);
  const [resending, setResending] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(OTP_DURATION_SECONDS);
  const timerRef = useRef(null);

  const startTimer = useCallback(() => {
    setSecondsLeft(OTP_DURATION_SECONDS);
    clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setSecondsLeft(s => { if (s <= 1) { clearInterval(timerRef.current); return 0; } return s - 1; });
    }, 1000);
  }, []);

  useEffect(() => { startTimer(); return () => clearInterval(timerRef.current); }, [startTimer]);

  const isExpired = secondsLeft === 0;
  const timerColor = secondsLeft > 5 * 60 ? 'text-[#23b26d]' : secondsLeft > 60 ? 'text-amber-600' : 'text-rose-600';

  const inputs = useRef([]);
  const otp = useMemo(() => digits.join(''), [digits]);
  const complete = otp.length === 6 && !digits.includes('');

  function setAt(i, val) {
    const d = clampDigit(val);
    setDigits(prev => { const next = [...prev]; next[i] = d; return next; });
    if (d && i < 5) inputs.current[i + 1]?.focus?.();
  }

  function onKeyDown(i, e) {
    if (e.key === 'Backspace' && !digits[i] && i > 0) inputs.current[i - 1]?.focus?.();
  }

  function onPaste(e) {
    const raw = e.clipboardData.getData('text') || '';
    const only = raw.replace(/\D/g, '').slice(0, 6).split('');
    if (!only.length) return;
    e.preventDefault();
    setDigits(prev => prev.map((_, idx) => only[idx] || ''));
    inputs.current[Math.min(only.length - 1, 5)]?.focus?.();
  }

  async function handleVerify() {
    if (!complete || isExpired) return;
    if (!email) { pushToast({ type: 'error', title: 'Missing email', message: 'Please restart from login/signup.' }); return; }
    setLoading(true);
    try {
      await authService.verifyOTP(email, otp);
      clearInterval(timerRef.current);
      pushToast({ type: 'success', title: 'Verified!', message: 'OTP verified successfully.' });
      navigate(mode === 'forgot' ? '/reset-password' : '/', { state: { email, otp }, replace: true });
    } catch (err) {
      pushToast({ type: 'error', title: 'Invalid OTP', message: err?.message || 'The code is incorrect or expired.' });
    } finally { setLoading(false); }
  }

  async function handleResend() {
    if (!email || !isExpired) return;
    setResending(true);
    try {
      await authService.resendOTP(email, mode);
      pushToast({ type: 'info', title: 'New code sent!', message: 'Check your email for a fresh OTP.' });
      setDigits(['', '', '', '', '', '']);
      inputs.current[0]?.focus?.();
      startTimer();
    } catch (err) {
      pushToast({ type: 'error', title: 'Failed to resend', message: err?.message || 'Please try again.' });
    } finally { setResending(false); }
  }

  const canVerify = complete && !isExpired && !loading;

  return (
    <div className="grid lg:grid-cols-12 gap-0 min-h-[calc(100vh-120px)] items-stretch">
      {/* Left visual */}
      <aside className="hidden lg:block lg:col-span-7 relative overflow-hidden">
        <img src="https://images.unsplash.com/photo-1522204523234-8729aa6e3d5f?auto=format&fit=crop&q=80&w=1200&h=1600" className="absolute inset-0 h-full w-full object-cover" alt="Security" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#002f34]/85 via-[#002f34]/40 to-transparent" />
        <div className="relative h-full p-10 flex flex-col justify-end">
          <div className="inline-flex items-center gap-2 bg-white/15 border border-white/25 px-3 py-1.5 rounded text-[12px] font-semibold text-white w-max mb-4">
            <ShieldCheck className="h-3.5 w-3.5" /> Relife • Secure Access
          </div>
          <h1 className="text-[32px] font-bold text-white leading-tight mb-3">Security first.</h1>
          <p className="text-white/75 text-[14px] max-w-md">Multi-factor authentication keeps your transactions and donations safe.</p>
        </div>
      </aside>

      {/* Right panel */}
      <section className="lg:col-span-5 bg-white border border-[#e8e8e8] p-6 sm:p-8 flex flex-col justify-center">
        <div className="w-full max-w-sm mx-auto">
          {/* Icon */}
          <div className="h-12 w-12 rounded bg-[#f0fdf7] flex items-center justify-center mb-5">
            <KeyRound className="h-6 w-6 text-[#23b26d]" />
          </div>

          <h1 className="text-[20px] font-bold text-[#002f34]">OTP Verification</h1>
          <p className="text-[13px] text-[#6e6e6e] mt-1">
            Enter the 6-digit code sent to{' '}
            <span className="font-semibold text-[#002f34]">{email || 'your email'}</span>
          </p>

          {/* Timer */}
          <div className="mt-5 flex items-center gap-2">
            <Clock className={cx('h-4 w-4', timerColor)} />
            <span className={cx('text-[13px] font-semibold', timerColor)}>
              {isExpired ? 'Code expired' : `Expires in ${formatTime(secondsLeft)}`}
            </span>
          </div>
          <div className="mt-1.5 h-1.5 rounded-full bg-[#f0f0f0] overflow-hidden">
            <div
              className={cx('h-full rounded-full transition-all duration-1000', secondsLeft > 5 * 60 ? 'bg-[#23b26d]' : secondsLeft > 60 ? 'bg-amber-400' : 'bg-rose-500')}
              style={{ width: `${(secondsLeft / OTP_DURATION_SECONDS) * 100}%` }}
            />
          </div>

          {/* OTP inputs */}
          <div className="mt-6 flex justify-center gap-2" onPaste={onPaste}>
            {digits.map((d, i) => (
              <input
                key={i}
                ref={el => (inputs.current[i] = el)}
                value={d}
                onChange={e => setAt(i, e.target.value)}
                onKeyDown={e => onKeyDown(i, e)}
                inputMode="numeric"
                disabled={isExpired}
                className={cx(
                  'h-12 w-10 sm:h-14 sm:w-12 rounded border text-center text-[18px] font-bold text-[#002f34]',
                  'focus:outline-none focus:border-[#23b26d] transition-colors',
                  isExpired ? 'bg-[#f5f5f5] border-[#e8e8e8] text-[#aaa] cursor-not-allowed' : 'bg-white border-[#e8e8e8]'
                )}
                aria-label={`OTP digit ${i + 1}`}
              />
            ))}
          </div>

          <p className="mt-2 text-[11px] text-[#999] text-center">Tip: paste a 6-digit code — boxes will auto-fill.</p>

          {/* Verify button */}
          <button
            type="button"
            disabled={!canVerify}
            onClick={handleVerify}
            className={cx('mt-5 w-full h-10 rounded text-[13px] font-semibold transition-colors',
              canVerify ? 'bg-[#23b26d] hover:bg-[#1a9058] text-white' : 'bg-[#e8e8e8] text-[#aaa] cursor-not-allowed'
            )}
          >
            {loading ? 'Verifying…' : 'Verify & continue'}
          </button>

          {/* Expired notice */}
          {isExpired && (
            <div className="mt-4 rounded border border-amber-200 bg-amber-50 p-3 text-center">
              <p className="text-[13px] font-semibold text-amber-800">Your code has expired.</p>
              <p className="text-[12px] text-amber-700 mt-0.5">Request a new code below.</p>
            </div>
          )}

          {/* Resend */}
          <div className="mt-4 text-center text-[13px] text-[#6e6e6e]">
            {isExpired ? (
              <button type="button" disabled={resending} onClick={handleResend}
                className="inline-flex items-center gap-1.5 font-semibold text-[#23b26d] hover:underline disabled:opacity-50">
                <RefreshCw className={cx('h-3.5 w-3.5', resending && 'animate-spin')} />
                {resending ? 'Sending…' : 'Resend new code'}
              </button>
            ) : (
              <span className="text-[#bbb] text-[12px] flex items-center justify-center gap-1">
                <Clock className="h-3 w-3" /> Resend available after code expires
              </span>
            )}
          </div>

          <div className="mt-3 text-center">
            <Link to="/user-login" className="text-[13px] font-semibold text-[#6e6e6e] hover:underline">Back to login</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
