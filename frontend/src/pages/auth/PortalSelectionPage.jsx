import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, Users, Leaf, ArrowRight } from 'lucide-react';

function cx(...xs) {
  return xs.filter(Boolean).join(' ');
}

export function PortalSelectionPage() {
  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-[#fafafa] p-4">
      {/* Background ambient glow */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-emerald-400/20 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-teal-400/20 blur-[120px] pointer-events-none" />

      <div className="max-w-4xl w-full z-10 relative">
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-white shadow-[0_1px_3px_rgba(0,0,0,0.08)] mb-6 border border-[#f0f0f0]">
            <Leaf className="h-8 w-8 text-[#23b26d]" />
          </div>
          <h1 className="text-4xl sm:text-5xl font-black text-[#002f34] tracking-tight mb-4">
            Welcome to Relife
          </h1>
          <p className="text-lg text-[#6e6e6e] font-medium max-w-xl mx-auto">
            Choose your portal to proceed. Whether you are managing the platform or participating in our green economy, your journey starts here.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 sm:gap-8 max-w-3xl mx-auto">
          {/* User / NGO Portal Card */}
          <Link
            to="/user-login"
            className="group relative bg-white  border border-white/60 rounded-lg p-8 shadow-[0_1px_3px_rgba(0,0,0,0.08)] hover:shadow-[0_4px_12px_rgba(0,0,0,0.10)] transition-all duration-500 overflow-hidden flex flex-col items-center text-center hover:-translate-y-2"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 to-teal-50 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            
            <div className="relative z-10">
              <div className="h-20 w-20 mx-auto rounded-md bg-[#d0ede0]/80 text-[#23b26d] flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-500">
                <Users className="h-10 w-10" />
              </div>
              <h2 className="text-2xl font-bold text-[#002f34] mb-3">
                User & NGO Portal
              </h2>
              <p className="text-[#6e6e6e] font-medium mb-8 leading-relaxed">
                Buy, sell, donate, or manage your NGO activities. Join our community to make a sustainable impact.
              </p>
              
              <div className="inline-flex items-center gap-2 text-[#23b26d] font-bold text-[15px] group-hover:gap-4 transition-all duration-300">
                Enter Portal <ArrowRight className="h-4 w-4" />
              </div>
            </div>
          </Link>

          {/* Admin Portal Card */}
          <Link
            to="/admin/login"
            className="group relative bg-white  border border-white/60 rounded-lg p-8 shadow-[0_1px_3px_rgba(0,0,0,0.08)] hover:shadow-[0_4px_12px_rgba(0,0,0,0.10)] transition-all duration-500 overflow-hidden flex flex-col items-center text-center hover:-translate-y-2"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-slate-900 to-emerald-950 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            
            <div className="relative z-10 group-hover:text-white transition-colors duration-500">
              <div className="h-20 w-20 mx-auto rounded-md bg-[#f5f5f5] text-[#444] group-hover:bg-white/10 group-hover:text-emerald-400 flex items-center justify-center mb-6 group-hover:scale-110 transition-all duration-500">
                <ShieldAlert className="h-10 w-10" />
              </div>
              <h2 className="text-2xl font-bold text-[#002f34] group-hover:text-white mb-3 transition-colors duration-500">
                Admin Portal
              </h2>
              <p className="text-[#6e6e6e] group-hover:text-slate-300 font-medium mb-8 leading-relaxed transition-colors duration-500">
                Restricted access for platform administrators. Manage users, listings, and monitor platform health.
              </p>
              
              <div className="inline-flex items-center gap-2 text-[#444] group-hover:text-emerald-400 font-bold text-[15px] group-hover:gap-4 transition-all duration-300">
                Enter Admin <ArrowRight className="h-4 w-4" />
              </div>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
