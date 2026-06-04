import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { PackageX, ShoppingBag, MapPin, Gem } from 'lucide-react';

export function MyOrdersPage() {
  const [activeTab, setActiveTab] = useState('all');
  const location = useLocation();

  const tabs = [
    { id: 'all', label: 'All Orders (0)' },
    { id: 'ship', label: 'To Ship (0)' },
    { id: 'receive', label: 'To Receive (0)' },
    { id: 'delivered', label: 'Delivered (0)' },
    { id: 'review', label: 'To Review (0)' },
  ];

  const sidebarLinks = [
    { id: '/my-orders', icon: ShoppingBag, label: 'My Orders' },
    { id: '/packages', icon: Gem, label: 'My Bought Packages' },
    { id: '/addresses', icon: MapPin, label: 'My Addresses' },
  ];

  return (
    <div className="max-w-6xl mx-auto page-fade flex flex-col md:flex-row gap-8 lg:gap-12">
      {/* Sidebar */}
      <aside className="w-full md:w-64 shrink-0">
        <nav className="flex flex-col gap-1">
          {sidebarLinks.map((link) => {
            const Icon = link.icon;
            const active = location.pathname === link.id;
            return (
              <Link
                key={link.id}
                to={link.id}
                className={`flex items-center gap-3 px-4 py-3.5 rounded-md font-bold transition ${
                  active 
                    ? 'text-[#23b26d] bg-[#f0fdf7] border border-[#e8e8e8] shadow-sm' 
                    : 'text-[#6e6e6e] hover:bg-[#fafafa] hover:text-[#23b26d] text-[15px]'
                }`}
              >
                <Icon className={`h-[18px] w-[18px] ${active ? 'text-[#23b26d]' : 'text-[#bbb]'}`} />
                {link.label}
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-full overflow-hidden">
        {/* Tabs */}
        <div className="border-b border-[#e8e8e8] flex overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-5 py-4 text-[14px] font-bold whitespace-nowrap border-b-[3px] transition ${
                activeTab === tab.id
                  ? 'border-emerald-700 text-[#002f34]'
                  : 'border-transparent text-[#999] hover:text-[#23b26d]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Empty State */}
        <div className="rounded-lg border border-[#e8e8e8] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.08)] p-12 sm:p-20 text-center flex flex-col items-center justify-center mt-6">
          <div className="relative mb-7">
             <div className="h-32 w-32 rounded-[2rem] bg-amber-100 flex items-center justify-center shadow-inner border border-amber-200 shadow-amber-500/10">
               <PackageX className="h-16 w-16 text-amber-500" strokeWidth={1.5} />
             </div>
          </div>
          <h2 className="text-2xl font-bold text-[#002f34] mb-2 tracking-tight">Your order list is empty</h2>
          <p className="text-[#999] max-w-sm mb-8">Explore Relife today to find great deals and sustainable items.</p>
          <Link to="/" className="border border-emerald-600 bg-[#23b26d] hover:bg-[#1a9058] text-white font-bold h-12 px-8 rounded-xl flex items-center justify-center shadow-md hover:shadow-lg transition">
            Continue Shopping
          </Link>
        </div>
      </main>
    </div>
  );
}
