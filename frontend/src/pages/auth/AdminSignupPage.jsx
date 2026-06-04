import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldAlert, Mail, Lock, User, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { useToast } from '../../contexts/ToastContext.jsx';
import { validateEmail } from '../../utils/validators.js';

function cx(...xs) {
  return xs.filter(Boolean).join(' ');
}

export function AdminSignupPage() {
  const { register } = useAuth();
  const { pushToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [touched, setTouched] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const nameOk = form.name.trim().length >= 2;
  const emailOk = validateEmail(form.email) === null;
  const passOk = form.password.length >= 6;
  const canSubmit = nameOk && emailOk && passOk && !loading;

  async function onSubmit(e) {
    e.preventDefault();
    setTouched({ name: true, email: true, password: true });
    setError('');

    const emailError = validateEmail(form.email);
    if (emailError) {
      pushToast({ type: 'error', title: 'Invalid Email', message: emailError });
      return;
    }

    if (!canSubmit) return;
    setLoading(true);
    try {
      await register({ name: form.name, email: form.email, password: form.password, role: 'admin' });
      pushToast({ type: 'success', title: 'Admin Account Initialized', message: 'Check your email for the OTP code.' });
      navigate('/otp', { state: { email: form.email, mode: 'signup' }, replace: true });
    } catch (err) {
      const msg = err?.message || 'Admin signup failed. Please try again.';
      setError(msg);
      pushToast({ type: 'error', title: 'Signup failed', message: msg });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen py-8 overflow-y-auto w-full items-center justify-center p-4 bg-[#fafafa] border-t-4 border-[#e8e8e8]0">
      <div className="w-full max-w-md rounded-lg border border-[#e8e8e8] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.08)] p-8">
        <div className="mb-8 flex justify-center">
          <div className="h-16 w-16 bg-slate-900 rounded-full flex items-center justify-center shadow-[0_4px_12px_rgba(0,0,0,0.10)]">
            <ShieldAlert className="h-8 w-8 text-emerald-400" />
          </div>
        </div>
        <h2 className="text-2xl font-bold tracking-tight text-center text-[#002f34]">Admin Registration</h2>
        <p className="mt-2 text-sm text-[#6e6e6e] text-center">Create a new administrator account for the Relife platform.</p>

        <form onSubmit={onSubmit} className="mt-8 space-y-4">
          <label className="block">
            <div className="text-xs font-semibold text-[#6e6e6e]">Full Name</div>
            <div className="relative mt-1">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#999]" />
              <input
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                onBlur={() => setTouched((t) => ({ ...t, name: true }))}
                className={cx(
                  'w-full h-11 rounded-md pl-9 pr-3 border bg-[#fafafa] text-sm focus:outline-none focus:ring-2 focus:ring-slate-400',
                  touched.name && !nameOk ? 'border-rose-300' : 'border-[#e8e8e8]',
                )}
                placeholder="Admin Name"
                autoComplete="name"
              />
            </div>
            {touched.name && !nameOk ? <div className="mt-1 text-xs text-rose-700">Enter at least 2 characters.</div> : null}
          </label>

          <label className="block">
            <div className="text-xs font-semibold text-[#6e6e6e]">Email Address</div>
            <div className="relative mt-1">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#999]" />
              <input
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                onBlur={() => setTouched((t) => ({ ...t, email: true }))}
                className={cx(
                  'w-full h-11 rounded-md pl-9 pr-3 border bg-[#fafafa] text-sm focus:outline-none focus:ring-2 focus:ring-slate-400',
                  touched.email && !emailOk ? 'border-rose-300' : 'border-[#e8e8e8]',
                )}
                placeholder="administrator@relife.pk"
                inputMode="email"
                autoComplete="email"
              />
            </div>
            {touched.email && !emailOk ? <div className="mt-1 text-xs text-rose-700">Only @gmail.com or @relife.com are allowed.</div> : null}
          </label>

          <label className="block">
            <div className="text-xs font-semibold text-[#6e6e6e]">Security Key (Password)</div>
            <div className="relative mt-1">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#999]" />
              <input
                value={form.password}
                onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                onBlur={() => setTouched((t) => ({ ...t, password: true }))}
                className={cx(
                  'w-full h-11 rounded-md pl-9 pr-10 border bg-[#fafafa] text-sm focus:outline-none focus:ring-2 focus:ring-slate-400',
                  touched.password && !passOk ? 'border-rose-300' : 'border-[#e8e8e8]',
                )}
                placeholder="••••••••"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#bbb] hover:text-[#6e6e6e] focus:outline-none"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {touched.password && !passOk ? <div className="mt-1 text-xs text-rose-700">Minimum 6 characters.</div> : null}
          </label>

          {error ? (
            <div className="rounded-md border border-rose-200 bg-rose-50 text-rose-900 p-3 text-sm">{error}</div>
          ) : null}

          <button
            type="submit"
            disabled={!canSubmit}
            className={cx(
              'w-full h-11 rounded-md font-semibold shadow-[0_1px_3px_rgba(0,0,0,0.08)] transition mt-6',
              canSubmit ? 'bg-slate-900 hover:bg-slate-800 text-white' : 'bg-slate-900/40 text-white cursor-not-allowed',
            )}
          >
            {loading ? 'Processing…' : 'Register Admin'}
          </button>

          <div className="text-center mt-6">
            <Link to="/admin/login" className="text-sm font-semibold text-[#23b26d] hover:underline">
              Already have an admin account? Login
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
