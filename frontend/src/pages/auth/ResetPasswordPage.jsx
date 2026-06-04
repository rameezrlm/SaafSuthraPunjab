import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Lock, ShieldCheck, Eye, EyeOff } from 'lucide-react';
import { useToast } from '../../contexts/ToastContext.jsx';
import { authService } from '../../services/authService.js';

function cx(...xs) { return xs.filter(Boolean).join(' '); }

export function ResetPasswordPage() {
  const { pushToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const email = location.state?.email || '';
  const otp   = location.state?.otp   || '';

  const [form, setForm] = useState({ password: '', confirm: '' });
  const [touched, setTouched] = useState({});
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm,  setShowConfirm]  = useState(false);

  const passOk    = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/.test(form.password);
  const confirmOk = form.confirm === form.password;
  const canSubmit = passOk && confirmOk && !loading && email && otp;

  async function onSubmit(e) {
    e.preventDefault();
    setTouched({ password: true, confirm: true });
    if (!canSubmit) return;
    setLoading(true);
    try {
      await authService.resetPassword(email, otp, form.password);
      pushToast({ type: 'success', title: 'Password reset!', message: 'You can now log in with your new password.' });
      navigate('/user-login', { replace: true });
    } catch (err) {
      pushToast({ type: 'error', title: 'Reset failed', message: err?.message || 'Please try again.' });
    } finally { setLoading(false); }
  }

  const inputClass = (err) => cx(
    'w-full h-10 rounded border pl-9 pr-9 text-[13px] text-[#002f34] bg-white',
    'focus:outline-none focus:border-[#23b26d] transition-colors placeholder:text-[#bbb]',
    err ? 'border-rose-400' : 'border-[#e8e8e8]',
  );

  if (!email || !otp) {
    return (
      <div className="max-w-md mx-auto bg-white border border-[#e8e8e8] rounded-lg p-8 text-center">
        <ShieldCheck className="h-10 w-10 text-[#ccc] mx-auto mb-4" />
        <h1 className="text-[18px] font-bold text-[#002f34]">Session expired</h1>
        <p className="text-[13px] text-[#6e6e6e] mt-2">Please restart the password reset flow.</p>
        <Link to="/forgot-password" className="mt-5 inline-block h-10 px-5 rounded bg-[#23b26d] text-white text-[13px] font-semibold hover:bg-[#1a9058] transition-colors flex items-center">
          Go to Forgot Password
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto bg-white border border-[#e8e8e8] rounded-lg p-6 sm:p-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="h-10 w-10 rounded bg-[#f0fdf7] flex items-center justify-center">
          <Lock className="h-5 w-5 text-[#23b26d]" />
        </div>
        <div>
          <h1 className="text-[18px] font-bold text-[#002f34]">Set new password</h1>
          <p className="text-[12px] text-[#6e6e6e] mt-0.5">Choose a strong, secure password.</p>
        </div>
      </div>

      <form onSubmit={onSubmit} className="space-y-4">
        {/* New password */}
        <label className="block">
          <div className="text-[11px] font-bold text-[#888] uppercase tracking-wider mb-1.5">New password</div>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#bbb]" />
            <input
              value={form.password}
              onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
              onBlur={() => setTouched(t => ({ ...t, password: true }))}
              className={inputClass(touched.password && !passOk)}
              placeholder="e.g. Abc@1234"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
            />
            <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#bbb] hover:text-[#444] transition-colors">
              {showPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            </button>
          </div>
          {touched.password && !passOk && <div className="mt-1 text-[11px] text-rose-600">Min 8 chars, 1 uppercase, 1 lowercase, 1 number, 1 special character.</div>}
        </label>

        {/* Confirm password */}
        <label className="block">
          <div className="text-[11px] font-bold text-[#888] uppercase tracking-wider mb-1.5">Confirm password</div>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#bbb]" />
            <input
              value={form.confirm}
              onChange={e => setForm(f => ({ ...f, confirm: e.target.value }))}
              onBlur={() => setTouched(t => ({ ...t, confirm: true }))}
              className={inputClass(touched.confirm && !confirmOk)}
              placeholder="Re-enter password"
              type={showConfirm ? 'text' : 'password'}
              autoComplete="new-password"
            />
            <button type="button" onClick={() => setShowConfirm(!showConfirm)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#bbb] hover:text-[#444] transition-colors">
              {showConfirm ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            </button>
          </div>
          {touched.confirm && !confirmOk && <div className="mt-1 text-[11px] text-rose-600">Passwords do not match.</div>}
        </label>

        <button
          type="submit"
          disabled={!canSubmit}
          className={cx('w-full h-10 rounded text-[13px] font-semibold transition-colors',
            canSubmit ? 'bg-[#23b26d] hover:bg-[#1a9058] text-white' : 'bg-[#e8e8e8] text-[#aaa] cursor-not-allowed'
          )}
        >
          {loading ? 'Resetting…' : 'Reset password'}
        </button>

        <div className="text-center">
          <Link to="/user-login" className="text-[13px] font-semibold text-[#23b26d] hover:underline">Back to login</Link>
        </div>
      </form>
    </div>
  );
}
