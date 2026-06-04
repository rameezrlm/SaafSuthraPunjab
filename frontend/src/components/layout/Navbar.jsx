import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  MessageSquareText, Bell, ChevronDown, LogOut, User,
  Plus, Search, ShoppingBag, HeartHandshake, MapPin,
  Menu, X, Leaf, LayoutList, Heart, CreditCard,
  HelpCircle, Settings as SettingsIcon, Pencil
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { useAppData } from '../../contexts/AppDataContext.jsx';
import { useClickOutside } from '../../hooks/useClickOutside.js';
import { useToast } from '../../contexts/ToastContext.jsx';

function cx(...xs) { return xs.filter(Boolean).join(' '); }

export function Navbar() {
  const { user, isAuthenticated, role, logout } = useAuth();
  const { notifications, catalog } = useAppData();
  const { pushToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const hideSearchRoutes = ['/login', '/user-login', '/register', '/admin/login', '/admin/signup', '/otp', '/forgot-password', '/reset-password', '/messages'];
  const hideSearch = hideSearchRoutes.includes(location.pathname);

  const [q, setQ] = useState('');
  const [loc, setLoc] = useState('Pakistan');
  const [openProfile, setOpenProfile] = useState(false);
  const [openNotif, setOpenNotif] = useState(false);
  const [openLoc, setOpenLoc] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const profileRef = useRef(null);
  const notifRef   = useRef(null);
  const locRef     = useRef(null);
  const searchRef  = useRef(null);

  useClickOutside(profileRef, () => setOpenProfile(false));
  useClickOutside(notifRef,   () => setOpenNotif(false));
  useClickOutside(locRef,     () => setOpenLoc(false));

  const [keywordSuggestions,  setKeywordSuggestions]  = useState([]);
  const [categorySuggestions, setCategorySuggestions] = useState([]);
  const [showSuggestions,     setShowSuggestions]     = useState(false);
  const [searchingSuggestions,setSearchingSuggestions]= useState(false);

  useClickOutside(searchRef, () => setShowSuggestions(false));

  useEffect(() => {
    const trimmed = q.trim();
    if (trimmed.length < 2) { setKeywordSuggestions([]); setCategorySuggestions([]); return; }

    const t = setTimeout(async () => {
      try {
        setSearchingSuggestions(true);
        const results = await catalog.search(trimmed, { location: loc !== 'Pakistan' ? loc : undefined });
        const allCats = catalog.getCategories ? catalog.getCategories() : [];
        const resultCategoryIds = [...new Set(results.map(p => p.categoryId).filter(Boolean))];
        const matchedCats = allCats.filter(c => c.label.toLowerCase().includes(trimmed.toLowerCase()));
        const combinedCats = [...matchedCats];
        resultCategoryIds.forEach(id => {
          if (!combinedCats.find(c => c.id === id)) {
            const cat = allCats.find(c => c.id === id);
            if (cat) combinedCats.push(cat);
          }
        });

        const queryLower = trimmed.toLowerCase();
        const extractedKeywords = new Set();
        results.forEach(p => {
          if (p.tags) p.tags.forEach(t => { if (t.toLowerCase().includes(queryLower)) extractedKeywords.add(t.toLowerCase()); });
          const words = p.title.toLowerCase().split(/[\s,.-]+/);
          for (let i = 0; i < words.length; i++) {
            if (words[i].includes(queryLower)) {
              if (words[i].length <= 20) extractedKeywords.add(words[i]);
              if (i + 1 < words.length && (words[i].length + words[i+1].length) <= 30) extractedKeywords.add(`${words[i]} ${words[i+1]}`);
              break;
            }
          }
        });

        setKeywordSuggestions([...extractedKeywords].filter(k => k.length > queryLower.length && k !== queryLower).slice(0, 5));
        setCategorySuggestions(combinedCats.slice(0, 4));
      } catch { /* silent */ }
      finally { setSearchingSuggestions(false); }
    }, 250);

    return () => clearTimeout(t);
  }, [q, loc, catalog]);

  function onSearchSubmit(e) {
    e.preventDefault();
    if (mobileMenuOpen) setMobileMenuOpen(false);
    const locationParam = loc && loc !== 'Pakistan' ? `&loc=${encodeURIComponent(loc)}` : '';
    navigate(`/search?q=${encodeURIComponent(q)}${locationParam}`);
    setShowSuggestions(false);
  }

  const unreadCount = notifications?.unreadCount ?? 0;
  const avatarSrc   = user?.avatar || 'https://res.cloudinary.com/dehpvqbky/image/upload/v1779733230/relife/assets/default_avatar.png';

  return (
    <header className="sticky top-0 z-50">
      {/* ── Top Bar ── */}
      <div className="bg-white border-b border-[#e8e8e8]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">

          {/* Left: Logo + Nav links */}
          <div className="flex items-center gap-8">
            <Link to="/" className="flex items-center gap-2 shrink-0">
              <Leaf className="h-6 w-6 text-[#23b26d]" strokeWidth={2.5} />
              <span className="font-bold text-[22px] text-[#002f34] tracking-tight leading-none">
                Re<span className="text-[#23b26d]">life</span>
              </span>
              {role === 'ngo' && (
                <span className="ml-1 px-1.5 py-0.5 rounded text-[10px] font-bold bg-[#e8f8ef] border border-[#c3edda] text-[#1a7a48] uppercase tracking-wider">
                  NGO
                </span>
              )}
            </Link>

            <nav className="hidden md:flex items-center gap-1">
              {role !== 'ngo' && (
                <>
                  <Link
                    to="/search"
                    className="flex items-center gap-1.5 px-3 py-2 text-[13px] font-semibold text-[#444] hover:text-[#002f34] hover:bg-[#f5f5f5] rounded transition-colors"
                  >
                    <ShoppingBag className="h-4 w-4" /> Marketplace
                  </Link>
                  <Link
                    to="/donations"
                    className="flex items-center gap-1.5 px-3 py-2 text-[13px] font-semibold text-[#444] hover:text-[#002f34] hover:bg-[#f5f5f5] rounded transition-colors"
                  >
                    <HeartHandshake className="h-4 w-4" /> Donations
                  </Link>
                </>
              )}
            </nav>
          </div>

          {/* Right: Actions */}
          <div className="flex items-center gap-2">

            {/* Auth buttons (unauthenticated) */}
            {!isAuthenticated && (
              <div className="hidden sm:flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-3 py-1.5 text-[13px] font-semibold text-[#444] hover:text-[#002f34] hover:bg-[#f5f5f5] rounded transition-colors flex items-center gap-1.5"
                >
                  <User className="h-4 w-4" /> Login
                </Link>
                <Link
                  to="/register"
                  className="px-3 py-1.5 text-[13px] font-semibold text-[#002f34] border border-[#002f34] rounded hover:bg-[#002f34] hover:text-white transition-colors"
                >
                  Sign up
                </Link>
              </div>
            )}

            {/* Notifications (authenticated) */}
            {isAuthenticated && (
              <div className="hidden sm:flex items-center gap-1">
                {/* Bell */}
                <div className="relative" ref={notifRef}>
                  <button
                    onClick={() => setOpenNotif(v => !v)}
                    className="relative h-9 w-9 flex items-center justify-center rounded text-[#444] hover:bg-[#f5f5f5] transition-colors"
                  >
                    <Bell className="h-5 w-5" />
                    {unreadCount > 0 && (
                      <span className="absolute -top-0.5 -right-0.5 h-4 w-4 flex items-center justify-center rounded-full bg-rose-500 text-[9px] font-bold text-white">
                        {unreadCount > 9 ? '9+' : unreadCount}
                      </span>
                    )}
                  </button>

                  {openNotif && (
                    <div className="absolute right-0 mt-1 w-80 bg-white border border-[#e8e8e8] rounded-lg shadow-[0_4px_16px_rgba(0,0,0,0.12)] overflow-hidden z-50 animate-slideUp">
                      <div className="px-4 py-3 flex items-center justify-between border-b border-[#f0f0f0]">
                        <div className="text-[13px] font-bold text-[#002f34]">Notifications</div>
                        <button
                          onClick={() => { notifications.markAllRead(); pushToast({ type: 'success', title: 'All read', message: 'Notifications marked as read.' }); }}
                          className="text-[12px] font-semibold text-[#23b26d] hover:underline"
                        >
                          Mark all read
                        </button>
                      </div>
                      <div className="max-h-72 overflow-auto">
                        {notifications.items.length === 0 ? (
                          <div className="p-8 text-center text-[13px] text-[#999]">No notifications yet.</div>
                        ) : (
                          notifications.items.map((n) => (
                            <button
                              key={n._id || n.id}
                              onClick={() => { notifications.markAsRead(n._id || n.id); if (n.relatedModel === 'Chat') navigate(`/messages?chatId=${n.relatedId}`); setOpenNotif(false); }}
                              className={cx(
                                'w-full text-left px-4 py-3 border-b border-[#f5f5f5] hover:bg-[#fafafa] transition-colors last:border-0',
                                !n.isRead ? 'bg-[#f0fdf7]' : ''
                              )}
                            >
                              <div className="text-[13px] font-semibold text-[#002f34]">{n.title}</div>
                              <div className="text-[12px] text-[#6e6e6e] mt-0.5">{n.message}</div>
                            </button>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Messages */}
                <Link
                  to="/messages"
                  className="relative h-9 w-9 flex items-center justify-center rounded text-[#444] hover:bg-[#f5f5f5] transition-colors"
                >
                  <MessageSquareText className="h-5 w-5" />
                  {notifications.items.some(n => n.type === 'NEW_MESSAGE' && !n.isRead) && (
                    <span className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-rose-500 ring-2 ring-white" />
                  )}
                </Link>
              </div>
            )}

            {/* CTA Buttons */}
            {role !== 'ngo' && (
              <div className="hidden sm:flex items-center gap-2 ml-1">
                <Link
                  to="/post"
                  className="h-9 px-4 flex items-center gap-1.5 rounded border border-[#23b26d] text-[#23b26d] text-[13px] font-semibold hover:bg-[#f0fdf7] transition-colors"
                >
                  <Plus className="h-4 w-4" /> Sell
                </Link>
                <Link
                  to="/post?type=donation"
                  className="hidden lg:flex h-9 px-4 items-center gap-1.5 rounded bg-[#23b26d] text-white text-[13px] font-semibold hover:bg-[#1a9058] transition-colors"
                >
                  <HeartHandshake className="h-4 w-4" /> Donate
                </Link>
              </div>
            )}

            {/* Avatar / Profile dropdown */}
            {isAuthenticated && (
              <div className="relative hidden sm:block ml-1" ref={profileRef}>
                <button
                  onClick={() => setOpenProfile(v => !v)}
                  className="flex items-center gap-1.5 h-9 px-1 rounded hover:bg-[#f5f5f5] transition-colors"
                >
                  <img
                    src={avatarSrc}
                    alt="Profile"
                    className="h-7 w-7 rounded-full object-cover border border-[#e8e8e8]"
                  />
                  <ChevronDown className={cx('h-3.5 w-3.5 text-[#888] transition-transform duration-150', openProfile && 'rotate-180')} />
                </button>

                {openProfile && (
                  <div className="absolute right-0 mt-1 w-64 bg-white border border-[#e8e8e8] rounded-lg shadow-[0_4px_16px_rgba(0,0,0,0.12)] overflow-hidden z-[9999] animate-slideUp">
                    {/* User info */}
                    <div className="px-4 py-3 border-b border-[#f0f0f0] flex items-center gap-3">
                      <div className="relative shrink-0">
                        <img src={avatarSrc} alt="Avatar" className="h-10 w-10 rounded-full object-cover border border-[#e8e8e8]" />
                        <Link
                          to="/edit-profile"
                          onClick={() => setOpenProfile(false)}
                          className="absolute -bottom-0.5 -right-0.5 h-4 w-4 bg-white border border-[#e8e8e8] rounded-full flex items-center justify-center hover:bg-[#f5f5f5] transition-colors"
                        >
                          <Pencil className="h-2.5 w-2.5 text-[#444]" strokeWidth={2.5} />
                        </Link>
                      </div>
                      <div className="min-w-0">
                        <div className="text-[14px] font-bold text-[#002f34] truncate">{user?.name || 'Relife User'}</div>
                        <div className="text-[11px] text-[#999] truncate">{user?.email || ''}</div>
                      </div>
                    </div>

                    {/* Menu items */}
                    <div className="py-1">
                      {[
                        { to: '/my-ads',   label: 'My Ads',      Icon: LayoutList, showForNgo: false },
                        { to: '/favorites',label: 'Favourites',  Icon: Heart,      showForNgo: false },
                        { to: '/offers',   label: 'My Offers',   Icon: CreditCard, showForNgo: false },
                        { to: '/help',     label: 'Help',        Icon: HelpCircle, showForNgo: true  },
                        { to: '/settings', label: 'Settings',    Icon: SettingsIcon, showForNgo: true },
                      ]
                        .filter(item => role !== 'ngo' || item.showForNgo)
                        .map(({ to, label, Icon }) => (
                          <Link
                            key={to}
                            to={to}
                            onClick={() => setOpenProfile(false)}
                            className="w-full px-4 py-2.5 text-[13px] font-medium text-[#444] hover:bg-[#f5f5f5] hover:text-[#002f34] transition-colors flex items-center gap-3"
                          >
                            <Icon className="h-4 w-4 text-[#999]" />
                            {label}
                          </Link>
                        ))}
                    </div>

                    {/* Logout */}
                    <div className="border-t border-[#f0f0f0] py-1">
                      <button
                        onClick={async () => { setOpenProfile(false); await logout(); pushToast({ type: 'info', title: 'Logged out', message: 'See you soon.' }); navigate('/'); }}
                        className="w-full px-4 py-2.5 text-left text-[13px] font-semibold text-rose-600 hover:bg-rose-50 transition-colors flex items-center gap-3"
                      >
                        <LogOut className="h-4 w-4" /> Logout
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Mobile hamburger */}
            <button
              className="sm:hidden h-9 w-9 flex items-center justify-center rounded text-[#444] hover:bg-[#f5f5f5] transition-colors"
              onClick={() => setMobileMenuOpen(true)}
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>

      {/* ── Search Bar ── */}
      {!hideSearch && role !== 'ngo' && (
        <div className="bg-white border-b border-[#e8e8e8] py-2.5">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <form onSubmit={onSearchSubmit} className="flex gap-0 h-10 w-full">

              {/* Location picker */}
              <div
                ref={locRef}
                className="relative shrink-0 hidden sm:flex w-[160px] border border-r-0 border-[#e8e8e8] rounded-l items-center px-3 cursor-pointer hover:border-[#23b26d] transition-colors bg-white select-none"
                onClick={() => setOpenLoc(!openLoc)}
              >
                <MapPin className="h-3.5 w-3.5 text-[#999] mr-1.5 shrink-0" />
                <span className="text-[13px] text-[#444] font-medium truncate flex-1">{loc}</span>
                <ChevronDown className={cx('h-3.5 w-3.5 text-[#999] ml-1 shrink-0 transition-transform', openLoc && 'rotate-180')} />

                {openLoc && (
                  <div className="absolute left-0 top-[calc(100%+4px)] w-full bg-white border border-[#e8e8e8] rounded shadow-[0_4px_16px_rgba(0,0,0,0.12)] z-50 py-1 animate-slideUp">
                    {['Pakistan', 'Karachi', 'Lahore', 'Islamabad'].map((city) => (
                      <button
                        key={city}
                        type="button"
                        onClick={(e) => { e.stopPropagation(); setLoc(city); setOpenLoc(false); }}
                        className={cx(
                          'w-full text-left px-3 py-2 text-[13px] font-medium transition-colors flex items-center gap-2',
                          loc === city ? 'bg-[#f0fdf7] text-[#23b26d] font-semibold' : 'text-[#444] hover:bg-[#f5f5f5]'
                        )}
                      >
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-[#ccc]" />
                        {city}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Search input */}
              <div ref={searchRef} className="relative flex flex-1">
                <div className="flex-1 border border-r-0 border-[#e8e8e8] sm:rounded-none rounded-l flex items-center bg-white focus-within:border-[#23b26d] transition-colors">
                  <input
                    value={q}
                    onChange={(e) => { setQ(e.target.value); setShowSuggestions(true); }}
                    onFocus={() => setShowSuggestions(true)}
                    placeholder="Find Cars, Mobile Phones and more..."
                    className="w-full h-full px-3 outline-none text-[13px] text-[#002f34] bg-transparent placeholder:text-[#bbb]"
                  />
                </div>

                {/* Search button */}
                <button
                  type="submit"
                  className="h-10 px-5 bg-[#23b26d] hover:bg-[#1a9058] text-white rounded-r flex items-center justify-center transition-colors border border-[#23b26d]"
                >
                  <Search className="h-5 w-5" />
                </button>

                {/* Suggestions dropdown */}
                {showSuggestions && q.trim().length >= 2 && (
                  <div className="absolute left-0 right-0 top-[calc(100%+4px)] bg-white border border-[#e8e8e8] rounded-lg shadow-[0_4px_16px_rgba(0,0,0,0.12)] overflow-hidden z-[60] animate-slideUp">
                    {searchingSuggestions ? (
                      <div className="p-4 text-center text-[12px] text-[#999] flex items-center justify-center gap-2">
                        <span className="h-3.5 w-3.5 border-2 border-[#23b26d] border-t-transparent rounded-full animate-spin" />
                        Searching...
                      </div>
                    ) : (
                      <div className="py-1">
                        <button
                          type="button"
                          onClick={() => { navigate(`/search?q=${encodeURIComponent(q)}`); setShowSuggestions(false); setQ(''); }}
                          className="w-full text-left px-4 py-2.5 hover:bg-[#f5f5f5] flex items-center gap-3 transition-colors border-b border-[#f5f5f5]"
                        >
                          <Search className="h-4 w-4 text-[#23b26d] shrink-0" />
                          <span className="text-[13px] text-[#444]">
                            Search for <span className="font-semibold text-[#002f34]">"{q}"</span> in All Categories
                          </span>
                        </button>

                        {keywordSuggestions.map((kw, idx) => (
                          <button
                            key={`kw-${idx}`}
                            type="button"
                            onClick={() => { setQ(kw); navigate(`/search?q=${encodeURIComponent(kw)}`); setShowSuggestions(false); setQ(''); }}
                            className="w-full text-left px-4 py-2.5 hover:bg-[#f5f5f5] flex items-center gap-3 transition-colors border-b border-[#f5f5f5] last:border-0"
                          >
                            <Search className="h-3.5 w-3.5 text-[#bbb] shrink-0 ml-0.5" />
                            <span className="text-[13px] text-[#444] font-medium">{kw}</span>
                          </button>
                        ))}

                        {categorySuggestions.map(c => (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => { navigate(`/search?q=${encodeURIComponent(q)}&cat=${c.id}`); setShowSuggestions(false); setQ(''); }}
                            className="w-full text-left px-4 py-2.5 hover:bg-[#f5f5f5] flex items-center gap-3 transition-colors border-b border-[#f5f5f5] last:border-0"
                          >
                            <Search className="h-3.5 w-3.5 text-[#ccc] shrink-0 ml-0.5" />
                            <span className="text-[13px] text-[#6e6e6e]">
                              <span className="font-semibold text-[#002f34]">{q}</span> in {c.label}
                            </span>
                          </button>
                        ))}

                        {keywordSuggestions.length === 0 && categorySuggestions.length === 0 && (
                          <div className="p-4 text-center text-[12px] text-[#999]">
                            No matches for "<span className="text-[#23b26d]">{q}</span>"
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── NGO Second-Level Navigation Bar ── */}
      {isAuthenticated && role === 'ngo' && (
        <div className="bg-white border-b border-[#e8e8e8]">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-12 flex items-center justify-between">
            <div className="flex items-center gap-6">
              <Link
                to="/donations"
                className={cx(
                  "flex items-center gap-2 py-3 px-1 text-[13px] font-bold border-b-2 transition-all duration-150",
                  location.pathname.startsWith('/donations')
                    ? "border-[#23b26d] text-[#23b26d]"
                    : "border-transparent text-[#444] hover:text-[#002f34]"
                )}
              >
                <HeartHandshake className="h-4.5 w-4.5" />
                <span>Donations Hub</span>
              </Link>
              <Link
                to="/messages"
                className={cx(
                  "flex items-center gap-2 py-3 px-1 text-[13px] font-bold border-b-2 transition-all duration-150",
                  location.pathname === '/messages'
                    ? "border-[#23b26d] text-[#23b26d]"
                    : "border-transparent text-[#444] hover:text-[#002f34]"
                )}
              >
                <MessageSquareText className="h-4.5 w-4.5" />
                <span>Conversations</span>
              </Link>
              <Link
                to="/help"
                className={cx(
                  "flex items-center gap-2 py-3 px-1 text-[13px] font-bold border-b-2 transition-all duration-150",
                  location.pathname === '/help'
                    ? "border-[#23b26d] text-[#23b26d]"
                    : "border-transparent text-[#444] hover:text-[#002f34]"
                )}
              >
                <HelpCircle className="h-4.5 w-4.5" />
                <span>Support Center</span>
              </Link>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-2 w-2 rounded-full bg-[#23b26d] animate-pulse" />
              <span className="text-[10px] font-bold text-[#23b26d] uppercase tracking-wider">NGO Live Portal</span>
            </div>
          </div>
        </div>
      )}

      {/* ── Mobile Menu ── */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-[100] flex">
          <div className="absolute inset-0 bg-black/40" onClick={() => setMobileMenuOpen(false)} />
          <div className="relative w-[280px] max-w-[85vw] bg-white h-full shadow-[4px_0_24px_rgba(0,0,0,0.12)] flex flex-col">

            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#f0f0f0]">
              <span className="font-bold text-[20px] text-[#002f34]">Re<span className="text-[#23b26d]">life</span></span>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="h-8 w-8 flex items-center justify-center rounded text-[#444] hover:bg-[#f5f5f5] transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Nav links */}
            <div className="flex-1 overflow-y-auto py-3 px-3 space-y-0.5">
              {role !== 'ngo' && (
                <Link to="/search" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-3 px-3 py-2.5 text-[14px] font-medium text-[#444] hover:bg-[#f5f5f5] rounded transition-colors">
                  <ShoppingBag className="h-4 w-4 text-[#999]" /> Marketplace
                </Link>
              )}
              <Link to="/donations" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-3 px-3 py-2.5 text-[14px] font-medium text-[#444] hover:bg-[#f5f5f5] rounded transition-colors">
                <HeartHandshake className="h-4 w-4 text-[#999]" /> Donations Hub
              </Link>

              {isAuthenticated && (
                <>
                  <div className="border-t border-[#f0f0f0] my-2" />
                  {role !== 'ngo' && (
                    <Link to="/my-ads" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-3 px-3 py-2.5 text-[14px] font-medium text-[#444] hover:bg-[#f5f5f5] rounded transition-colors">
                      <LayoutList className="h-4 w-4 text-[#999]" /> My Ads
                    </Link>
                  )}
                  <Link to="/messages" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-3 px-3 py-2.5 text-[14px] font-medium text-[#444] hover:bg-[#f5f5f5] rounded transition-colors">
                    <MessageSquareText className="h-4 w-4 text-[#999]" /> Messages
                  </Link>
                  {role === 'ngo' && (
                    <Link to="/help" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-3 px-3 py-2.5 text-[14px] font-medium text-[#444] hover:bg-[#f5f5f5] rounded transition-colors">
                      <HelpCircle className="h-4 w-4 text-[#999]" /> Support Center
                    </Link>
                  )}
                  {role !== 'ngo' && (
                    <Link to="/favorites" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-3 px-3 py-2.5 text-[14px] font-medium text-[#444] hover:bg-[#f5f5f5] rounded transition-colors">
                      <Heart className="h-4 w-4 text-[#999]" /> Favourites
                    </Link>
                  )}
                  <Link to="/settings" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-3 px-3 py-2.5 text-[14px] font-medium text-[#444] hover:bg-[#f5f5f5] rounded transition-colors">
                    <SettingsIcon className="h-4 w-4 text-[#999]" /> Settings
                  </Link>
                </>
              )}

              {!isAuthenticated && (
                <>
                  <div className="border-t border-[#f0f0f0] my-2" />
                  <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-3 px-3 py-2.5 text-[14px] font-medium text-[#444] hover:bg-[#f5f5f5] rounded transition-colors">
                    <User className="h-4 w-4 text-[#999]" /> Login
                  </Link>
                  <Link to="/register" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-3 px-3 py-2.5 text-[14px] font-medium text-[#444] hover:bg-[#f5f5f5] rounded transition-colors">
                    <Plus className="h-4 w-4 text-[#999]" /> Sign Up
                  </Link>
                </>
              )}
            </div>

            {/* Footer CTAs */}
            <div className="px-4 py-4 border-t border-[#f0f0f0] space-y-2">
              {role !== 'ngo' && (
                <Link to="/post" onClick={() => setMobileMenuOpen(false)} className="flex items-center justify-center gap-2 h-10 w-full rounded border border-[#23b26d] text-[#23b26d] text-[13px] font-semibold hover:bg-[#f0fdf7] transition-colors">
                  <Plus className="h-4 w-4" /> Post a Free Ad
                </Link>
              )}
              {isAuthenticated && (
                <button
                  onClick={async () => { setMobileMenuOpen(false); await logout(); navigate('/'); }}
                  className="flex items-center justify-center gap-2 h-10 w-full rounded border border-[#f0f0f0] text-rose-600 text-[13px] font-semibold hover:bg-rose-50 transition-colors"
                >
                  <LogOut className="h-4 w-4" strokeWidth={2.5} /> Logout
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}