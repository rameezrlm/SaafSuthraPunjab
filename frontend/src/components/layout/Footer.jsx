import React from 'react';
import { Link } from 'react-router-dom';
import { Twitter, Facebook, Youtube, Instagram, ChevronUp, Leaf } from 'lucide-react';

export function Footer() {
  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  return (
    <footer className="mt-10 border-t border-[#e8e8e8] bg-white">

      {/* ── App Download Banner ── */}
      <div className="border-b border-[#f0f0f0] py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center gap-8">
          <div className="hidden md:block shrink-0">
            <img
              src="https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&q=80&w=480&h=320"
              alt="Mobile app"
              className="h-36 object-cover opacity-80 mix-blend-multiply"
            />
          </div>
          <div className="flex-1">
            <h2 className="text-[24px] font-bold text-[#002f34] tracking-tight leading-tight">
              Find great deals on the go.
            </h2>
            <p className="mt-1 text-[14px] text-[#6e6e6e]">Download the Relife app — free on all platforms.</p>
          </div>
          <div className="flex flex-col gap-3 sm:border-l sm:border-[#e8e8e8] sm:pl-8">
            <p className="text-[11px] font-bold text-[#002f34] uppercase tracking-wider">Download app</p>
            <div className="flex flex-wrap gap-2">
              {['App Store', 'Google Play', 'AppGallery'].map((label) => (
                <button
                  key={label}
                  className="h-9 px-4 rounded border border-[#002f34] text-[#002f34] text-[12px] font-semibold hover:bg-[#002f34] hover:text-white transition-colors"
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── Footer Links ── */}
      <div className="py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-[13px] text-[#6e6e6e] leading-relaxed mb-6 max-w-2xl">
            Relife is Pakistan's trusted platform for peer-to-peer trading, community marketplace, and NGO donations. Empowering users to buy, sell, and support verified charitable organizations.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="text-[12px] font-bold text-[#002f34] uppercase tracking-wider mb-3">About Us</h4>
              <ul className="space-y-2">
                {[
                  { to: '/blog',       label: 'Relife Blog'          },
                  { to: '/contact',    label: 'Contact Us'            },
                  { to: '/businesses', label: 'Relife for Businesses' },
                ].map(({ to, label }) => (
                  <li key={to}>
                    <Link to={to} className="text-[13px] text-[#6e6e6e] hover:text-[#002f34] transition-colors">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-[12px] font-bold text-[#002f34] uppercase tracking-wider mb-3">Follow Us</h4>
              <div className="flex gap-2 mb-6">
                {[
                  { Icon: Twitter,   label: 'Twitter'   },
                  { Icon: Facebook,  label: 'Facebook'  },
                  { Icon: Youtube,   label: 'YouTube'   },
                  { Icon: Instagram, label: 'Instagram' },
                ].map(({ Icon, label }) => (
                  <a
                    key={label}
                    href="#"
                    aria-label={label}
                    className="h-8 w-8 border border-[#e8e8e8] rounded flex items-center justify-center text-[#888] hover:border-[#002f34] hover:text-[#002f34] transition-colors"
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </a>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-6 pt-5 border-t border-[#f0f0f0] flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Leaf className="h-4 w-4 text-[#23b26d]" />
              <span className="text-[12px] text-[#999]">© 2005–2026 Relife. All rights reserved.</span>
            </div>
            <button
              onClick={scrollToTop}
              className="flex items-center gap-1 text-[12px] font-semibold text-[#444] border border-[#e8e8e8] rounded px-3 py-1.5 hover:bg-[#f5f5f5] transition-colors"
            >
              <ChevronUp className="h-3.5 w-3.5" /> Back to top
            </button>
          </div>
        </div>
      </div>

      {/* ── Bottom bar ── */}
      <div className="bg-[#002f34] py-4">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-[12px] text-white/70 text-center">
            Classifieds in Pakistan · Relife © 2026
          </p>
        </div>
      </div>
    </footer>
  );
}
