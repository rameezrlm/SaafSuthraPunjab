import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Leaf, Mail, Lock, User, Users, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { useToast } from '../../contexts/ToastContext.jsx';
import { validateEmail } from '../../utils/validators.js';

function cx(...xs) { return xs.filter(Boolean).join(' '); }

export function SignupPage() {
  const { register } = useAuth();
  const { pushToast }  = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'user' });
  const [touched, setTouched] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const nameOk  = form.name.trim().length >= 2;
  const emailOk = validateEmail(form.email) === null;
  const passOk  = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/.test(form.password);
  const canSubmit = nameOk && emailOk && passOk && !loading;

  async function onSubmit(e) {
    e.preventDefault();
    setTouched({ name: true, email: true, password: true });
    setError('');
    const emailError = validateEmail(form.email);
    if (emailError) { pushToast({ type: 'error', title: 'Invalid Email', message: emailError }); return; }
    if (!canSubmit) return;
    setLoading(true);
    try {
      await register({ name: form.name, email: form.email, password: form.password, role: form.role });
      pushToast({ type: 'success', title: 'Account created!', message: 'Check your email for the OTP code.' });
      navigate('/otp', { state: { email: form.email, mode: 'signup' }, replace: true });
    } catch (err) {
      const msg = err?.message || 'Signup failed. Please try again.';
      setError(msg);
      pushToast({ type: 'error', title: 'Signup failed', message: msg });
    } finally { setLoading(false); }
  }

  const inputClass = (err) => cx(
    'w-full h-10 rounded border pl-9 pr-3 text-[13px] text-[#002f34] bg-white',
    'focus:outline-none focus:border-[#23b26d] transition-colors placeholder:text-[#bbb]',
    err ? 'border-rose-400' : 'border-[#e8e8e8]',
  );

  return (
    <div className="grid lg:grid-cols-12 gap-0 min-h-[calc(100vh-120px)] items-stretch">
      {/* Left visual */}
      <aside className="hidden lg:block lg:col-span-7 relative overflow-hidden">
        <img src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&q=80&w=1200&h=1600" className="absolute inset-0 h-full w-full object-cover" alt="Marketplace" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#002f34]/85 via-[#002f34]/50 to-transparent" />
        <div className="relative h-full p-10 flex flex-col justify-end">
          <div className="inline-flex items-center gap-2 bg-white/15 border border-white/25 px-3 py-1.5 rounded text-[12px] font-semibold text-white w-max mb-4">
            <Leaf className="h-3.5 w-3.5" /> Relife Marketplace
          </div>
          <h1 className="text-[32px] font-bold text-white leading-tight mb-3">Join the greener marketplace.</h1>
          <p className="text-white/75 text-[14px] max-w-md">Discover thousands of sustainable second-hand goods. Sell items, connect with NGOs, and join the circular economy.</p>
        </div>
      </aside>

      {/* Right form */}
      <section className="lg:col-span-5 bg-white border border-[#e8e8e8] p-6 sm:p-8 flex flex-col justify-center">
        <h2 className="text-[22px] font-bold text-[#002f34] tracking-tight">Create your account</h2>
        <p className="mt-1 text-[13px] text-[#6e6e6e]">Free. Takes 2 minutes.</p>

        <form onSubmit={onSubmit} className="mt-5 space-y-3">
          {/* Role */}
          <div>
            <div className="text-[11px] font-bold text-[#888] uppercase tracking-wider mb-1.5">Account type</div>
            <div className="grid grid-cols-2 gap-2">
              {[{ id: 'user', label: 'User', Icon: User }, { id: 'ngo', label: 'NGO', Icon: Users }].map(({ id, label, Icon }) => (
                <button key={id} type="button" onClick={() => setForm(f => ({ ...f, role: id }))}
                  className={cx('h-9 rounded border text-[13px] font-semibold transition-colors flex items-center justify-center gap-2',
                    form.role === id ? 'border-[#23b26d] bg-[#f0fdf7] text-[#23b26d]' : 'border-[#e8e8e8] text-[#444] hover:bg-[#f5f5f5]'
                  )}
                >
                  <Icon className="h-3.5 w-3.5" /> {label}
                </button>
              ))}
            </div>
          </div>

          {/* Name */}
          <label className="block">
            <div className="text-[11px] font-bold text-[#888] uppercase tracking-wider mb-1.5">Full name</div>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#bbb]" />
              <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} onBlur={() => setTouched(t => ({ ...t, name: true }))}
                className={inputClass(touched.name && !nameOk)} placeholder="Your name" autoComplete="name" />
            </div>
            {touched.name && !nameOk && <div className="mt-1 text-[11px] text-rose-600">Enter at least 2 characters.</div>}
          </label>

          {/* Email */}
          <label className="block">
            <div className="text-[11px] font-bold text-[#888] uppercase tracking-wider mb-1.5">Email</div>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#bbb]" />
              <input value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} onBlur={() => setTouched(t => ({ ...t, email: true }))}
                className={inputClass(touched.email && !emailOk)} placeholder="you@example.com" inputMode="email" autoComplete="email" />
            </div>
            {touched.email && !emailOk && <div className="mt-1 text-[11px] text-rose-600">Only @gmail.com or @relife.com allowed.</div>}
          </label>

          {/* Password */}
          <label className="block">
            <div className="text-[11px] font-bold text-[#888] uppercase tracking-wider mb-1.5">Password</div>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#bbb]" />
              <input value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} onBlur={() => setTouched(t => ({ ...t, password: true }))}
                className={cx(inputClass(touched.password && !passOk), 'pr-9')} placeholder="e.g. Abc@1234" type={showPassword ? 'text' : 'password'} autoComplete="new-password" />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#bbb] hover:text-[#444] transition-colors">
                {showPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              </button>
            </div>
            {touched.password && !passOk && <div className="mt-1 text-[11px] text-rose-600">Min 8 chars, 1 uppercase, 1 lowercase, 1 number, 1 special character.</div>}
          </label>

          {error && <div className="rounded border border-rose-200 bg-rose-50 text-rose-800 p-3 text-[13px]">{error}</div>}

          <button type="submit" disabled={!canSubmit}
            className={cx('w-full h-10 rounded text-[13px] font-semibold transition-colors',
              canSubmit ? 'bg-[#23b26d] hover:bg-[#1a9058] text-white' : 'bg-[#e8e8e8] text-[#aaa] cursor-not-allowed'
            )}
          >
            {loading ? 'Creating account…' : 'Create account'}
          </button>

          <div className="text-[13px] text-[#6e6e6e] text-center">
            Already have an account?{' '}
            <Link to="/user-login" className="font-semibold text-[#23b26d] hover:underline">Login</Link>
          </div>
        </form>
      </section>
    </div>
  );
}
