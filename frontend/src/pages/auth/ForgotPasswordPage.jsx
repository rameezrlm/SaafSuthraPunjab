import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, KeyRound } from 'lucide-react';
import { useToast } from '../../contexts/ToastContext.jsx';
import { authService } from '../../services/authService.js';
import { validateEmail } from '../../utils/validators.js';

function cx(...xs) { return xs.filter(Boolean).join(' '); }

export function ForgotPasswordPage() {
  const { pushToast } = useToast();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [touched, setTouched] = useState(false);
  const [loading, setLoading] = useState(false);
  const emailOk = validateEmail(email) === null;

  async function submit(e) {
    e.preventDefault();
    setTouched(true);
    const emailError = validateEmail(email);
    if (emailError) { pushToast({ type: 'error', title: 'Invalid Email', message: emailError }); return; }
    if (!emailOk) return;
    setLoading(true);
    try {
      await authService.forgotPassword(email);
      pushToast({ type: 'success', title: 'OTP Sent!', message: 'Check your inbox for the 6-digit code.' });
      navigate('/otp', { state: { email, mode: 'forgot' } });
    } catch (err) {
      pushToast({ type: 'error', title: 'Error', message: err?.message || 'Failed to send OTP.' });
    } finally { setLoading(false); }
  }

  return (
    <div className="max-w-md mx-auto bg-white border border-[#e8e8e8] rounded-lg p-6 sm:p-8">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="h-10 w-10 rounded bg-[#f0fdf7] flex items-center justify-center">
          <KeyRound className="h-5 w-5 text-[#23b26d]" />
        </div>
        <div>
          <h1 className="text-[18px] font-bold text-[#002f34]">Forgot password</h1>
          <p className="text-[12px] text-[#6e6e6e] mt-0.5">We'll send an OTP to your email.</p>
        </div>
      </div>

      <form onSubmit={submit} className="space-y-4">
        <label className="block">
          <div className="text-[11px] font-bold text-[#888] uppercase tracking-wider mb-1.5">Email address</div>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#bbb]" />
            <input
              value={email}
              onChange={e => setEmail(e.target.value)}
              onBlur={() => setTouched(true)}
              className={cx(
                'w-full h-10 rounded border pl-9 pr-3 text-[13px] text-[#002f34] bg-white',
                'focus:outline-none focus:border-[#23b26d] transition-colors placeholder:text-[#bbb]',
                touched && !emailOk ? 'border-rose-400' : 'border-[#e8e8e8]'
              )}
              placeholder="you@example.com"
              inputMode="email"
              autoComplete="email"
            />
          </div>
          {touched && !emailOk && <div className="mt-1 text-[11px] text-rose-600">Only @gmail.com or @relife.com allowed.</div>}
        </label>

        <button
          type="submit"
          disabled={!emailOk || loading}
          className={cx(
            'w-full h-10 rounded text-[13px] font-semibold transition-colors',
            emailOk && !loading ? 'bg-[#23b26d] hover:bg-[#1a9058] text-white' : 'bg-[#e8e8e8] text-[#aaa] cursor-not-allowed'
          )}
        >
          {loading ? 'Sending OTP…' : 'Send OTP'}
        </button>

        <div className="text-[13px] text-[#6e6e6e] text-center">
          Remembered?{' '}
          <Link to="/user-login" className="font-semibold text-[#23b26d] hover:underline">Back to login</Link>
        </div>
      </form>
    </div>
  );
}
