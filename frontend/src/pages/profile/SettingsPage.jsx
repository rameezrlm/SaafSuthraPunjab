import React, { useState } from 'react';
import {
  Loader2, Lock, Bell, Shield, Trash2, Eye, EyeOff,
  CheckCircle2, ChevronRight, AlertTriangle, X, Link2,
  Globe, LogOut
} from 'lucide-react';
import { apiClient } from '../../utils/apiClient.js';
import { useToast } from '../../contexts/ToastContext.jsx';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { useNavigate } from 'react-router-dom';

function cx(...xs) { return xs.filter(Boolean).join(' '); }

const SECTIONS = [
  { id: 'privacy',      label: 'Privacy',          Icon: Shield },
  { id: 'password',     label: 'Change Password',  Icon: Lock   },
  { id: 'notifications',label: 'Notifications',    Icon: Bell   },
  { id: 'accounts',     label: 'Linked Accounts',  Icon: Link2  },
  { id: 'danger',       label: 'Danger Zone',      Icon: Trash2 },
];

/* ── Reusable Toggle ─────────────────────────────────────────────── */
function Toggle({ checked, onChange, disabled }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cx(
        'relative inline-flex h-6 w-11 shrink-0 rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-[#23b26d]-400 focus:ring-offset-1',
        checked ? 'bg-[#23b26d]' : 'bg-slate-300',
        disabled && 'opacity-50 cursor-not-allowed'
      )}
    >
      <span className={cx(
        'pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out',
        checked ? 'translate-x-5' : 'translate-x-0'
      )} />
    </button>
  );
}

/* ── Section Card ────────────────────────────────────────────────── */
function Card({ title, subtitle, children }) {
  return (
    <div className="bg-white border border-[#e8e8e8] rounded-md shadow-[0_1px_3px_rgba(0,0,0,0.08)] overflow-hidden">
      <div className="px-6 py-5 border-b border-[#f0f0f0]">
        <h2 className="text-[16px] font-bold text-[#002f34]">{title}</h2>
        {subtitle && <p className="text-[13px] text-[#999] mt-0.5">{subtitle}</p>}
      </div>
      <div className="p-6">{children}</div>
    </div>
  );
}

/* ── Password strength meter ─────────────────────────────────────── */
function StrengthBar({ pwd }) {
  const score = [/.{8,}/, /[A-Z]/, /[0-9]/, /[!@#$%^&*]/, /[a-z]/]
    .reduce((s, r) => s + (r.test(pwd) ? 1 : 0), 0);

  const levels = [
    { label: 'Too short',  color: 'bg-rose-400' },
    { label: 'Weak',       color: 'bg-orange-400' },
    { label: 'Fair',       color: 'bg-yellow-400' },
    { label: 'Good',       color: 'bg-emerald-400' },
    { label: 'Strong',     color: 'bg-[#23b26d]' },
  ];
  const level = pwd ? levels[Math.min(score - 1, 4)] ?? levels[0] : null;

  if (!pwd) return null;
  return (
    <div className="mt-2 space-y-1">
      <div className="flex gap-1">
        {levels.map((l, i) => (
          <div key={i} className={cx(
            'h-1 flex-1 rounded-full transition-all',
            i < score ? level.color : 'bg-[#e8e8e8]'
          )} />
        ))}
      </div>
      <p className="text-[11px] font-semibold text-[#999]">{level?.label}</p>
    </div>
  );
}

/* ── Delete Account Modal ────────────────────────────────────────── */
function DeleteModal({ onClose, onConfirm, loading }) {
  const [typed, setTyped] = useState('');
  const confirmed = typed === 'DELETE';

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center">
      <div className="absolute inset-0 bg-slate-900/50 " onClick={onClose} />
      <div className="relative w-full max-w-md mx-4 bg-white rounded-md shadow-[0_4px_20px_rgba(0,0,0,0.14)] border border-rose-100 overflow-hidden animate-scaleIn">
        <div className="bg-rose-50 px-6 py-5 flex items-start gap-4 border-b border-rose-100">
          <div className="h-10 w-10 rounded-full bg-rose-100 flex items-center justify-center shrink-0">
            <AlertTriangle className="h-5 w-5 text-rose-600" />
          </div>
          <div>
            <h3 className="font-bold text-rose-900 text-[16px]">Delete account permanently</h3>
            <p className="text-[13px] text-rose-700 mt-0.5">This action cannot be undone. All your data will be erased.</p>
          </div>
          <button onClick={onClose} className="ml-auto text-rose-400 hover:text-rose-600 transition">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="text-[13px] text-[#444] bg-[#fafafa] rounded-xl p-4 border border-[#e8e8e8] space-y-1">
            <p>• All your posted ads will be deleted</p>
            <p>• Your messages and conversations will be removed</p>
            <p>• Your wishlist and saved items will be lost</p>
            <p>• Your account cannot be recovered</p>
          </div>

          <div>
            <label className="block text-[12px] font-bold text-[#444] mb-1.5">
              Type <span className="font-bold text-rose-600">DELETE</span> to confirm
            </label>
            <input
              value={typed}
              onChange={e => setTyped(e.target.value)}
              placeholder="DELETE"
              className={cx(
                'w-full h-11 px-4 rounded-xl border text-[14px] font-bold focus:outline-none focus:ring-2',
                confirmed
                  ? 'border-rose-400 focus:ring-rose-300 text-rose-700'
                  : 'border-[#e8e8e8] focus:ring-slate-300'
              )}
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              onClick={onClose}
              className="flex-1 h-11 rounded-xl border border-[#e8e8e8] font-bold text-[14px] hover:bg-[#fafafa] transition"
            >
              Cancel
            </button>
            <button
              onClick={onConfirm}
              disabled={!confirmed || loading}
              className={cx(
                'flex-1 h-11 rounded-xl font-bold text-[14px] flex items-center justify-center gap-2 transition',
                confirmed && !loading
                  ? 'bg-rose-600 hover:bg-rose-700 text-white shadow-sm'
                  : 'bg-[#e8e8e8] text-[#bbb] cursor-not-allowed'
              )}
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
              {loading ? 'Deleting…' : 'Delete my account'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════ */
export function SettingsPage() {
  const { pushToast } = useToast();
  const { logout, updateUser, user, role } = useAuth();
  const navigate = useNavigate();

  const sections = SECTIONS.filter(s => role !== 'ngo' || s.id !== 'privacy');
  const [activeSection, setActiveSection] = useState(role === 'ngo' ? 'password' : 'privacy');
  const [loadingProfile, setLoadingProfile] = useState(true);

  /* ── Privacy ── */
  const [showPhone, setShowPhone]         = useState(true);
  const [savingPrivacy, setSavingPrivacy] = useState(false);

  /* ── Notifications ── */
  const [notifEmail,      setNotifEmail]      = useState(true);
  const [notifMessage,    setNotifMessage]    = useState(true);
  const [notifAdActivity, setNotifAdActivity] = useState(true);
  const [savingNotif,     setSavingNotif]     = useState(false);

  /* ── Linked Accounts ── */
  const [hasGoogle,       setHasGoogle]       = useState(false);
  const [googleLoading,   setGoogleLoading]   = useState(false);

  React.useEffect(() => {
    async function loadSettings() {
      try {
        setLoadingProfile(true);
        const res = await apiClient.get('/profile/me');
        if (res.success && res.user) {
          setShowPhone(res.user.showPhone ?? true);
          setHasGoogle(!!res.user.googleId);
          if (res.user.notificationPreferences) {
            setNotifEmail(res.user.notificationPreferences.emailNotifs ?? true);
            setNotifMessage(res.user.notificationPreferences.messageNotifs ?? true);
            setNotifAdActivity(res.user.notificationPreferences.adActivityNotifs ?? true);
          }
        }
      } catch (err) {
        console.error('Could not load settings:', err);
        pushToast({ type: 'error', title: 'Error', message: 'Could not load settings.' });
      } finally {
        setLoadingProfile(false);
      }
    }
    loadSettings();
  }, []);

  /* ── Privacy handlers ── */
  async function savePrivacy(val) {
    setShowPhone(val);
    setSavingPrivacy(true);
    try {
      await apiClient.put('/profile/me', { showPhone: val });
      pushToast({ type: 'success', title: 'Privacy updated', message: `Phone number will ${val ? 'now' : 'no longer'} be shown in ads.` });
    } catch {
      pushToast({ type: 'error', title: 'Error', message: 'Could not update privacy settings.' });
      setShowPhone(!val);
    } finally {
      setSavingPrivacy(false);
    }
  }

  /* ── Password ── */
  const [oldPwd,      setOldPwd]      = useState('');
  const [pwd,         setPwd]         = useState('');
  const [confirmPwd,  setConfirmPwd]  = useState('');
  const [showOld,     setShowOld]     = useState(false);
  const [showNew,     setShowNew]     = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [pwdLoading,  setPwdLoading]  = useState(false);
  const [pwdSuccess,  setPwdSuccess]  = useState(false);

  const pwdValid = oldPwd.length >= 1 && pwd.length >= 8 && pwd === confirmPwd &&
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/.test(pwd);

  async function handleChangePassword(e) {
    e.preventDefault();
    if (!pwdValid) return;
    setPwdLoading(true);
    setPwdSuccess(false);
    try {
      const res = await apiClient.put('/profile/change-password', {
        oldPassword: oldPwd,
        newPassword: pwd,
      });
      if (res.success !== false) {
        setPwdSuccess(true);
        setOldPwd(''); setPwd(''); setConfirmPwd('');
        pushToast({ type: 'success', title: 'Password updated', message: 'Your password has been changed successfully.' });
        setTimeout(() => setPwdSuccess(false), 3000);
      } else {
        throw new Error(res.message || 'Failed');
      }
    } catch (err) {
      pushToast({ type: 'error', title: 'Failed', message: err?.message || 'Could not update password.' });
    } finally {
      setPwdLoading(false);
    }
  }

  /* ── Notification handlers ── */
  async function saveNotifications(key, val) {
    const updates = {
      emailNotifs:      key === 'email'      ? val : notifEmail,
      messageNotifs:    key === 'message'    ? val : notifMessage,
      adActivityNotifs: key === 'adActivity' ? val : notifAdActivity,
    };
    if (key === 'email')      setNotifEmail(val);
    if (key === 'message')    setNotifMessage(val);
    if (key === 'adActivity') setNotifAdActivity(val);
    setSavingNotif(true);
    try {
      await apiClient.put('/profile/me', { notificationPreferences: updates });
      pushToast({ type: 'success', title: 'Preferences saved', message: 'Notification settings updated.' });
    } catch {
      pushToast({ type: 'error', title: 'Error', message: 'Could not save preferences.' });
      if (key === 'email')      setNotifEmail(!val);
      if (key === 'message')    setNotifMessage(!val);
      if (key === 'adActivity') setNotifAdActivity(!val);
    } finally {
      setSavingNotif(false);
    }
  }

  /* ── Google account handlers ── */
  async function handleGoogleDisconnect() {
    setGoogleLoading(true);
    try {
      await apiClient.put('/profile/google-disconnect');
      setHasGoogle(false);
      pushToast({ type: 'success', title: 'Disconnected', message: 'Google account has been disconnected.' });
    } catch (err) {
      pushToast({ type: 'error', title: 'Error', message: err?.message || 'Could not disconnect Google account.' });
    } finally {
      setGoogleLoading(false);
    }
  }

  function handleGoogleConnect() {
    const baseUrl = import.meta.env.VITE_RELIFE_API_BASE_URL || 'http://localhost:3000';
    window.location.href = `${baseUrl}/auth/google`;
  }

  /* ── Logout ── */
  async function handleLogout() {
    try {
      await logout();
      navigate('/');
    } catch {
      pushToast({ type: 'error', title: 'Error', message: 'Could not log out.' });
    }
  }

  /* ── Delete Account ── */
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting,        setDeleting]        = useState(false);

  async function handleDeleteAccount() {
    setDeleting(true);
    try {
      const res = await apiClient.delete('/profile/me');
      if (res.success !== false) {
        pushToast({ type: 'info', title: 'Account deleted', message: 'Your account has been permanently removed.' });
        await logout();
        navigate('/');
      } else {
        throw new Error(res.message || 'Failed');
      }
    } catch (err) {
      pushToast({ type: 'error', title: 'Error', message: err?.message || 'Could not delete account.' });
      setDeleting(false);
      setShowDeleteModal(false);
    }
  }

  /* ── Render ── */
  if (loadingProfile) {
    return (
      <div className="flex items-center justify-center min-h-[400px] mt-20">
        <Loader2 className="h-8 w-8 animate-spin text-[#23b26d]" />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto page-fade flex flex-col md:flex-row gap-8 lg:gap-12 mt-6 lg:mt-10 px-4 sm:px-0 pb-20">

      {/* ── Sidebar ── */}
      <aside className="w-full md:w-56 shrink-0">
        <div className="sticky top-24">
          <p className="text-[11px] font-bold text-[#bbb] uppercase tracking-widest mb-3 px-1">Settings</p>
          <nav className="flex flex-col gap-1 bg-white border border-[#e8e8e8] rounded-md shadow-[0_1px_3px_rgba(0,0,0,0.08)] overflow-hidden p-2">
            {sections.map(({ id, label, Icon }) => (
              <button
                key={id}
                onClick={() => setActiveSection(id)}
                className={cx(
                  'flex items-center gap-3 w-full text-left px-4 py-2.5 rounded-xl text-[14px] font-semibold transition',
                  activeSection === id
                    ? 'bg-[#f0fdf7] text-[#23b26d] font-bold'
                    : 'text-[#6e6e6e] hover:bg-[#fafafa] hover:text-[#002f34]'
                )}
              >
                <Icon className={cx('h-4 w-4 shrink-0', activeSection === id ? 'text-[#23b26d]' : 'text-[#bbb]')} />
                {label}
                {activeSection === id && <ChevronRight className="h-4 w-4 ml-auto text-white/800" />}
              </button>
            ))}
          </nav>

          {/* Quick logout */}
          <button
            onClick={handleLogout}
            className="mt-3 w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-[14px] font-semibold text-rose-600 hover:bg-rose-50 transition border border-rose-100 bg-white"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            Log out
          </button>
        </div>
      </aside>

      {/* ── Main ── */}
      <main className="flex-1 space-y-6">

        {/* ════════ PRIVACY ════════ */}
        {activeSection === 'privacy' && role !== 'ngo' && (
          <Card title="Privacy" subtitle="Control how your information is shared with others.">
            <div className="space-y-5">

              <div className="flex items-center justify-between gap-4 py-3 border-b border-[#f0f0f0]">
                <div>
                  <p className="text-[14px] font-bold text-[#002f34]">Show phone number in ads</p>
                  <p className="text-[12px] text-[#999] mt-0.5">
                    Buyers will see the phone number you provided when posting an ad
                  </p>
                </div>
                <Toggle checked={showPhone} onChange={savePrivacy} disabled={savingPrivacy} />
              </div>

              <div className="rounded-xl bg-[#f0fdf7] border border-[#e8e8e8] p-4 flex items-start gap-3">
                <Shield className="h-5 w-5 text-[#23b26d] shrink-0 mt-0.5" />
                <div>
                  <p className="text-[13px] font-bold text-[#002f34]">Your data is safe</p>
                  <p className="text-[12px] text-[#23b26d] mt-0.5 leading-relaxed">
                    We never share your personal information with third parties without your consent. Your email is never shown publicly.
                  </p>
                </div>
              </div>

            </div>
          </Card>
        )}

        {/* ════════ CHANGE PASSWORD ════════ */}
        {activeSection === 'password' && (
          <Card title="Change Password" subtitle="Use a strong password you don't use anywhere else.">
            <form onSubmit={handleChangePassword} className="space-y-5 max-w-lg">

              {/* Current password */}
              <div>
                <label className="block text-[12px] font-bold text-[#444] mb-1.5">Current password</label>
                <div className="relative">
                  <input
                    type={showOld ? 'text' : 'password'}
                    value={oldPwd}
                    onChange={e => setOldPwd(e.target.value)}
                    placeholder="Enter your current password"
                    className="w-full h-11 px-4 pr-11 rounded-xl border border-[#e8e8e8] focus:outline-none focus:border-[#e8e8e8]0 focus:ring-2 focus:ring-[#23b26d]-400/30 text-[14px] transition"
                  />
                  <button type="button" onClick={() => setShowOld(v => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#bbb] hover:text-[#6e6e6e] transition">
                    {showOld ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {/* New password */}
              <div>
                <label className="block text-[12px] font-bold text-[#444] mb-1.5">New password</label>
                <div className="relative">
                  <input
                    type={showNew ? 'text' : 'password'}
                    value={pwd}
                    onChange={e => setPwd(e.target.value)}
                    placeholder="Min. 8 chars, 1 uppercase, 1 number, 1 special"
                    className="w-full h-11 px-4 pr-11 rounded-xl border border-[#e8e8e8] focus:outline-none focus:border-[#e8e8e8]0 focus:ring-2 focus:ring-[#23b26d]-400/30 text-[14px] transition"
                  />
                  <button type="button" onClick={() => setShowNew(v => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#bbb] hover:text-[#6e6e6e] transition">
                    {showNew ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                <StrengthBar pwd={pwd} />
              </div>

              {/* Confirm password */}
              <div>
                <label className="block text-[12px] font-bold text-[#444] mb-1.5">Confirm new password</label>
                <div className="relative">
                  <input
                    type={showConfirm ? 'text' : 'password'}
                    value={confirmPwd}
                    onChange={e => setConfirmPwd(e.target.value)}
                    placeholder="Re-enter new password"
                    className={cx(
                      'w-full h-11 px-4 pr-11 rounded-xl border focus:outline-none focus:ring-2 text-[14px] transition',
                      confirmPwd && pwd !== confirmPwd
                        ? 'border-rose-400 focus:border-rose-400 focus:ring-rose-300/30'
                        : 'border-[#e8e8e8] focus:border-[#e8e8e8]0 focus:ring-emerald-400/30'
                    )}
                  />
                  <button type="button" onClick={() => setShowConfirm(v => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#bbb] hover:text-[#6e6e6e] transition">
                    {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {confirmPwd && pwd !== confirmPwd && (
                  <p className="text-[11px] text-rose-500 mt-1 font-semibold">Passwords do not match</p>
                )}
              </div>

              <div className="rounded-xl bg-[#fafafa] border border-[#e8e8e8] p-3">
                <p className="text-[12px] text-[#6e6e6e] font-semibold mb-1">Password requirements:</p>
                <ul className="text-[11px] text-[#999] space-y-0.5">
                  {[
                    ['At least 8 characters', pwd.length >= 8],
                    ['One uppercase letter (A-Z)', /[A-Z]/.test(pwd)],
                    ['One lowercase letter (a-z)', /[a-z]/.test(pwd)],
                    ['One number (0-9)', /[0-9]/.test(pwd)],
                    ['One special character (@$!%*?&)', /[@$!%*?&]/.test(pwd)],
                  ].map(([text, met]) => (
                    <li key={text} className={cx('flex items-center gap-1.5', met ? 'text-[#23b26d]' : 'text-[#bbb]')}>
                      <CheckCircle2 className={cx('h-3 w-3', met ? 'text-white/800' : 'text-slate-300')} />
                      {text}
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="submit"
                disabled={!pwdValid || pwdLoading}
                className={cx(
                  'h-11 px-6 rounded-xl font-bold text-[14px] flex items-center gap-2 transition',
                  pwdValid && !pwdLoading
                    ? 'bg-[#23b26d] hover:bg-[#1a9058] text-white shadow-sm hover:-translate-y-0.5'
                    : 'bg-[#e8e8e8] text-[#bbb] cursor-not-allowed'
                )}
              >
                {pwdLoading ? (
                  <><Loader2 className="h-4 w-4 animate-spin" /> Updating…</>
                ) : pwdSuccess ? (
                  <><CheckCircle2 className="h-4 w-4" /> Updated!</>
                ) : (
                  'Update password'
                )}
              </button>
            </form>
          </Card>
        )}

        {/* ════════ NOTIFICATIONS ════════ */}
        {activeSection === 'notifications' && (
          <Card title="Notifications" subtitle="Choose what updates you want to receive.">
            <div className="space-y-5">
              <div className="flex items-center justify-between gap-4 py-3 border-b border-[#f0f0f0]">
                <div>
                  <p className="text-[14px] font-bold text-[#002f34]">Email notifications</p>
                  <p className="text-[12px] text-[#999] mt-0.5">Get updates about your ads and account via email</p>
                </div>
                <Toggle checked={notifEmail} onChange={v => saveNotifications('email', v)} disabled={savingNotif} />
              </div>

              <div className="flex items-center justify-between gap-4 py-3 border-b border-[#f0f0f0]">
                <div>
                  <p className="text-[14px] font-bold text-[#002f34]">Message notifications</p>
                  <p className="text-[12px] text-[#999] mt-0.5">Receive alerts when someone messages you</p>
                </div>
                <Toggle checked={notifMessage} onChange={v => saveNotifications('message', v)} disabled={savingNotif} />
              </div>

              <div className="flex items-center justify-between gap-4 py-3">
                <div>
                  <p className="text-[14px] font-bold text-[#002f34]">Ad activity updates</p>
                  <p className="text-[12px] text-[#999] mt-0.5">Be notified when your ad gets views or offers</p>
                </div>
                <Toggle checked={notifAdActivity} onChange={v => saveNotifications('adActivity', v)} disabled={savingNotif} />
              </div>

              {savingNotif && (
                <div className="flex items-center gap-2 text-[12px] text-[#23b26d] font-semibold">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Saving preferences…
                </div>
              )}
            </div>
          </Card>
        )}

        {/* ════════ LINKED ACCOUNTS ════════ */}
        {activeSection === 'accounts' && (
          <Card title="Linked Accounts" subtitle="Manage external accounts connected to your Relife profile.">
            <div className="space-y-4">

              {/* Google */}
              <div className="flex items-center justify-between gap-4 p-4 rounded-xl border border-[#e8e8e8] bg-[#fafafa]/60">
                <div className="flex items-center gap-3">
                  {/* Google icon */}
                  <div className="h-10 w-10 rounded-full bg-white border border-[#e8e8e8] flex items-center justify-center shadow-sm">
                    <svg className="h-5 w-5" viewBox="0 0 24 24">
                      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                    </svg>
                  </div>
                  <div>
                    <p className="text-[14px] font-bold text-[#002f34]">Google</p>
                    <p className="text-[12px] text-[#999] mt-0.5">
                      {hasGoogle ? 'Connected — sign in with your Google account' : 'Not connected'}
                    </p>
                  </div>
                </div>
                <button
                  onClick={hasGoogle ? handleGoogleDisconnect : handleGoogleConnect}
                  disabled={googleLoading}
                  className={cx(
                    'h-9 px-4 rounded-lg text-[13px] font-bold transition flex items-center gap-1.5 shrink-0',
                    hasGoogle
                      ? 'border border-slate-300 bg-white text-[#444] hover:bg-[#fafafa] hover:border-slate-400'
                      : 'bg-[#23b26d] hover:bg-[#1a9058] text-white shadow-sm',
                    googleLoading && 'opacity-60 cursor-not-allowed'
                  )}
                >
                  {googleLoading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  {hasGoogle ? 'Disconnect' : 'Connect'}
                </button>
              </div>

              {hasGoogle && (
                <div className="rounded-xl bg-amber-50 border border-amber-100 p-3 flex items-start gap-2.5">
                  <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                  <p className="text-[12px] text-amber-800 leading-relaxed">
                    Disconnecting Google requires that you have a password set on your account, so you can still log in.
                  </p>
                </div>
              )}

              <div className="pt-2">
                <p className="text-[12px] text-[#bbb] font-medium flex items-center gap-1.5">
                  <Globe className="h-3.5 w-3.5" />
                  More sign-in methods coming soon
                </p>
              </div>
            </div>
          </Card>
        )}

        {/* ════════ DANGER ZONE ════════ */}
        {activeSection === 'danger' && (
          <div className="space-y-6">
            <Card title="Danger Zone" subtitle="Irreversible actions — proceed with extreme caution.">
              <div className="space-y-4">

                {/* Log out */}
                <div className="rounded-xl border border-[#e8e8e8] bg-[#fafafa]/60 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <p className="text-[14px] font-bold text-[#002f34]">Log out of your account</p>
                    <p className="text-[12px] text-[#999] mt-1">
                      You will be signed out and redirected to the homepage.
                    </p>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="shrink-0 h-10 px-5 rounded-xl border border-slate-300 bg-white text-[#444] font-bold text-[13px] hover:bg-[#f5f5f5] transition flex items-center gap-2"
                  >
                    <LogOut className="h-4 w-4" />
                    Log out
                  </button>
                </div>

                {/* Delete account */}
                <div className="rounded-xl border border-rose-200 bg-rose-50/60 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <p className="text-[14px] font-bold text-rose-900">Delete my account</p>
                    <p className="text-[12px] text-rose-700 mt-1">
                      Permanently removes your account, all ads, messages, and personal data. This cannot be undone.
                    </p>
                  </div>
                  <button
                    onClick={() => setShowDeleteModal(true)}
                    className="shrink-0 h-10 px-5 rounded-xl border border-rose-300 bg-white text-rose-700 font-bold text-[13px] hover:bg-rose-100 transition flex items-center gap-2"
                  >
                    <Trash2 className="h-4 w-4" />
                    Delete account
                  </button>
                </div>

              </div>
            </Card>
          </div>
        )}
      </main>

      {/* ── Delete Confirmation Modal ── */}
      {showDeleteModal && (
        <DeleteModal
          onClose={() => setShowDeleteModal(false)}
          onConfirm={handleDeleteAccount}
          loading={deleting}
        />
      )}
    </div>
  );
}
