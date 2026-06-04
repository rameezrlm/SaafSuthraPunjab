import React, { useEffect, useState, useMemo, useRef } from 'react';
import { 
  Radio, Globe, Users, HeartHandshake, UserCheck, Search, Bell, Sparkles,
  AlertCircle, ArrowRight, ShieldAlert, Check, X, Megaphone, Play
} from 'lucide-react';
import { useAppData } from '../../contexts/AppDataContext.jsx';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import { useToast } from '../../contexts/ToastContext.jsx';
import { useConfirm } from '../../contexts/ConfirmContext.jsx';

function cx(...xs) {
  return xs.filter(Boolean).join(' ');
}

export function AdminBroadcastPage() {
  const { admin } = useAppData();
  const { pushToast } = useToast();
  const { confirm } = useConfirm();

  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState([]);
  const [targetScope, setTargetScope] = useState('all'); // 'all' | 'users' | 'ngos' | 'specific'
  const [selectedUser, setSelectedUser] = useState(null);
  
  // Search query for specific recipient
  const [userSearchQuery, setUserSearchQuery] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);

  // Form states
  const [form, setForm] = useState({
    title: '',
    message: '',
    priority: 'medium', // 'low' | 'medium' | 'high'
  });
  const [dispatching, setDispatching] = useState(false);

  useEffect(() => {
    fetchUsers();
    
    // Close dropdown on click outside
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const data = await admin.users();
      // Exclude admin role
      const filtered = data.filter(u => u.role !== 'admin');
      setUsers(filtered);
    } catch (err) {
      console.error(err);
      pushToast({ type: 'error', title: 'Loading Error', message: 'Could not fetch user directory.' });
    } finally {
      setLoading(false);
    }
  };

  // Search filtered users list
  const filteredUsers = useMemo(() => {
    const q = userSearchQuery.toLowerCase().trim();
    if (!q) return users.slice(0, 15); // Show first 15 by default
    return users.filter(u => 
      u.name.toLowerCase().includes(q) || 
      u.email.toLowerCase().includes(q)
    );
  }, [users, userSearchQuery]);

  const handleSelectUser = (user) => {
    setSelectedUser(user);
    setUserSearchQuery(user.name);
    setShowDropdown(false);
  };

  // Notification sound cue for testing
  const playSoundAlert = () => {
    const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2358/2358-preview.mp3');
    audio.play().catch(() => {});
  };

  const handleDispatchBroadcast = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      pushToast({ type: 'warning', title: 'Input Required', message: 'Please write an alert title.' });
      return;
    }
    if (!form.message.trim()) {
      pushToast({ type: 'warning', title: 'Input Required', message: 'Please write an alert message.' });
      return;
    }
    if (targetScope === 'specific' && !selectedUser) {
      pushToast({ type: 'warning', title: 'Recipient Required', message: 'Please select a specific recipient.' });
      return;
    }

    const scopeNames = {
      all: "All Users and NGOs",
      users: "All Regular Users",
      ngos: "All NGO Partners",
      specific: `Recipient "${selectedUser?.name}"`
    };

    const isConfirmed = await confirm({
      title: 'Confirm System Dispatch',
      message: `Are you sure you want to broadcast this system alert to ${scopeNames[targetScope]}? This will immediately push real-time desktop popups and save notification alerts for all matches.`,
      confirmText: 'Confirm',
      type: 'success'
    });

    if (!isConfirmed) return;

    try {
      setDispatching(true);
      pushToast({ type: 'info', title: 'Dispatching', message: 'Broadcasting system alerts, please wait...' });

      const res = await admin.broadcastMessage({
        target: targetScope,
        specificUserId: targetScope === 'specific' ? selectedUser._id : undefined,
        title: form.title,
        message: form.message,
        priority: form.priority
      });

      if (res.success) {
        pushToast({ 
          type: 'success', 
          title: 'Broadcast Dispatched', 
          message: res.message || 'System alerts dispatched successfully!' 
        });
        
        // Reset form
        setForm({ title: '', message: '', priority: 'medium' });
        setSelectedUser(null);
        setUserSearchQuery('');
      }
    } catch (err) {
      console.error(err);
      pushToast({ type: 'error', title: 'Dispatch Failed', message: err.message || 'System alert failed to send.' });
    } finally {
      setDispatching(false);
    }
  };

  if (loading && users.length === 0) {
    return <Skeleton className="h-[520px] w-full rounded-lg" />;
  }

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <header className="rounded-lg border border-[#e8e8e8] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.08)] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-bold tracking-tight text-xl text-[#002f34] flex items-center gap-2">
            <Radio className="h-5 w-5 text-[#23b26d] animate-pulse" /> Broadcast System Alerts
          </h1>
          <p className="mt-1 text-sm text-[#6e6e6e]">
            Dispatch real-time notifications to users, NGOs, or specific recipients backed by automatic database delivery and WebSocket pushes.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={playSoundAlert}
            className="h-10 px-4 rounded-md border border-[#e8e8e8] bg-white text-xs font-bold text-[#6e6e6e] flex items-center gap-2 hover:bg-slate-50 transition"
            title="Preview standard sound alert"
          >
            <Play className="h-3 w-3 text-emerald-600 fill-emerald-600" /> Play Sound Cue
          </button>
        </div>
      </header>

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Left Side: Broadcast Form */}
        <section className="lg:col-span-7 space-y-6">
          <form onSubmit={handleDispatchBroadcast} className="rounded-lg border border-[#e8e8e8] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.08)] p-6 sm:p-8 space-y-6">
            
            {/* Target Scope Cards */}
            <div>
              <label className="block text-xs font-bold text-[#444] uppercase tracking-wider mb-3">
                1. Select Target Scope
              </label>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { id: 'all', label: 'Everyone', desc: 'All Users & NGOs', icon: Globe },
                  { id: 'users', label: 'Only Users', desc: 'All regular accounts', icon: Users },
                  { id: 'ngos', label: 'Only NGOs', desc: 'All verified NGOs', icon: HeartHandshake },
                  { id: 'specific', label: 'Specific Target', desc: 'Single user/NGO', icon: UserCheck }
                ].map((scope) => {
                  const Icon = scope.icon;
                  const active = targetScope === scope.id;
                  return (
                    <button
                      key={scope.id}
                      type="button"
                      onClick={() => {
                        setTargetScope(scope.id);
                        if (scope.id !== 'specific') {
                          setSelectedUser(null);
                          setUserSearchQuery('');
                        }
                      }}
                      className={cx(
                        "rounded-lg border p-4 text-left transition hover:-translate-y-0.5 shadow-[0_1px_2px_rgba(0,0,0,0.02)] flex flex-col justify-between h-28 relative overflow-hidden",
                        active 
                          ? "border-[#23b26d] bg-[#f0fdf7]/60 text-[#002f34] ring-1 ring-emerald-500/10" 
                          : "border-[#e8e8e8] bg-white text-slate-500 hover:border-slate-300"
                      )}
                    >
                      <div className="flex justify-between items-center w-full">
                        <div className={cx(
                          "h-9 w-9 rounded-lg flex items-center justify-center border",
                          active ? "bg-white border-emerald-200 text-[#23b26d]" : "bg-slate-50 border-slate-100 text-slate-400"
                        )}>
                          <Icon className="h-4.5 w-4.5" />
                        </div>
                        {active && (
                          <div className="h-4 w-4 bg-[#23b26d] rounded-full border border-white flex items-center justify-center text-white">
                            <Check className="h-2 w-2 stroke-[3]" />
                          </div>
                        )}
                      </div>
                      <div>
                        <div className="font-bold text-xs leading-none">{scope.label}</div>
                        <div className="text-[10px] text-slate-400 font-medium mt-1">{scope.desc}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Specific User Search (Conditional) */}
            {targetScope === 'specific' && (
              <div className="animate-fadeIn" ref={dropdownRef}>
                <label className="block text-xs font-bold text-[#444] uppercase tracking-wider mb-2">
                  Search & Choose Recipient
                </label>
                <div className="relative">
                  <div className="relative">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#999]" />
                    <input
                      type="text"
                      value={userSearchQuery}
                      onChange={(e) => {
                        setUserSearchQuery(e.target.value);
                        setShowDropdown(true);
                        if (selectedUser && e.target.value !== selectedUser.name) {
                          setSelectedUser(null);
                        }
                      }}
                      onFocus={() => setShowDropdown(true)}
                      placeholder="Type name or email of user or NGO..."
                      className="w-full h-11 pl-10 pr-4 rounded-md border border-[#e8e8e8] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#23b26d]/20 transition text-[#002f34]"
                    />
                  </div>

                  {showDropdown && (
                    <div className="absolute left-0 right-0 z-50 mt-1.5 w-full bg-white border border-[#f0f0f0] rounded-md shadow-[0_4px_16px_rgba(0,0,0,0.12)] max-h-56 overflow-y-auto py-1 scrollbar-thin">
                      {filteredUsers.length === 0 ? (
                        <div className="px-4 py-3 text-xs font-semibold text-slate-400 text-center">
                          No matching Users or NGOs found.
                        </div>
                      ) : (
                        filteredUsers.map((u) => (
                          <button
                            key={u._id}
                            type="button"
                            onClick={() => handleSelectUser(u)}
                            className="w-full px-4 py-2.5 hover:bg-[#fafafa] flex items-center justify-between text-left border-b border-slate-50 last:border-0"
                          >
                            <div className="flex items-center gap-3">
                              <img 
                                src={u.avatar?.url || 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&q=70'} 
                                alt="" 
                                className="h-8 w-8 rounded-full object-cover border border-slate-100 shrink-0" 
                              />
                              <div className="min-w-0">
                                <div className="text-xs font-bold text-[#002f34] truncate">{u.name}</div>
                                <div className="text-[10px] text-slate-400 truncate">{u.email}</div>
                              </div>
                            </div>
                            <span className={cx(
                              "px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wide border",
                              u.role === 'ngo' 
                                ? "bg-[#f0fdf7] border-emerald-100 text-[#23b26d]" 
                                : "bg-sky-50 border-sky-100 text-sky-600"
                            )}>
                              {u.role}
                            </span>
                          </button>
                        ))
                      )}
                    </div>
                  )}
                </div>
                {selectedUser && (
                  <div className="mt-2.5 p-3 rounded-lg bg-emerald-50/50 border border-emerald-100 flex items-center gap-3 animate-fadeIn">
                    <img src={selectedUser.avatar?.url} alt="" className="h-10 w-10 rounded-full border border-emerald-200" />
                    <div>
                      <div className="text-xs font-black text-[#002f34]">Recipient Selected</div>
                      <div className="text-[11px] text-slate-500 font-semibold">{selectedUser.name} ({selectedUser.email})</div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Alert Priority selection */}
            <div>
              <label className="block text-xs font-bold text-[#444] uppercase tracking-wider mb-2">
                2. Select Alert Priority
              </label>
              <div className="flex gap-2">
                {[
                  { id: 'low', label: 'Low', class: 'border-slate-200 text-slate-500 hover:border-slate-300', activeClass: 'border-slate-500 bg-slate-50 text-slate-700 font-bold' },
                  { id: 'medium', label: 'Medium', class: 'border-amber-200 text-amber-600 hover:border-amber-300', activeClass: 'border-amber-500 bg-amber-50/40 text-amber-700 font-bold' },
                  { id: 'high', label: 'High Priority', class: 'border-rose-200 text-rose-600 hover:border-rose-300', activeClass: 'border-rose-500 bg-rose-50/40 text-rose-700 font-bold' }
                ].map((item) => {
                  const active = form.priority === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setForm({ ...form, priority: item.id })}
                      className={cx(
                        "flex-1 h-10 rounded-md border text-xs font-bold transition duration-200 cursor-pointer flex items-center justify-center",
                        active ? item.activeClass : item.class
                      )}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Title & Message */}
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#444] uppercase tracking-wider mb-1.5">
                  3. Alert Header Title *
                </label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Critical Server Maintenance Window"
                  className="w-full h-11 px-4 rounded-md border border-[#e8e8e8] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#23b26d]/20 transition text-[#002f34]"
                  required
                  maxLength={120}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#444] uppercase tracking-wider mb-1.5">
                  4. Alert Description Message *
                </label>
                <textarea
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Provide complete details about the system alert or notification update..."
                  rows={5}
                  className="w-full px-4 py-3 rounded-md border border-[#e8e8e8] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#23b26d]/20 transition text-[#002f34] placeholder:text-slate-400"
                  required
                  maxLength={500}
                />
                <div className="mt-1 text-[11px] text-[#999] text-right font-medium">
                  {form.message.length} / 500 characters max
                </div>
              </div>
            </div>

            {/* Submit Action */}
            <button
              type="submit"
              disabled={dispatching}
              className="w-full h-11 rounded-md bg-[#23b26d] hover:bg-[#1a9058] disabled:opacity-50 text-white font-bold transition flex items-center justify-center gap-2 shadow-[0_1px_3px_rgba(0,0,0,0.08)] hover:-translate-y-0.5 cursor-pointer"
            >
              {dispatching ? (
                <>
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Broadcasting alerts...
                </>
              ) : (
                <>
                  <Megaphone className="h-4.5 w-4.5" /> Launch System Alert
                </>
              )}
            </button>
          </form>
        </section>

        {/* Right Side: Live Premium Mockup Preview */}
        <section className="lg:col-span-5 space-y-6">
          <div className="sticky top-[72px] space-y-6 animate-fadeIn">
            {/* Title */}
            <div className="px-1">
              <h2 className="text-xs font-bold text-[#444] uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 text-emerald-600 animate-pulse" /> Live Mockup Preview
              </h2>
              <p className="text-[11px] text-[#6e6e6e] mt-1">
                Visualizing exactly how the system alert will render dynamically to active target users in real time.
              </p>
            </div>

            {/* Realtime Toast PopUp Mockup */}
            <div className="rounded-lg border border-[#e8e8e8] bg-slate-50 p-4 shadow-[0_1px_4px_rgba(0,0,0,0.03)] space-y-2">
              <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">
                1. Desktop Toast Notification Popup
              </span>
              <div className="bg-white rounded-lg border border-slate-100 shadow-[0_4px_24px_rgba(0,0,0,0.08)] p-3.5 flex gap-3 animate-pulse border-l-4 border-l-[#23b26d]">
                <div className="h-9 w-9 rounded-full bg-emerald-50 flex items-center justify-center text-[#23b26d] shrink-0 border border-emerald-100">
                  <Bell className="h-4.5 w-4.5 stroke-[2.2]" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-[#002f34] truncate">
                      {form.title.trim() || 'System Alert Header'}
                    </span>
                    <span className="text-[9px] font-black text-[#23b26d] uppercase tracking-widest ml-2 shrink-0">
                      Just Now
                    </span>
                  </div>
                  <p className="text-[11px] text-[#6e6e6e] mt-0.5 line-clamp-2">
                    {form.message.trim() || 'Alert description is blank. Please write details in the editor to populate.'}
                  </p>
                </div>
              </div>
            </div>

            {/* List Detail View Mockup */}
            <div className="rounded-lg border border-[#e8e8e8] bg-slate-50 p-4 shadow-[0_1px_4px_rgba(0,0,0,0.03)] space-y-2">
              <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">
                2. Notification List item view
              </span>
              <div className="bg-white rounded-lg border border-slate-200/80 shadow-sm p-4 relative overflow-hidden group">
                {/* Priority ribbon */}
                <div className={cx(
                  "absolute top-0 left-0 bottom-0 w-1",
                  form.priority === 'high' ? "bg-rose-500" : (form.priority === 'medium' ? "bg-amber-400" : "bg-slate-300")
                )} />

                <div className="flex gap-3.5 items-start pl-2">
                  <div className={cx(
                    "h-10 w-10 rounded-lg flex items-center justify-center shrink-0 border",
                    form.priority === 'high' 
                      ? "bg-rose-50 border-rose-100 text-rose-500 animate-bounce" 
                      : (form.priority === 'medium' ? "bg-amber-50 border-amber-100 text-amber-600" : "bg-slate-50 border-slate-100 text-slate-400")
                  )}>
                    <ShieldAlert className="h-5 w-5 stroke-[2]" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-black text-slate-900 leading-none">
                        {form.title.trim() || 'System Alert Header'}
                      </span>
                      <span className={cx(
                        "px-1.5 py-0.5 rounded text-[8px] font-black uppercase tracking-wider border",
                        form.priority === 'high' 
                          ? "bg-rose-50 border-rose-100 text-rose-600" 
                          : (form.priority === 'medium' ? "bg-amber-50 border-amber-100 text-amber-600" : "bg-slate-50 border-slate-100 text-slate-400")
                      )}>
                        {form.priority}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#444] mt-2 whitespace-pre-wrap leading-relaxed">
                      {form.message.trim() || 'Alert description is blank. Please write details in the editor to populate.'}
                    </p>
                    <div className="mt-3 flex items-center justify-between text-[9px] text-[#999] font-bold uppercase tracking-wider">
                      <span>Ref: system-broadcast</span>
                      <span>1 min ago</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
