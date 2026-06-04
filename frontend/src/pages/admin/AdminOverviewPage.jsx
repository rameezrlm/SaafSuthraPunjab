import React, { useEffect, useState } from 'react';
import { 
  Activity, 
  ArrowUpRight, 
  ClipboardCheck, 
  HeartHandshake, 
  Users, 
  Leaf, 
  Trash2, 
  Droplets, 
  Star, 
  Heart, 
  Calendar, 
  Award, 
  Eye, 
  ArrowRight, 
  MapPin, 
  RefreshCw, 
  BarChart2,
  TreePine,
  Trophy,
  Package,
  Building2,
  Shield
} from 'lucide-react';
import { useAppData } from '../../contexts/AppDataContext.jsx';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import { useCountUp } from '../../hooks/useCountUp.js';

// Visualization Dependencies
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

function formatDate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function StatCard({ icon: Icon, label, value, hint }) {
  const n = useCountUp(value, { durationMs: 900 });
  return (
    <div className="bg-white border border-[#e8e8e8] rounded-xl p-5 hover:shadow-[0_4px_12px_rgba(0,0,0,0.05)] transition-all duration-300">
      <div className="flex items-center justify-between">
        <div className="text-[12px] font-bold text-[#6e6e6e] uppercase tracking-wider">{label}</div>
        <div className="h-9 w-9 rounded-lg bg-[#f0fdf7] flex items-center justify-center">
          <Icon className="h-4 w-4 text-[#23b26d]" />
        </div>
      </div>
      <div className="mt-3 text-[28px] font-extrabold text-[#002f34] tracking-tight">{n}</div>
      <div className="mt-1.5 text-[12px] text-[#888] flex items-center gap-1">
        <ArrowUpRight className="h-3.5 w-3.5 text-[#23b26d]" />
        {hint}
      </div>
    </div>
  );
}

export function AdminOverviewPage() {
  const { admin, smartBins, messages } = useAppData();
  const [loading, setLoading] = useState(true);
  const [bins, setBins] = useState([]);
  
  // Dynamic Insights state
  const [preset, setPreset] = useState('30d');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [insights, setInsights] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  // Tabs state
  const [activeTab, setActiveTab] = useState('products'); // 'products', 'users', 'ngos'
  const [productSubTab, setProductSubTab] = useState('views'); // 'views', 'reviews', 'wishlists'
  const [userSubTab, setUserSubTab] = useState('posters'); // 'posters', 'donors', 'viewed', 'wishlisted', 'reviewed'

  // Initialize dates based on default preset
  useEffect(() => {
    const end = new Date();
    const start = new Date();
    start.setDate(end.getDate() - 30);
    setStartDate(formatDate(start));
    setEndDate(formatDate(end));
  }, []);

  const loadData = async (silent = false) => {
    if (!silent) setLoading(true);
    else setRefreshing(true);
    
    try {
      const params = {};
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;

      const [insightsData, binsList] = await Promise.all([
        admin.getInsights(params),
        smartBins.list()
      ]);

      setInsights(insightsData);
      setBins(binsList);
    } catch (err) {
      console.error("Failed to load insights", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Reload data when filters change
  useEffect(() => {
    if (startDate && endDate) {
      loadData();
    }
  }, [startDate, endDate]);

  const handlePresetChange = (val) => {
    setPreset(val);
    if (val === 'custom') return;

    const end = new Date();
    let start = new Date();

    if (val === '7d') {
      start.setDate(end.getDate() - 7);
    } else if (val === '30d') {
      start.setDate(end.getDate() - 30);
    } else if (val === '90d') {
      start.setDate(end.getDate() - 90);
    } else if (val === 'all') {
      start = new Date('2020-01-01');
    }

    setStartDate(formatDate(start));
    setEndDate(formatDate(end));
  };

  if (loading || !insights) {
    return (
      <div className="space-y-6">
        <div className="bg-white border border-[#e8e8e8] rounded-xl p-6 flex justify-between items-center">
          <div className="space-y-2">
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-72" />
          </div>
          <Skeleton className="h-10 w-32" />
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-32 w-full" />
          ))}
        </div>
        <Skeleton className="h-48 w-full" />
        <div className="grid lg:grid-cols-2 gap-6">
          <Skeleton className="h-80 w-full" />
          <Skeleton className="h-80 w-full" />
        </div>
      </div>
    );
  }

  const warnings = bins.filter((b) => b.status !== 'ok').length;

  // Render variables & helpers
  const eco = insights.ecoImpact || { co2Saved: 0, landfillDiverted: 0, waterSaved: 0 };
  const regs = insights.registrations || { users: 0, ngos: 0 };
  const products = insights.listings || { sell: 0, donate: 0 };

  // Calculate equivalent impact markers
  const treesSaved = (eco.co2Saved / 21.8).toFixed(1);
  const trashBagsSaved = (eco.landfillDiverted / 1.5).toFixed(0);
  const bathsSaved = (eco.waterSaved / 150).toFixed(0);

  // Growth chart dynamic representation based on current results
  const chartData = [
    { name: 'Prev Period', users: Math.round(regs.users * 0.4), listings: Math.round((products.sell + products.donate) * 0.3) },
    { name: 'Mid Period', users: Math.round(regs.users * 0.75), listings: Math.round((products.sell + products.donate) * 0.6) },
    { name: 'Current Filter', users: regs.users, listings: products.sell + products.donate },
  ];

  const liveOnlineCount = messages?.onlineUsers ? messages.onlineUsers.length : (insights?.activeOnlineUsers || 0);
  const liveUsersCount = messages?.onlineCounts ? messages.onlineCounts.users : (insights?.activeCounts?.users || 0);
  const liveNgosCount = messages?.onlineCounts ? messages.onlineCounts.ngos : (insights?.activeCounts?.ngos || 0);

  return (
    <div className="space-y-6 pb-12">
      {/* Title & Filters Control Bar */}
      <div className="bg-white border border-[#e8e8e8] rounded-xl p-5 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Leaf className="h-5 w-5 text-[#23b26d]" />
            <h1 className="text-[18px] font-bold text-[#002f34]">Platform Insights &amp; Analytics</h1>
          </div>
          <p className="mt-1 text-[13px] text-[#6e6e6e]">
            Quantified sustainable impact metrics, category performance, and platform leaderboards.
          </p>
        </div>

        {/* Dynamic Filters */}
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          {/* Preset selector */}
          <div className="relative">
            <select
              value={preset}
              onChange={(e) => handlePresetChange(e.target.value)}
              className="appearance-none bg-[#f5f5f5] text-[13px] font-semibold text-[#002f34] px-4 py-2 pr-8 rounded-lg border border-[#e8e8e8] focus:outline-none focus:border-[#23b26d] cursor-pointer"
            >
              <option value="7d">Last 7 Days</option>
              <option value="30d">Last 30 Days</option>
              <option value="90d">Last 90 Days</option>
              <option value="all">All Time</option>
              <option value="custom">Custom Range</option>
            </select>
            <Calendar className="absolute right-3 top-2.5 h-4 w-4 text-[#6e6e6e] pointer-events-none" />
          </div>

          {/* Date range pickers for Custom choice */}
          {preset === 'custom' && (
            <div className="flex items-center gap-2 animate-fade-in">
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="bg-white border border-[#e8e8e8] rounded-lg px-2 py-1.5 text-[12px] focus:outline-none focus:border-[#23b26d]"
              />
              <span className="text-xs text-[#888]">to</span>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="bg-white border border-[#e8e8e8] rounded-lg px-2 py-1.5 text-[12px] focus:outline-none focus:border-[#23b26d]"
              />
            </div>
          )}

          <button
            onClick={() => loadData(true)}
            disabled={refreshing}
            className="p-2 bg-[#f5f5f5] hover:bg-[#eaeaea] rounded-lg border border-[#e8e8e8] text-[#002f34] transition-colors"
            title="Refresh statistics"
            aria-label="Refresh statistics"
          >
            <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Dynamic Summary Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard icon={Users} label="Registered Users" value={regs.users} hint="Active platform base" />
        <StatCard icon={HeartHandshake} label="Registered NGOs" value={regs.ngos} hint="Verification base" />
        <StatCard icon={ClipboardCheck} label="Sell Products Listed" value={products.sell} hint="Eco-Marketplace items" />
        <StatCard icon={Activity} label="Donate Products Listed" value={products.donate} hint="Rehome donations" />
      </div>

      {/* Real-time Online Activity Blocks */}
      <div className="bg-white border border-[#e8e8e8] rounded-xl p-5 shadow-sm">
        <div className="flex items-center gap-2 mb-4 border-b border-[#f0f0f0] pb-2">
          <Activity className="h-4.5 w-4.5 text-[#23b26d]" />
          <h2 className="text-[13px] font-bold text-[#002f34] tracking-tight">Real-Time Active Visitors</h2>
        </div>
        <div className="grid sm:grid-cols-2 gap-5">
          {/* Active Users */}
          <div className="bg-[#f0fdf7] border border-[#bbf7d0] rounded-xl p-4 flex items-center justify-between">
            <div>
              <div className="text-[10px] font-bold text-[#15803d] uppercase tracking-wider">Active Users Online</div>
              <div className="text-2xl font-extrabold text-[#166534] mt-1 flex items-baseline gap-1.5">
                {liveUsersCount}
                <span className="text-[11px] font-medium text-[#15803d]/80">active viewing site</span>
              </div>
            </div>
            <div className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#23b26d] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-[#23b26d]"></span>
            </div>
          </div>

          {/* Active NGOs */}
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex items-center justify-between">
            <div>
              <div className="text-[10px] font-bold text-blue-700 uppercase tracking-wider">Active NGOs Online</div>
              <div className="text-2xl font-extrabold text-blue-900 mt-1 flex items-baseline gap-1.5">
                {liveNgosCount}
                <span className="text-[11px] font-medium text-blue-700/80">active partners online</span>
              </div>
            </div>
            <div className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-500 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-blue-500"></span>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Leaderboards Section */}
      <div className="bg-white border border-[#e8e8e8] rounded-xl shadow-sm overflow-hidden">
        {/* Main Tabs Navigation */}
        <div className="bg-[#fcfcfc] border-b border-[#e8e8e8] px-5 py-3 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div className="flex items-center gap-2">
            <Award className="h-4.5 w-4.5 text-[#23b26d]" />
            <h2 className="text-[14px] font-bold text-[#002f34]">Platform Leaderboards Explorer</h2>
          </div>
          
          <div className="flex bg-[#f0f0f0] p-1 rounded-lg">
            <button
              onClick={() => setActiveTab('products')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all flex items-center gap-1.5 ${
                activeTab === 'products' ? 'bg-[#002f34] text-white shadow-sm' : 'text-[#444] hover:text-[#002f34]'
              }`}
            >
              <Trophy className="h-3.5 w-3.5" /> Product Rankings
            </button>
            <button
              onClick={() => setActiveTab('users')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all flex items-center gap-1.5 ${
                activeTab === 'users' ? 'bg-[#002f34] text-white shadow-sm' : 'text-[#444] hover:text-[#002f34]'
              }`}
            >
              <Users className="h-3.5 w-3.5" /> User Contributions
            </button>
            <button
              onClick={() => setActiveTab('ngos')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all flex items-center gap-1.5 ${
                activeTab === 'ngos' ? 'bg-[#002f34] text-white shadow-sm' : 'text-[#444] hover:text-[#002f34]'
              }`}
            >
              <Building2 className="h-3.5 w-3.5" /> NGO Activity
            </button>
          </div>
        </div>

        {/* Tab Content Panels */}
        <div className="p-5">
          {/* TAB 1: PRODUCT RANKINGS */}
          {activeTab === 'products' && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 border-b border-[#f0f0f0] pb-3">
                <span className="text-xs font-bold text-[#6e6e6e] uppercase tracking-wider">Rank criteria:</span>
                <div className="flex gap-2">
                  {['views', 'reviews', 'wishlists'].map((sub) => (
                    <button
                      key={sub}
                      onClick={() => setProductSubTab(sub)}
                      className={`px-3 py-1 rounded-full text-xs font-medium border transition-all ${
                        productSubTab === sub 
                          ? 'bg-[#eefcf5] border-[#23b26d] text-[#23b26d]' 
                          : 'bg-white border-[#e8e8e8] text-[#555] hover:border-[#888]'
                      }`}
                    >
                      {sub.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>

              {/* Products Leaderboard List */}
              <div className="divide-y divide-[#f0f0f0]">
                {insights.productLeaderboards[productSubTab] && insights.productLeaderboards[productSubTab].length > 0 ? (
                  insights.productLeaderboards[productSubTab].map((p, idx) => {
                    // Extracting product details
                    const productData = p.productDetails || p;
                    const sellerData = p.sellerDetails || p.seller;
                    const statCount = productSubTab === 'views' ? (productData.views || 0) : (p.count || 0);
                    
                    return (
                      <div key={p._id || idx} className="flex items-center gap-4 py-3.5 hover:bg-[#fcfcfc] transition-colors rounded-lg px-2">
                        {/* Rank Badge */}
                        <div className={`h-6 w-6 rounded-full flex items-center justify-center text-[11px] font-bold ${
                          idx === 0 ? 'bg-amber-100 text-amber-700 border border-amber-300' :
                          idx === 1 ? 'bg-slate-100 text-slate-700 border border-slate-300' :
                          idx === 2 ? 'bg-orange-100 text-orange-700 border border-orange-300' :
                          'bg-gray-100 text-gray-500'
                        }`}>
                          {idx + 1}
                        </div>

                        {/* Product Image placeholder / thumbnail */}
                        <div className="h-12 w-12 rounded-lg border border-[#e8e8e8] overflow-hidden shrink-0 bg-gray-50 flex items-center justify-center">
                          {productData.images && productData.images[0] ? (
                            <img src={productData.images[0].url} alt={productData.title} className="h-full w-full object-cover" />
                          ) : (
                            <Package className="h-5 w-5 text-[#888]" />
                          )}
                        </div>

                        {/* Info details */}
                        <div className="flex-1 min-w-0">
                          <h4 className="text-[13px] font-bold text-[#002f34] truncate">{productData.title}</h4>
                          <div className="flex items-center gap-2 mt-1 text-[11px] text-[#6e6e6e]">
                            <span className="bg-[#f0fdf7] text-[#23b26d] px-1.5 py-0.5 rounded font-medium">
                              {productData.mainCategory}
                            </span>
                            <span>•</span>
                            <span className="truncate">Seller: {sellerData ? sellerData.name : 'Unknown'}</span>
                          </div>
                        </div>

                        {/* Metric Counter badge */}
                        <div className="text-right shrink-0">
                          <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#002f34]">
                            {productSubTab === 'views' && <Eye className="h-3.5 w-3.5 text-[#6e6e6e]" />}
                            {productSubTab === 'reviews' && <Star className="h-3.5 w-3.5 text-[#eab308] fill-[#eab308]" />}
                            {productSubTab === 'wishlists' && <Heart className="h-3.5 w-3.5 text-rose-500 fill-rose-500" />}
                            {statCount.toLocaleString()}
                          </div>
                          <span className="text-[10px] text-[#999] capitalize">{productSubTab}</span>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="py-6 text-center text-xs text-[#888]">No product matches for the current period.</div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: USER CONTRIBUTIONS */}
          {activeTab === 'users' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2 border-b border-[#f0f0f0] pb-3">
                <span className="text-xs font-bold text-[#6e6e6e] uppercase tracking-wider">Metric:</span>
                <div className="flex flex-wrap gap-2">
                  {[
                    { key: 'posters', label: 'Items Listed' },
                    { key: 'donors', label: 'Donations Made' },
                    { key: 'viewed', label: 'Views Received' },
                    { key: 'wishlisted', label: 'Wishlists Got' },
                    { key: 'reviewed', label: 'Reviews Received' }
                  ].map((sub) => (
                    <button
                      key={sub.key}
                      onClick={() => setUserSubTab(sub.key)}
                      className={`px-3 py-1 rounded-full text-xs font-medium border transition-all ${
                        userSubTab === sub.key 
                          ? 'bg-[#eefcf5] border-[#23b26d] text-[#23b26d]' 
                          : 'bg-white border-[#e8e8e8] text-[#555] hover:border-[#888]'
                      }`}
                    >
                      {sub.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Users Leaderboard List */}
              <div className="divide-y divide-[#f0f0f0]">
                {insights.userLeaderboards[userSubTab] && insights.userLeaderboards[userSubTab].length > 0 ? (
                  insights.userLeaderboards[userSubTab].map((u, idx) => {
                    const userData = u.userDetails || u;
                    const score = u.count || 0;
                    
                    return (
                      <div key={u._id || idx} className="flex items-center gap-4 py-3.5 hover:bg-[#fcfcfc] transition-colors rounded-lg px-2">
                        {/* Rank Badge */}
                        <div className={`h-6 w-6 rounded-full flex items-center justify-center text-[11px] font-bold ${
                          idx === 0 ? 'bg-amber-100 text-amber-700 border border-amber-300' :
                          idx === 1 ? 'bg-slate-100 text-slate-700 border border-slate-300' :
                          idx === 2 ? 'bg-orange-100 text-orange-700 border border-orange-300' :
                          'bg-gray-100 text-gray-500'
                        }`}>
                          {idx + 1}
                        </div>

                        {/* Avatar */}
                        <div className="h-10 w-10 rounded-full overflow-hidden shrink-0 border border-[#e8e8e8] bg-gray-50 flex items-center justify-center">
                          {userData.avatar && userData.avatar.url ? (
                            <img src={userData.avatar.url} alt={userData.name} className="h-full w-full object-cover" />
                          ) : (
                            <span className="text-sm font-bold text-[#002f34]">{userData.name ? userData.name.substring(0, 2).toUpperCase() : 'US'}</span>
                          )}
                        </div>

                        {/* Info details */}
                        <div className="flex-1 min-w-0">
                          <h4 className="text-[13px] font-bold text-[#002f34] truncate">{userData.name || 'Anonymous Contributor'}</h4>
                          <div className="flex items-center gap-2 mt-1 text-[11px] text-[#6e6e6e]">
                            <span className={`px-1.5 py-0.5 rounded font-semibold capitalize text-[10px] ${
                              userData.role === 'ngo' ? 'bg-blue-50 text-blue-600' : 'bg-gray-100 text-gray-600'
                            }`}>
                              {userData.role || 'user'}
                            </span>
                            <span>•</span>
                            <span className="truncate">{userData.email}</span>
                          </div>
                        </div>

                        {/* Score Metric badge */}
                        <div className="text-right shrink-0">
                          <div className="text-xs font-extrabold text-[#002f34] bg-[#f0fdf7] text-[#23b26d] px-2.5 py-1 rounded-full border border-[#bbf7d0]">
                            {score.toLocaleString()}
                          </div>
                          <span className="text-[9px] text-[#999] mt-0.5 block">
                            {userSubTab === 'posters' && 'Listings'}
                            {userSubTab === 'donors' && 'Donations'}
                            {userSubTab === 'viewed' && 'Views'}
                            {userSubTab === 'wishlisted' && 'Wishlists'}
                            {userSubTab === 'reviewed' && 'Reviews'}
                          </span>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="py-6 text-center text-xs text-[#888]">No contributors found for this period.</div>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: NGO ACTIVITY */}
          {activeTab === 'ngos' && (
            <div className="space-y-4">
              <div className="text-xs font-bold text-[#6e6e6e] uppercase tracking-wider border-b border-[#f0f0f0] pb-3 flex items-center gap-1.5">
                <Trophy className="h-3.5 w-3.5 text-amber-500" /> Top NGO Donation Pickup Performers
              </div>

              {/* Table or list layout */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-[#e8e8e8] text-[#888] font-bold">
                      <th className="py-3 px-3 w-12 text-center">Rank</th>
                      <th className="py-3 px-4">NGO Name</th>
                      <th className="py-3 px-4">Email</th>
                      <th className="py-3 px-4 text-center">Completed Pickups</th>
                      <th className="py-3 px-4 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#f0f0f0]">
                    {insights.ngoLeaderboard && insights.ngoLeaderboard.length > 0 ? (
                      insights.ngoLeaderboard.map((ngo, idx) => {
                        const ngoData = ngo.ngoDetails || ngo;
                        return (
                          <tr key={ngo._id || idx} className="hover:bg-[#fcfcfc] transition-colors">
                            <td className="py-4 px-3 text-center">
                              <div className={`h-6 w-6 rounded-full mx-auto flex items-center justify-center text-[10px] font-extrabold ${
                                idx === 0 ? 'bg-amber-100 text-amber-700' :
                                idx === 1 ? 'bg-slate-100 text-slate-700' :
                                idx === 2 ? 'bg-orange-100 text-orange-700' :
                                'bg-gray-100 text-gray-500'
                              }`}>
                                {idx + 1}
                              </div>
                            </td>
                            <td className="py-4 px-4 font-bold text-[#002f34]">{ngoData.name || 'Verified Partner'}</td>
                            <td className="py-4 px-4 text-[#6e6e6e]">{ngoData.email}</td>
                            <td className="py-4 px-4 text-center font-extrabold text-[#23b26d] text-[13px]">{ngo.count} Completed</td>
                            <td className="py-4 px-4 text-right">
                              <span className="bg-emerald-50 text-[#23b26d] text-[10px] px-2 py-0.5 rounded font-bold uppercase tracking-wider">
                                Active Partner
                              </span>
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td colSpan={5} className="py-8 text-center text-[#888] text-xs">
                          No NGO donation pickups completed during the selected dates.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Visual Charts & Maps Area */}
      <section className="grid lg:grid-cols-2 gap-6">
        {/* Platform growth trend */}
        <div className="bg-white border border-[#e8e8e8] rounded-xl p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <BarChart2 className="h-4.5 w-4.5 text-[#23b26d]" />
            <div className="text-[14px] font-bold text-[#002f34]">Platform activity trends</div>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorUv" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#23b26d" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#23b26d" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorPv" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 8px 24px rgba(0,0,0,0.06)' }}
                />
                <Area type="monotone" dataKey="users" name="Registrations" stroke="#23b26d" strokeWidth={3} fillOpacity={1} fill="url(#colorUv)" />
                <Area type="monotone" dataKey="listings" name="Products Posted" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorPv)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Bin network overview (gracefully retained!) */}
        <div className="bg-white border border-[#e8e8e8] rounded-xl overflow-hidden shadow-sm">
          <div className="px-5 py-4 text-[14px] font-bold text-[#002f34] border-b border-[#f0f0f0] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MapPin className="h-4.5 w-4.5 text-rose-500" />
              <span>Smart bin network monitoring</span>
            </div>
            {warnings > 0 && (
              <span className="bg-rose-50 text-rose-600 text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider animate-pulse">
                {warnings} Warnings
              </span>
            )}
          </div>
          <div className="h-64 w-full relative z-0">
            <MapContainer center={[30.3753, 69.3451]} zoom={5} style={{ height: '100%', width: '100%' }} zoomControl={false}>
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
              {bins.map(b => b.coords && (
                <Marker key={b.id} position={b.coords}>
                  <Popup>
                    <div className="text-xs p-1">
                      <div className="font-extrabold text-[#002f34]">Bin ID: {b.id}</div>
                      <div className="mt-1">Fill Level: <strong className={b.fillLevel > 80 ? 'text-rose-600' : 'text-[#23b26d]'}>{b.fillLevel}%</strong></div>
                      <div className="mt-0.5 text-[#6e6e6e]">Status: {b.status.toUpperCase()}</div>
                    </div>
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          </div>
        </div>
      </section>
    </div>
  );
}
