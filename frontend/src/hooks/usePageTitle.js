import { useEffect } from 'react';

const titles = [
  ['/', 'Relife – Eco Marketplace & Circular Economy'],
  ['/search', 'Search – Relife'],
  ['/post', 'Post Ad – Relife'],
  ['/favorites', 'Favorites – Relife'],
  ['/messages', 'Messages – Relife'],
  ['/donations', 'Donations – Relife'],
  ['/smart-bins', 'Smart Bins – Relife'],
  ['/admin', 'Admin – Relife'],
  ['/login', 'Login – Relife'],
  ['/register', 'Register – Relife'],
  ['/blog', 'Relife Blog – Eco & Circular Economy News'],
  ['/contact', 'Contact Us – Relife'],
  ['/businesses', 'Relife for Businesses – Corporate Sustainability'],
];

function bestTitle(pathname) {
  for (const [prefix, title] of titles) {
    if (pathname === prefix || pathname.startsWith(prefix + '/')) return title;
  }
  return 'Relife';
}

export function usePageTitle(pathname) {
  useEffect(() => {
    document.title = bestTitle(pathname);
  }, [pathname]);
}

