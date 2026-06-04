import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { HandHeart } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.jsx';

export function DonationsHeader() {
  const { role, ngoStatus } = useAuth();
  const location = useLocation();
  const path = location.pathname;

  const isIncomingActive = path === '/donations' || path === '/donations/';
  const isUrgentActive = path.startsWith('/donations/urgent-requests');
  const isCollectedActive = path.startsWith('/donations/collected');
  const isVolunteerActive = path.startsWith('/donations/volunteer-opportunities');
  const isSuccessActive = path.startsWith('/donations/success-stories');

  return (
    <header className="card bg-[#f0fdf7]/60 p-6 sm:p-8">
      <div className="flex items-center gap-3">
        <div className="h-12 w-12 rounded-lg bg-white border border-[#d0ede0] flex items-center justify-center text-[#23b26d]">
          <HandHeart className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Donations Hub</h1>
          <p className="mt-1 text-sm text-[#444] font-semibold">
            Support your community by donating items or answering NGO requests.
          </p>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3 mt-5">
        {role !== 'ngo' && (
          <>
            <Link
              to="/donations"
              className={`h-10 px-5 inline-flex items-center justify-center gap-2 rounded-md font-bold text-[13px] transition transform hover:scale-[1.02] shadow-sm ${
                isIncomingActive
                  ? "bg-[#23b26d] text-white border border-[#23b26d]"
                  : "border border-[#d0ede0] bg-white text-[#23b26d] hover:bg-[#f0fdf7]"
              }`}
            >
              Donate Item
            </Link>
            <Link
              to="/donations/volunteer-opportunities"
              className={`h-10 px-5 inline-flex items-center justify-center gap-2 rounded-md font-bold text-[13px] transition transform hover:scale-[1.02] shadow-sm ${
                isVolunteerActive
                  ? "bg-sky-500 text-white border border-sky-500"
                  : "border border-sky-200 bg-white text-sky-500 hover:bg-sky-50"
              }`}
            >
              Volunteer Opportunities
            </Link>
            <Link
              to="/donations/success-stories"
              className={`h-10 px-5 inline-flex items-center justify-center gap-2 rounded-md font-bold text-[13px] transition transform hover:scale-[1.02] shadow-sm ${
                isSuccessActive
                  ? "bg-amber-500 text-white border border-amber-500"
                  : "border border-amber-200 bg-white text-amber-600 hover:bg-amber-50"
              }`}
            >
              Impact & Success Stories
            </Link>
          </>
        )}
        {role === 'ngo' && ngoStatus === 'approved' && (
          <>
            <Link
              to="/donations"
              className={`h-10 px-5 inline-flex items-center justify-center gap-2 rounded-md font-bold text-[13px] transition transform hover:scale-[1.02] shadow-sm ${
                isIncomingActive
                  ? "bg-[#23b26d] text-white border border-[#23b26d]"
                  : "border border-[#d0ede0] bg-white text-[#23b26d] hover:bg-[#f0fdf7]"
              }`}
            >
              Incoming Donations
            </Link>
            <Link
              to="/donations/urgent-requests"
              className={`h-10 px-5 inline-flex items-center justify-center gap-2 rounded-md font-bold text-[13px] transition transform hover:scale-[1.02] shadow-sm ${
                isUrgentActive
                  ? "bg-red-600 text-white border border-red-600"
                  : "border border-red-200 bg-white text-red-600 hover:bg-red-50"
              }`}
            >
              Urgent Requests
            </Link>
            <Link
              to="/donations/collected"
              className={`h-10 px-5 inline-flex items-center justify-center gap-2 rounded-md font-bold text-[13px] transition transform hover:scale-[1.02] shadow-sm ${
                isCollectedActive
                  ? "bg-purple-600 text-white border border-purple-600"
                  : "border border-purple-200 bg-white text-purple-600 hover:bg-purple-50"
              }`}
            >
              Donations Collected
            </Link>
            <Link
              to="/donations/volunteer-opportunities"
              className={`h-10 px-5 inline-flex items-center justify-center gap-2 rounded-md font-bold text-[13px] transition transform hover:scale-[1.02] shadow-sm ${
                isVolunteerActive
                  ? "bg-sky-500 text-white border border-sky-500"
                  : "border border-sky-200 bg-white text-sky-500 hover:bg-sky-50"
              }`}
            >
              Volunteer Opportunities
            </Link>
            <Link
              to="/donations/success-stories"
              className={`h-10 px-5 inline-flex items-center justify-center gap-2 rounded-md font-bold text-[13px] transition transform hover:scale-[1.02] shadow-sm ${
                isSuccessActive
                  ? "bg-amber-500 text-white border border-amber-500"
                  : "border border-amber-200 bg-white text-amber-600 hover:bg-amber-50"
              }`}
            >
              Success Stories
            </Link>
          </>
        )}
      </div>
    </header>
  );
}
