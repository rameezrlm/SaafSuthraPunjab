import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, CheckCircle2, FileText, MapPin, Phone, UserRound } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { useToast } from '../../contexts/ToastContext.jsx';
import { apiClient } from '../../utils/apiClient.js';
import { validatePhone } from '../../utils/validators.js';

function cx(...xs) {
  return xs.filter(Boolean).join(' ');
}

const steps = [
  { id: 'org', label: 'Organization', icon: Building2 },
  { id: 'contact', label: 'Contact', icon: Phone },
  { id: 'verification', label: 'Verification', icon: FileText },
];

export function NgoProfileSetupPage() {
  const { user, updateUser } = useAuth();
  const { pushToast } = useToast();
  const navigate = useNavigate();

  const [step, setStep] = useState(0);
  const [touched, setTouched] = useState({});
  const [form, setForm] = useState({
    orgName: user?.orgName || 'GreenHope NGO',
    registrationNo: user?.registrationNo || '',
    orgType: user?.orgType || 'Charity',
    website: user?.website || '',
    contactName: user?.contactName || user?.name || '',
    phone: user?.phone || '',
    address: user?.address || '',
    city: user?.city || '',
    mission: user?.mission || '',
  });

  const validations = useMemo(() => {
    const orgOk = form.orgName.trim().length >= 2 && form.orgType.trim().length >= 2;
    const contactOk = form.contactName.trim().length >= 2 && validatePhone(form.phone) === null && form.city.trim().length >= 2;
    const verifyOk = form.registrationNo.trim().length >= 4 && form.mission.trim().length >= 10;
    return { orgOk, contactOk, verifyOk };
  }, [form]);

  const canNext = step === 0 ? validations.orgOk : step === 1 ? validations.contactOk : validations.verifyOk;

  function next() {
    setTouched((t) => ({ ...t, [`step_${step}`]: true }));
    if (!canNext) return;
    setStep((s) => Math.min(s + 1, steps.length - 1));
  }

  function back() {
    setStep((s) => Math.max(s - 1, 0));
  }

  async function finish() {
    setTouched((t) => ({ ...t, step_2: true }));
    if (!validations.verifyOk) return;

    try {
      await apiClient.post('/profile/ngo', form);
      updateUser({ ngoProfileComplete: true, role: 'ngo', ngoStatus: 'pending' });
      pushToast({ type: 'success', title: 'Profile submitted', message: 'Your profile is pending admin approval.' });
      navigate('/donations');
    } catch (err) {
      pushToast({ type: 'error', title: 'Setup Failed', message: err.message || 'Could not save NGO profile.' });
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <section className="rounded-lg border border-[#d0ede0]/70 bg-[#f0fdf7] shadow-[0_1px_3px_rgba(0,0,0,0.08)] p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">NGO profile setup</h1>
            <p className="mt-2 text-sm text-[#444]">
              Required after first login (UI-level gating). Fields are shaped to match a typical backend schema.
            </p>
          </div>
          <div className="rounded-lg border border-[#d0ede0]/70 bg-white p-4">
            <div className="text-xs text-[#6e6e6e]">Signed in as</div>
            <div className="font-semibold truncate">{user?.email}</div>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-3 gap-3">
          {steps.map((s, idx) => {
            const Icon = s.icon;
            const active = idx === step;
            const done = idx < step;
            return (
              <div
                key={s.id}
                className={cx(
                  'rounded-lg border p-4 flex items-center gap-3 transition',
                  active
                    ? 'border-[#23b26d] bg-white'
                    : 'border-[#d0ede0]/70 bg-white',
                )}
              >
                <div className={cx('h-10 w-10 rounded-md inline-flex items-center justify-center', done || active ? 'bg-[#f0fdf7] text-[#23b26d]' : 'bg-white')}>
                  {done ? <CheckCircle2 className="h-5 w-5" /> : <Icon className="h-5 w-5" />}
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-semibold truncate">{s.label}</div>
                  <div className="text-xs text-[#6e6e6e]">Step {idx + 1} of 3</div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="rounded-lg border border-[#e8e8e8] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.08)] p-6 sm:p-8">
        {step === 0 ? (
          <div className="space-y-4">
            <div className="font-bold tracking-tight text-lg">Organization details</div>
            <div className="grid sm:grid-cols-2 gap-4">
              <label className="block sm:col-span-2">
                <div className="text-xs font-semibold text-[#6e6e6e]">Organization name</div>
                <div className="relative mt-1">
                  <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#999]" />
                  <input
                    value={form.orgName}
                    onChange={(e) => setForm((f) => ({ ...f, orgName: e.target.value }))}
                    className="w-full h-11 rounded-md pl-9 pr-3 border border-[#e8e8e8] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#23b26d]/20"
                    placeholder="e.g. GreenHope Foundation"
                  />
                </div>
              </label>
              <label className="block">
                <div className="text-xs font-semibold text-[#6e6e6e]">Organization type</div>
                <select
                  value={form.orgType}
                  onChange={(e) => setForm((f) => ({ ...f, orgType: e.target.value }))}
                  className="mt-1 w-full h-11 rounded-md border border-[#e8e8e8] bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#23b26d]/20"
                >
                  <option>Charity</option>
                  <option>Non-profit</option>
                  <option>Community</option>
                  <option>Education</option>
                </select>
              </label>
              <label className="block">
                <div className="text-xs font-semibold text-[#6e6e6e]">Website (optional)</div>
                <input
                  value={form.website}
                  onChange={(e) => setForm((f) => ({ ...f, website: e.target.value }))}
                  className="mt-1 w-full h-11 rounded-md border border-[#e8e8e8] bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#23b26d]/20"
                  placeholder="https://"
                />
              </label>
            </div>
            {touched.step_0 && !validations.orgOk ? (
              <div className="rounded-md border border-rose-200 bg-rose-50 text-rose-900 p-3 text-sm">Please complete organization name and type.</div>
            ) : null}
          </div>
        ) : null}

        {step === 1 ? (
          <div className="space-y-4">
            <div className="font-bold tracking-tight text-lg">Contact & address</div>
            <div className="grid sm:grid-cols-2 gap-4">
              <label className="block">
                <div className="text-xs font-semibold text-[#6e6e6e]">Contact person</div>
                <div className="relative mt-1">
                  <UserRound className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#999]" />
                  <input
                    value={form.contactName}
                    onChange={(e) => setForm((f) => ({ ...f, contactName: e.target.value }))}
                    className="w-full h-11 rounded-md pl-9 pr-3 border border-[#e8e8e8] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#23b26d]/20"
                    placeholder="Full name"
                  />
                </div>
              </label>
              <label className="block">
                <div className="text-xs font-semibold text-[#6e6e6e]">Phone</div>
                <div className="relative mt-1">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#999]" />
                  <input
                    value={form.phone}
                    onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                    className="w-full h-11 rounded-md pl-9 pr-3 border border-[#e8e8e8] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#23b26d]/20"
                    placeholder="03001234567"
                    inputMode="tel"
                  />
                </div>
                {touched.step_1 && validatePhone(form.phone) ? (
                  <div className="mt-1 text-xs text-rose-700">{validatePhone(form.phone)}</div>
                ) : null}
              </label>
              <label className="block sm:col-span-2">
                <div className="text-xs font-semibold text-[#6e6e6e]">Address</div>
                <div className="relative mt-1">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#999]" />
                  <input
                    value={form.address}
                    onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
                    className="w-full h-11 rounded-md pl-9 pr-3 border border-[#e8e8e8] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#23b26d]/20"
                    placeholder="Street / area"
                  />
                </div>
              </label>
              <label className="block">
                <div className="text-xs font-semibold text-[#6e6e6e]">City</div>
                <input
                  value={form.city}
                  onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))}
                  className="mt-1 w-full h-11 rounded-md border border-[#e8e8e8] bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#23b26d]/20"
                  placeholder="e.g. Lahore"
                />
              </label>
            </div>
            {touched.step_1 && !validations.contactOk ? (
              <div className="rounded-md border border-rose-200 bg-rose-50 text-rose-900 p-3 text-sm">Please complete contact name, phone, and city.</div>
            ) : null}
          </div>
        ) : null}

        {step === 2 ? (
          <div className="space-y-4">
            <div className="font-bold tracking-tight text-lg">Verification</div>
            <div className="grid sm:grid-cols-2 gap-4">
              <label className="block">
                <div className="text-xs font-semibold text-[#6e6e6e]">Registration number</div>
                <input
                  value={form.registrationNo}
                  onChange={(e) => setForm((f) => ({ ...f, registrationNo: e.target.value }))}
                  className="mt-1 w-full h-11 rounded-md border border-[#e8e8e8] bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#23b26d]/20"
                  placeholder="e.g. NGO-12345"
                />
              </label>
              <label className="block sm:col-span-2">
                <div className="text-xs font-semibold text-[#6e6e6e]">Mission statement</div>
                <textarea
                  value={form.mission}
                  onChange={(e) => setForm((f) => ({ ...f, mission: e.target.value }))}
                  rows={4}
                  className="mt-1 w-full rounded-md border border-[#e8e8e8] bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#23b26d]/20"
                  placeholder="What impact does your NGO create?"
                />
              </label>
            </div>
            {touched.step_2 && !validations.verifyOk ? (
              <div className="rounded-md border border-rose-200 bg-rose-50 text-rose-900 p-3 text-sm">Enter registration number and a mission statement (10+ chars).</div>
            ) : null}
          </div>
        ) : null}

        <div className="mt-8 flex flex-col sm:flex-row gap-3 sm:justify-between">
          <button
            type="button"
            onClick={back}
            disabled={step === 0}
            className={cx(
              'h-11 px-4 rounded-md font-semibold border transition',
              step === 0
                ? 'border-[#e8e8e8] bg-[#f5f5f5]/60 text-[#999] cursor-not-allowed'
                : 'border-[#e8e8e8] bg-white hover:-translate-y-0.5',
            )}
          >
            Back
          </button>
          {step < 2 ? (
            <button
              type="button"
              onClick={next}
              className="h-11 px-6 rounded-md border border-emerald-600 bg-[#23b26d] hover:bg-[#1a9058] text-white font-semibold shadow-[0_1px_3px_rgba(0,0,0,0.08)] hover:shadow-[0_4px_12px_rgba(0,0,0,0.10)] hover:-translate-y-0.5 transition"
            >
              Next
            </button>
          ) : (
            <button
              type="button"
              onClick={finish}
              className="h-11 px-6 rounded-md border border-emerald-600 bg-[#23b26d] hover:bg-[#1a9058] text-white font-semibold shadow-[0_1px_3px_rgba(0,0,0,0.08)] hover:shadow-[0_4px_12px_rgba(0,0,0,0.10)] hover:-translate-y-0.5 transition"
            >
              Finish setup
            </button>
          )}
        </div>
      </section>
    </div>
  );
}

