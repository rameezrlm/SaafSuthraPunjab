import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Leaf, Lock, Mail, User, Users, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { useToast } from '../../contexts/ToastContext.jsx';
import { validateEmail } from '../../utils/validators.js';

function cx(...xs) { return xs.filter(Boolean).join(' '); }

function roleRedirect(role) {
  if (role === 'admin') return '/admin';
  return '/';
}

export function LoginPage() {
  const { login, verifyAdminOTP } = useAuth();
  const { pushToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || null;

  const [form, setForm] = useState({ email: '', password: '', roleHint: 'user' });
  const [touched, setTouched] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // OTP Verification States for Admin
  const [showOTP, setShowOTP] = useState(false);
  const [otp, setOtp] = useState('');
  const [adminEmail, setAdminEmail] = useState('');

  const emailOk = form.email ? validateEmail(form.email) === null : false;
  const passOk  = form.password.length >= 6;
  const canSubmit = emailOk && passOk && !loading;

  async function onSubmit(e) {
    e.preventDefault();
    setTouched({ email: true, password: true });
    setError('');
    if (!form.email || !form.password) { pushToast({ type: 'warning', title: 'Required Fields', message: 'Please enter both email and password' }); return; }
    const emailError = validateEmail(form.email);
    if (emailError) { pushToast({ type: 'error', title: 'Invalid Email', message: emailError }); return; }
    if (!canSubmit) return;
    setLoading(true);
    try {
      const res = await login({ email: form.email, password: form.password, roleHint: form.roleHint });
      if (res && res.requireOTP) {
        setShowOTP(true);
        setAdminEmail(res.email);
        pushToast({ type: 'info', title: 'OTP Sent', message: 'Verification OTP sent to your registered email.' });
      } else {
        const user = res.user;
        pushToast({ type: 'success', title: 'Welcome back!', message: `Logged in as ${user.name}.` });
        navigate(from || roleRedirect(user.role), { replace: true });
      }
    } catch (err) {
      const msg = err?.message || 'Login failed. Please try again.';
      setError(msg);
      pushToast({ type: 'error', title: 'Login failed', message: msg });
    } finally { setLoading(false); }
  }

  async function onVerifyOTP(e) {
    e.preventDefault();
    setError('');
    if (!otp || otp.length < 6) { pushToast({ type: 'warning', title: 'OTP Required', message: 'Please enter the 6-digit OTP' }); return; }
    setLoading(true);
    try {
      const res = await verifyAdminOTP({ email: adminEmail, otp });
      pushToast({ type: 'success', title: 'Welcome back Admin!', message: `Logged in as ${res.user.name}.` });
      navigate('/admin', { replace: true });
    } catch (err) {
      const msg = err?.message || 'OTP verification failed. Please try again.';
      setError(msg);
      pushToast({ type: 'error', title: 'Verification failed', message: msg });
    } finally { setLoading(false); }
  }

  function handleGoogleLogin() {
    const backendBase = import.meta.env.VITE_RELIFE_API_BASE_URL || 'http://localhost:3000';
    window.location.href = `${backendBase}/auth/google?role=${form.roleHint}`;
  }

  const inputClass = (err) => cx(
    'w-full h-10 rounded border pl-9 pr-3 text-[13px] text-[#002f34] bg-white',
    'focus:outline-none focus:border-[#23b26d] transition-colors placeholder:text-[#bbb]',
    err ? 'border-rose-400' : 'border-[#e8e8e8]',
  );

  return (
    <div className="grid lg:grid-cols-12 gap-0 min-h-[calc(100vh-120px)] items-stretch">
      {/* Left visual panel */}
      <section className="hidden lg:block lg:col-span-7 relative overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&q=80&w=800&h=1200"
          className="absolute inset-0 h-full w-full object-cover"
          alt="Marketplace"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#002f34]/85 via-[#002f34]/40 to-transparent" />
        <div className="relative h-full p-10 flex flex-col justify-end">
          <div className="inline-flex items-center gap-2 bg-white/15 border border-white/25 px-3 py-1.5 rounded text-[12px] font-semibold text-white w-max mb-4">
            <Leaf className="h-3.5 w-3.5" /> Relife Marketplace
          </div>
          <h1 className="text-[32px] sm:text-[40px] font-bold text-white leading-tight mb-3">
            Login to buy, sell &amp; donate responsibly.
          </h1>
          <p className="text-white/75 text-[14px] max-w-md">
            Access your personalized dashboard, manage your listings, and connect with buyers.
          </p>
        </div>
      </section>

      {/* Right form panel */}
      <section className="lg:col-span-5 bg-white border border-[#e8e8e8] p-6 sm:p-8 flex flex-col justify-center">
        {showOTP ? (
          <div>
            <h2 className="text-[22px] font-bold text-[#002f34] tracking-tight">Verify Admin Access</h2>
            <p className="mt-1.5 text-[13px] text-[#6e6e6e] leading-relaxed">
              We have sent a 6-digit verification code to your registered email <strong className="text-[#002f34]">{adminEmail}</strong>.
            </p>

            <form onSubmit={onVerifyOTP} className="space-y-4 mt-6">
              <label className="block">
                <div className="text-[11px] font-bold text-[#888] uppercase tracking-wider mb-1.5">Verification Code</div>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#bbb]" />
                  <input
                    value={otp}
                    onChange={e => setOtp(e.target.value.replace(/\D/g, '').substring(0, 6))}
                    className="w-full h-10 rounded border border-[#e8e8e8] pl-9 pr-3 text-[13px] text-[#002f34] bg-white focus:outline-none focus:border-[#23b26d] transition-colors placeholder:text-[#bbb]"
                    placeholder="Enter 6-digit OTP"
                    maxLength={6}
                    inputMode="numeric"
                    autoFocus
                  />
                </div>
              </label>

              {error && <div className="rounded border border-rose-200 bg-rose-50 text-rose-800 p-3 text-[13px]">{error}</div>}

              <button
                type="submit"
                disabled={otp.length < 6 || loading}
                className={cx('w-full h-10 rounded text-[13px] font-semibold transition-colors mt-1',
                  otp.length === 6 && !loading ? 'bg-[#23b26d] hover:bg-[#1a9058] text-white' : 'bg-[#e8e8e8] text-[#aaa] cursor-not-allowed'
                )}
              >
                {loading ? 'Verifying…' : 'Verify & Enter Admin Panel'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowOTP(false);
                  setOtp('');
                  setError('');
                }}
                className="w-full h-10 rounded text-[13px] font-semibold border border-[#e8e8e8] text-[#555] hover:bg-[#f5f5f5] transition-colors mt-2"
              >
                Cancel and back
              </button>
            </form>
          </div>
        ) : (
          <div>
            <h2 className="text-[22px] font-bold text-[#002f34] tracking-tight">Welcome back</h2>
            <p className="mt-1 text-[13px] text-[#6e6e6e]">Sign in to your Relife account.</p>

            {/* Google */}
            <button
              type="button"
              onClick={handleGoogleLogin}
              className="mt-5 h-10 w-full rounded border border-[#e8e8e8] bg-white text-[13px] font-semibold text-[#444] hover:bg-[#f5f5f5] transition-colors flex items-center justify-center gap-2"
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" className="h-4 w-4">
                <path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z"/>
                <path fill="#FF3D00" d="m6.306 14.691 6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 16.318 4 9.656 8.337 6.306 14.691z"/>
                <path fill="#4CAF50" d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238A11.91 11.91 0 0 1 24 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z"/>
                <path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303a12.04 12.04 0 0 1-4.087 5.571l.003-.002 6.19 5.238C36.971 39.205 44 34 44 24c0-1.341-.138-2.65-.389-3.917z"/>
              </svg>
              Continue with Google
            </button>

            <div className="my-4 flex items-center gap-3">
              <div className="h-px flex-1 bg-[#e8e8e8]" />
              <span className="text-[11px] font-semibold text-[#999] uppercase tracking-wider">or email</span>
              <div className="h-px flex-1 bg-[#e8e8e8]" />
            </div>

            <form onSubmit={onSubmit} className="space-y-3">
              {/* Role toggle */}
              <div>
                <div className="text-[11px] font-bold text-[#888] uppercase tracking-wider mb-1.5">Account type</div>
                <div className="flex gap-2">
                  {[{ id: 'user', label: 'User', Icon: User }, { id: 'ngo', label: 'NGO', Icon: Users }].map(({ id, label, Icon }) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setForm(f => ({ ...f, roleHint: id }))}
                      className={cx(
                        'flex-1 h-9 rounded border text-[13px] font-semibold transition-colors flex items-center justify-center gap-2',
                        form.roleHint === id
                          ? 'border-[#23b26d] bg-[#f0fdf7] text-[#23b26d]'
                          : 'border-[#e8e8e8] bg-white text-[#444] hover:bg-[#f5f5f5]',
                      )}
                    >
                      <Icon className="h-3.5 w-3.5" /> {label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Email */}
              <label className="block">
                <div className="text-[11px] font-bold text-[#888] uppercase tracking-wider mb-1.5">Email</div>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#bbb]" />
                  <input
                    value={form.email}
                    onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                    onBlur={() => setTouched(t => ({ ...t, email: true }))}
                    className={inputClass(touched.email && !emailOk)}
                    placeholder="you@example.com"
                    inputMode="email"
                    autoComplete="email"
                  />
                </div>
                {touched.email && !emailOk && <div className="mt-1 text-[11px] text-rose-600">{validateEmail(form.email) || 'Email required'}</div>}
              </label>

              {/* Password */}
              <label className="block">
                <div className="text-[11px] font-bold text-[#888] uppercase tracking-wider mb-1.5">Password</div>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#bbb]" />
                  <input
                    value={form.password}
                    onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                    onBlur={() => setTouched(t => ({ ...t, password: true }))}
                    className={cx(inputClass(touched.password && !passOk), 'pr-9')}
                    placeholder="••••••••"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                  />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#bbb] hover:text-[#444] transition-colors">
                    {showPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  </button>
                </div>
                {touched.password && !passOk && <div className="mt-1 text-[11px] text-rose-600">Minimum 6 characters.</div>}
              </label>

              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center gap-2 text-[13px] text-[#6e6e6e] cursor-pointer">
                  <input type="checkbox" className="h-3.5 w-3.5 rounded border-[#e8e8e8] accent-[#23b26d]" />
                  Remember me
                </label>
                <Link to="/forgot-password" className="text-[13px] font-semibold text-[#23b26d] hover:underline">Forgot password?</Link>
              </div>

              {error && <div className="rounded border border-rose-200 bg-rose-50 text-rose-800 p-3 text-[13px]">{error}</div>}

              <button
                type="submit"
                disabled={!canSubmit}
                className={cx('w-full h-10 rounded text-[13px] font-semibold transition-colors mt-1',
                  canSubmit ? 'bg-[#23b26d] hover:bg-[#1a9058] text-white' : 'bg-[#e8e8e8] text-[#aaa] cursor-not-allowed'
                )}
              >
                {loading ? 'Signing in…' : 'Login'}
              </button>

              <div className="text-[13px] text-[#6e6e6e] text-center pt-1">
                New to Relife?{' '}
                <Link to="/register" className="font-semibold text-[#23b26d] hover:underline">Create an account</Link>
              </div>
            </form>
          </div>
        )}
      </section>
    </div>
  );
}
