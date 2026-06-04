import React, { useEffect, useState, useRef } from 'react';
import { Lightbulb, Info, Loader2 } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { useToast } from '../../contexts/ToastContext.jsx';
import { apiClient } from '../../utils/apiClient.js';
import { validatePhone, validateEmail } from '../../utils/validators.js';

export function EditProfilePage() {
  const { user, updateUser, logout } = useAuth();
  const { pushToast } = useToast();
  const fileInputRef = useRef(null);

  const [name, setName] = useState(user?.name || '');
  const [bDay, setBDay] = useState('DD');
  const [bMonth, setBMonth] = useState('MM');
  const [bYear, setBYear] = useState('YYYY');
  const [gender, setGender] = useState('Select your gender');
  const [about, setAbout] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState(user?.email || '');
  const [avatar, setAvatar] = useState(typeof user?.avatar === 'string' ? user?.avatar : (user?.avatar?.url || ''));
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [errors, setErrors] = useState({});
  const [isDeleting, setIsDeleting] = useState(false);
  const [hasGoogle, setHasGoogle] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  useEffect(() => {
    async function loadProfile() {
      try {
        setInitialLoading(true);
        const data = await apiClient.get('/profile/me');
        if (data.user) {
          setName(data.user.name || '');
          setEmail(data.user.email || '');
          setPhone(data.user.phone || '');
          setGender(data.user.gender || 'Select your gender');
          setAbout(data.user.about || '');
          setHasGoogle(!!data.user.googleId);
          if (typeof data.user.avatar === 'string') {
            setAvatar(data.user.avatar);
          } else if (data.user.avatar?.url) {
            setAvatar(data.user.avatar.url);
          } else {
            setAvatar('');
          }
          
          if (data.user.dob) {
            const date = new Date(data.user.dob);
            setBDay(String(date.getDate()).padStart(2, '0'));
            setBMonth(String(date.getMonth() + 1).padStart(2, '0'));
            setBYear(String(date.getFullYear()));
          }
        }
      } catch (err) {
        console.error('Failed to load profile', err);
        pushToast({ type: 'error', title: 'Error', message: 'Failed to load profile data' });
      } finally {
        setInitialLoading(false);
      }
    }
    loadProfile();
  }, []);

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      pushToast({ type: 'error', title: 'File too large', message: 'Image must be under 5MB.' });
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      setAvatar(event.target.result);
    };
    reader.readAsDataURL(file);
  };

  const validateForm = () => {
    const newErrors = {};

    if (!name.trim()) {
      newErrors.name = 'Name is required';
    }

    const emailError = validateEmail(email);
    if (emailError) {
      newErrors.email = emailError;
    }

    if (phone) {
      const phoneError = validatePhone(phone);
      if (phoneError) newErrors.phone = phoneError;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) {
      pushToast({ type: 'error', title: 'Validation Error', message: 'Please fix the errors before saving' });
      return;
    }

    setLoading(true);
    try {
      const payload = {
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        about: about.trim(),
        gender: gender === 'Select your gender' ? undefined : gender,
      };

      if (avatar && typeof avatar === 'string' && (avatar.startsWith('http') || avatar.startsWith('data:'))) {
        payload.avatar = { url: avatar };
      }

      if (bDay !== 'DD' && bMonth !== 'MM' && bYear !== 'YYYY') {
        payload.dob = new Date(`${bYear}-${bMonth}-${bDay}`);
      }

      const res = await apiClient.put('/profile/me', payload);
      
      // Update local context so navbar updates immediately
      updateUser({
        name: res.user.name,
        avatar: typeof res.user.avatar === 'string' ? res.user.avatar : (res.user.avatar?.url || '')
      });
      pushToast({ type: 'success', title: 'Saved', message: 'Your profile has been successfully updated.' });
    } catch (err) {
      pushToast({ type: 'error', title: 'Save Failed', message: err?.message || 'Could not update profile.' });
    } finally {
      setLoading(false);
    }
  };

  const handleDiscard = () => {
    // Reload the profile data
    async function loadProfile() {
      try {
        setInitialLoading(true);
        const data = await apiClient.get('/profile/me');
        if (data.user) {
          setName(data.user.name || '');
          setEmail(data.user.email || '');
          setPhone(data.user.phone || '');
          setGender(data.user.gender || 'Select your gender');
          setAbout(data.user.about || '');
          if (typeof data.user.avatar === 'string') {
            setAvatar(data.user.avatar);
          } else if (data.user.avatar?.url) {
            setAvatar(data.user.avatar.url);
          } else {
            setAvatar('');
          }
          
          if (data.user.dob) {
            const date = new Date(data.user.dob);
            setBDay(String(date.getDate()).padStart(2, '0'));
            setBMonth(String(date.getMonth() + 1).padStart(2, '0'));
            setBYear(String(date.getFullYear()));
          } else {
            setBDay('DD');
            setBMonth('MM');
            setBYear('YYYY');
          }
          setErrors({});
        }
      } catch (err) {
        console.error('Failed to load profile', err);
      } finally {
        setInitialLoading(false);
      }
    }
    loadProfile();
    pushToast({ type: 'info', title: 'Discarded', message: 'Changes have been discarded' });
  };

  const handleGoogleToggle = async () => {
    if (hasGoogle) {
      // Disconnect
      setIsGoogleLoading(true);
      try {
        await apiClient.put('/profile/google-disconnect');
        setHasGoogle(false);
        pushToast({ type: 'success', title: 'Disconnected', message: 'Google account disconnected successfully' });
      } catch (err) {
        pushToast({ type: 'error', title: 'Error', message: err?.message || 'Could not disconnect Google account' });
      } finally {
        setIsGoogleLoading(false);
      }
    } else {
      // Connect
      const baseUrl = import.meta.env.VITE_RELIFE_API_BASE_URL || 'http://localhost:3000';
      window.location.href = `${baseUrl}/auth/google`;
    }
  };

  // Generate day options
  const dayOptions = Array.from({ length: 31 }, (_, i) => (
    <option key={i + 1} value={String(i + 1).padStart(2, '0')}>{String(i + 1).padStart(2, '0')}</option>
  ));

  // Generate month options
  const monthOptions = [
    { value: '01', label: 'January' },
    { value: '02', label: 'February' },
    { value: '03', label: 'March' },
    { value: '04', label: 'April' },
    { value: '05', label: 'May' },
    { value: '06', label: 'June' },
    { value: '07', label: 'July' },
    { value: '08', label: 'August' },
    { value: '09', label: 'September' },
    { value: '10', label: 'October' },
    { value: '11', label: 'November' },
    { value: '12', label: 'December' },
  ];

  // Generate year options (last 100 years)
  const currentYear = new Date().getFullYear();
  const yearOptions = Array.from({ length: 100 }, (_, i) => (
    <option key={currentYear - i} value={String(currentYear - i)}>{currentYear - i}</option>
  ));

  if (initialLoading) {
    return (
      <div className="max-w-[900px] mx-auto px-4 py-10">
        <div className="flex items-center justify-center min-h-[400px]">
          <Loader2 className="h-8 w-8 animate-spin text-[#23b26d]" />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[900px] mx-auto px-4 py-10 page-fade">
      <div className="bg-white border border-[#e8e8e8] shadow-[0_2px_8px_rgba(0,0,0,0.04)] rounded-xl overflow-hidden">
        {/* Header */}
        <div className="px-8 py-5 border-b border-[#e8e8e8]">
          <h1 className="text-[17px] font-bold text-[#002f34]">Edit profile</h1>
        </div>

        <div className="p-8 pb-10 flex flex-col lg:flex-row gap-10">
          {/* Main Form Area */}
          <div className="flex-1 space-y-10">
            
            {/* Profile Photo */}
            <section>
              <h2 className="text-[15px] font-bold text-[#002f34] mb-4">Profile Photo</h2>
              <div className="flex items-center gap-6">
                <img 
                  src={avatar || "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&facepad=2&w=256&h=256&q=80"} 
                  alt="Profile" 
                  className="h-[88px] w-[88px] rounded-full object-cover shadow-sm bg-[#f5f5f5] border-2 border-[#e8e8e8]"
                />
                <div className="flex flex-col gap-2">
                  <input 
                    type="file" 
                    accept="image/png, image/jpeg, image/jpg" 
                    className="hidden" 
                    ref={fileInputRef} 
                    onChange={handleImageUpload} 
                  />
                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="border border-emerald-600 bg-[#23b26d] hover:bg-[#1a9058] text-white font-bold h-[44px] px-6 rounded text-[14px] transition self-start shadow-sm"
                  >
                    Upload Photo
                  </button>
                  <div className="text-[11px] text-[#999] flex items-center gap-1.5 mt-1 font-medium">
                    <Info className="h-[13px] w-[13px]" /> JPG, JPEG, PNG Max: 5MB
                  </div>
                </div>
              </div>
            </section>

            {/* Basic Info */}
            <section className="space-y-6">
              <div>
                <label className="block text-[12px] font-bold text-[#002f34] mb-2 text-left">Name</label>
                <input 
                  type="text" 
                  value={name} 
                  onChange={(e) => setName(e.target.value)}
                  className={`w-full h-12 px-4 rounded border focus:outline-none focus:ring-1 text-[14px] font-medium ${
                    errors.name 
                      ? 'border-red-500 focus:border-red-500 focus:ring-red-500' 
                      : 'border-slate-300 focus:border-[#002f34] focus:ring-[#002f34]'
                  }`}
                />
                {errors.name && <p className="text-[11px] text-red-500 mt-1 font-medium">{errors.name}</p>}
              </div>

              <div>
                <label className="block text-[12px] font-bold text-[#002f34] mb-2">Date of birth</label>
                <div className="flex gap-4">
                  <select value={bDay} onChange={e=>setBDay(e.target.value)} className="flex-1 h-12 px-4 rounded border border-slate-300 focus:outline-none bg-white text-[14px]">
                    <option value="DD">DD</option>
                    {dayOptions}
                  </select>
                  <select value={bMonth} onChange={e=>setBMonth(e.target.value)} className="flex-1 h-12 px-4 rounded border border-slate-300 focus:outline-none bg-white text-[14px]">
                    <option value="MM">MM</option>
                    {monthOptions.map(m => (
                      <option key={m.value} value={m.value}>{m.label}</option>
                    ))}
                  </select>
                  <select value={bYear} onChange={e=>setBYear(e.target.value)} className="flex-1 h-12 px-4 rounded border border-slate-300 focus:outline-none bg-white text-[14px]">
                    <option value="YYYY">YYYY</option>
                    {yearOptions}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-bold text-[#002f34] mb-2">Gender</label>
                <select value={gender} onChange={e=>setGender(e.target.value)} className="w-full h-12 px-4 rounded border border-slate-300 focus:outline-none bg-white text-[14px]">
                  <option>Select your gender</option>
                  <option>Male</option>
                  <option>Female</option>
                  <option>Other</option>
                </select>
              </div>

              <div>
                <textarea 
                  placeholder="About me (optional)"
                  value={about}
                  onChange={e=>setAbout(e.target.value)}
                  className="w-full min-h-[140px] p-4 rounded border border-slate-300 focus:outline-none focus:border-[#002f34] focus:ring-1 focus:ring-[#002f34] text-[14px] resize-none pb-8"
                />
                <div className="text-[11px] text-[#bbb] mt-1 font-medium">{about.length}/200</div>
              </div>
            </section>

            <div className="h-px bg-[#e8e8e8] w-full my-8" />

            {/* Contact Information */}
            <section>
              <h2 className="text-[15px] font-bold text-[#002f34] mb-6">Contact information</h2>
              <div className="grid lg:grid-cols-2 gap-x-6 gap-y-2 items-center mb-8">
                <div>
                <div className={`relative rounded h-12 flex items-center overflow-hidden ${
                  errors.phone ? 'border border-red-500' : 'border border-slate-300'
                }`}
                >
                    <div className="px-4 text-[14px] text-[#6e6e6e] bg-[#fafafa] h-full flex items-center border-r border-slate-300 pointer-events-none font-medium">+92</div>
                    <input type="text" value={phone} onChange={e=>setPhone(e.target.value)} placeholder="Phone number" className="flex-1 h-full px-3 outline-none text-[14px]" />
                  </div>
                  {errors.phone && <p className="text-[11px] text-red-500 mt-1 font-medium">{errors.phone}</p>}
                </div>
                <div className="text-[11px] text-[#bbb] leading-snug">
                  This is the number for buyers contacts, reminders, and other notifications.
                </div>
              </div>

              <div className="grid lg:grid-cols-2 gap-x-6 gap-y-2 items-center">
                <div>
                  <input 
                    type="email" 
                    value={email} 
                    onChange={e=>setEmail(e.target.value)} 
                    className={`w-full h-12 px-4 rounded focus:outline-none text-[14px] bg-white text-[#6e6e6e] ${
                      errors.email 
                        ? 'border border-red-500 focus:border-red-500' 
                        : 'border border-slate-300'
                    }`}
                  />
                  {errors.email && <p className="text-[11px] text-red-500 mt-1 font-medium">{errors.email}</p>}
                </div>
                <div className="text-[11px] text-[#bbb] leading-snug">
                  We won't reveal your email to anyone else nor use it to send you spam
                </div>
              </div>
            </section>

            <div className="h-px bg-[#e8e8e8] w-full my-8" />

            {/* Optional info */}
            <section>
              <h2 className="text-[15px] font-bold text-[#002f34] mb-6">Optional information</h2>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-2">
                <div>
                  <div className="text-[13px] font-medium text-[#002f34] mb-0.5">Google</div>
                  <div className="text-[11px] text-[#999]">Connect your Relife account to your Google account for simplicity and ease</div>
                </div>
                <button 
                  onClick={handleGoogleToggle}
                  disabled={isGoogleLoading}
                  className="h-[42px] px-8 min-w-[130px] rounded border-2 border-emerald-600 font-bold text-[#23b26d] hover:bg-[#f0fdf7] transition text-[13px] flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isGoogleLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                  {hasGoogle ? 'Disconnect' : 'Connect'}
                </button>
              </div>
            </section>

            <div className="h-px bg-[#e8e8e8] w-full mt-10 mb-6" />

            {/* Actions */}
            <div className="flex items-center justify-between">
              <button 
                onClick={handleDiscard}
                disabled={loading}
                className="font-bold text-[#23b26d] hover:text-[#23b26d] hover:underline text-[14px] transition px-2 py-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Discard
              </button>
              <button 
                onClick={handleSave}
                disabled={loading}
                className="border border-emerald-600 bg-[#23b26d] hover:bg-[#1a9058] text-white font-bold h-[44px] px-7 rounded text-[14px] transition shadow-sm disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  'Save changes'
                )}
              </button>
            </div>
          </div>

          {/* Right Info Box */}
          <div className="lg:w-[280px] shrink-0">
             <div className="border border-[#e8e8e8] rounded p-4 sticky top-24 bg-white">
               <div className="flex items-start gap-2 mb-2">
                 <Lightbulb className="h-[22px] w-[22px] text-[#23b26d] shrink-0 select-none -translate-x-[2px]" strokeWidth={1.5} />
                 <div className="text-[13px] font-bold text-[#002f34] pt-[2px]">Why is it important?</div>
               </div>
               <p className="text-[12px] text-[#999] leading-relaxed font-medium">Relife is built on trust. Help other people get to know you. Tell them about the things you like. Share your favorite brands, books, movies, shows, music, food. And you will see the results.</p>
             </div>
          </div>

        </div>
      </div>
      

      
    </div>
  );
}
