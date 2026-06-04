import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { BarChart3, HeartHandshake, Image as ImageIcon, LayoutDashboard, Menu, ShieldCheck, ShieldAlert, Star, Users, X, LogOut, Leaf, Tag, Radio, Lock } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { useToast } from '../../contexts/ToastContext.jsx';

function cx(...xs) { return xs.filter(Boolean).join(' '); }

const links = [
  { to: '/admin',           label: 'Overview',         icon: LayoutDashboard, end: true },
  { to: '/admin/users',     label: 'Manage Users',     icon: Users            },
  { to: '/admin/admins',    label: 'Manage Admins',    icon: Lock, isSuperAdminOnly: true },
  { to: '/admin/listings',  label: 'Manage Listings',  icon: ShieldCheck      },
  { to: '/admin/categories',label: 'Manage Categories',icon: Tag            },
  { to: '/admin/broadcast', label: 'Broadcast Alerts', icon: Radio            },
  { to: '/admin/ngos',      label: 'NGO Verification', icon: HeartHandshake   },
  { to: '/admin/reviews',   label: 'Manage Reviews',   icon: Star             },
  { to: '/admin/reports',   label: 'User Reports',     icon: ShieldAlert      },
  { to: '/admin/sliders',   label: 'Manage Sliders',   icon: ImageIcon        },
  { to: '/admin/smart-bins',label: 'Smart Bins',       icon: BarChart3        },
];

export function AdminLayout() {
  const { logout, user } = useAuth();
  const { pushToast } = useToast();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const SidebarContent = () => (
    <div className="h-full flex flex-col bg-white">
      {/* Sidebar header */}
      <div className="h-14 px-4 flex items-center justify-between border-b border-[#e8e8e8]">
        <div className="flex items-center gap-2">
          <Leaf className="h-5 w-5 text-[#23b26d]" />
          <span className="font-bold text-[15px] text-[#002f34]">Admin Panel</span>
        </div>
        <button type="button" className="lg:hidden h-7 w-7 flex items-center justify-center rounded text-[#888] hover:bg-[#f5f5f5] transition-colors" onClick={() => setOpen(false)} aria-label="Close">
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Nav links */}
      <div className="flex-1 py-2 px-2 space-y-0.5 overflow-y-auto">
        {links.filter(l => !l.hidden && (!l.isSuperAdminOnly || user?.isSuperAdmin)).map(l => {
          const Icon = l.icon;
          return (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              onClick={() => setOpen(false)}
              className={({ isActive }) => cx(
                'px-3 py-2.5 rounded flex items-center gap-3 text-[13px] font-medium transition-colors',
                isActive ? 'bg-[#002f34] text-white' : 'text-[#444] hover:bg-[#f5f5f5] hover:text-[#002f34]',
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {l.label}
            </NavLink>
          );
        })}
      </div>

      {/* Logout */}
      <div className="p-2 border-t border-[#f0f0f0]">
        <button
          type="button"
          onClick={async () => {
            setOpen(false);
            await logout();
            pushToast({ type: 'info', title: 'Logged out', message: 'Admin session ended.' });
            navigate('/');
          }}
          className="w-full px-3 py-2.5 rounded flex items-center gap-3 text-[13px] font-semibold text-rose-600 hover:bg-rose-50 transition-colors"
        >
          <LogOut className="h-4 w-4" /> Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f5f5f5] text-[#002f34]">
      {/* Top bar */}
      <div className="sticky top-0 z-50 bg-white border-b border-[#e8e8e8]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-14 flex items-center gap-3">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="lg:hidden h-9 w-9 flex items-center justify-center rounded text-[#444] hover:bg-[#f5f5f5] transition-colors"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="text-[14px] font-bold text-[#002f34]">Relife Admin Dashboard</div>
          <div className="ml-auto text-[12px] text-[#999]">Moderation &amp; monitoring</div>
        </div>
      </div>

      {/* Body */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-5 grid lg:grid-cols-12 gap-5">
        {/* Desktop sidebar */}
        <aside className="hidden lg:block lg:col-span-3 bg-white border border-[#e8e8e8] rounded-lg overflow-hidden self-start sticky top-[72px]">
          <SidebarContent />
        </aside>

        {/* Main content */}
        <main className="lg:col-span-9">
          <div className="page-fade">
            <Outlet />
          </div>
        </main>
      </div>

      {/* Mobile sidebar overlay */}
      {open && (
        <div className="fixed inset-0 z-[80] lg:hidden">
          <button type="button" className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} aria-label="Close" />
          <aside className="absolute left-0 top-0 bottom-0 w-[260px] border-r border-[#e8e8e8] shadow-[4px_0_24px_rgba(0,0,0,0.12)] overflow-hidden">
            <SidebarContent />
          </aside>
        </div>
      )}
    </div>
  );
}
