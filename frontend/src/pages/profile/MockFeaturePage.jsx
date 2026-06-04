import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import { ArrowLeft, Sparkles } from 'lucide-react';

const PAGE_CONTENT = {
  '/public-profile': {
    title: 'Public Profile',
    desc: 'View how other users see your account in the marketplace.',
    img: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&q=80&w=1200&h=800',
  },
  '/packages': {
    title: 'Buy Discounted Packages',
    desc: 'More Credits, More Savings. Grab Discounted Packages Today!',
    img: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&q=80&w=1200&h=800',
  },
  '/my-ads': {
    title: 'My Ads',
    desc: 'Manage your active listings and track your selling performance.',
    img: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=1200&h=800',
  },
  '/favorites': {
    title: 'Favourites',
    desc: 'Items you selected and saved for later review.',
    img: 'https://images.unsplash.com/photo-1481437156560-3205f6a55735?auto=format&fit=crop&q=80&w=1200&h=800',
  },
  '/my-orders': {
    title: 'My Orders',
    desc: 'Track your recent purchases and delivery status easily.',
    img: 'https://images.unsplash.com/photo-1586880244406-556ebe35f282?auto=format&fit=crop&q=80&w=1200&h=800',
  },
  '/payment-options': {
    title: 'Payment Options',
    desc: 'Manage your saved credit cards and preferred billing methods securely.',
    img: 'https://images.unsplash.com/photo-1563013544-824ae1b704d3?auto=format&fit=crop&q=80&w=1200&h=800',
  },
  '/addresses': {
    title: 'Addresses',
    desc: 'Manage your primary delivery and pickup locations.',
    img: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&q=80&w=1200&h=800',
  },
  '/blog': {
    title: 'dubizzle Blog',
    desc: 'Discover the latest insights, tips, and community news.',
    img: 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&q=80&w=1200&h=800',
  },
  '/help': {
    title: 'Help Center',
    desc: 'Need assistance? We are here to support you securely and quickly.',
    img: 'https://images.unsplash.com/photo-1521791136064-7986c2920216?auto=format&fit=crop&q=80&w=1200&h=800',
  },
  '/settings': {
    title: 'Settings',
    desc: 'Update your system preferences, notifications, and account security.',
    img: 'https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?auto=format&fit=crop&q=80&w=1200&h=800',
  }
};

const DEFAULT_CONTENT = {
  title: 'Feature Coming Soon',
  desc: 'This module is currently being finalized.',
  img: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=1200&h=800',
};

export function MockFeaturePage() {
  const location = useLocation();
  const content = PAGE_CONTENT[location.pathname] || DEFAULT_CONTENT;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <Link to="/" className="inline-flex items-center gap-2 text-sm font-semibold text-[#23b26d] hover:underline transition pl-2">
        <ArrowLeft className="h-4 w-4" /> Back to Dashboard
      </Link>
      
      <div className="rounded-md border border-[#e8e8e8] bg-white shadow-sm overflow-hidden">
        <div className="relative h-[250px] sm:h-[350px] w-full">
          <img src={content.img} alt={content.title} className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#002f34]/80 via-[#002f34]/30 to-transparent" />
          <div className="absolute bottom-0 left-0 p-6 sm:p-10 w-full">
            <div className="inline-flex items-center gap-2 rounded-md bg-white/10 border border-white/20 px-3 py-1 text-xs font-semibold text-white w-max mb-3">
              <Sparkles className="h-4 w-4" />
              Relife Premium Modules
            </div>
            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-white mb-2 leading-tight">
              {content.title}
            </h1>
            <p className="text-slate-200 text-base sm:text-lg max-w-2xl">
              {content.desc}
            </p>
          </div>
        </div>

        <div className="p-6 sm:p-10 text-center py-20">
          <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-[#f0fdf7] text-[#23b26d] mb-4 shadow-sm border border-[#e8e8e8]">
            <Sparkles className="h-8 w-8" />
          </div>
          <h2 className="text-xl font-bold text-[#002f34] mb-2">You're early!</h2>
          <p className="text-[#6e6e6e] max-w-md mx-auto">
            This module is successfully integrated into the platform routing tree. The heavy internal logic layers will be shipped in a future feature branch.
          </p>
        </div>
      </div>
    </div>
  );
}
