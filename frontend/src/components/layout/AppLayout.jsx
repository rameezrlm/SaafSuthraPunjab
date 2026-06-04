import React from 'react';
import { Outlet, useLocation, Navigate } from 'react-router-dom';
import { Navbar } from './Navbar.jsx';
import { Footer } from './Footer.jsx';
import { AIChatbotWidget } from '../ui/AIChatbotWidget.jsx';
import { useAuth } from '../../contexts/AuthContext.jsx';

export function AppLayout() {
  const { role, isAuthenticated, ngoProfileComplete, logout } = useAuth();
  const location = useLocation();

  const hideFooterRoutes = ['/login', '/register', '/admin/login', '/otp', '/forgot-password', '/messages'];
  const hideFooter = hideFooterRoutes.includes(location.pathname);
  const isNgo = role === 'ngo' && isAuthenticated;

  React.useEffect(() => {
    if (role === 'admin' && isAuthenticated) logout();
  }, [role, isAuthenticated, logout]);

  if (isNgo && !ngoProfileComplete && location.pathname !== '/ngo/setup') {
    return <Navigate to="/ngo/setup" replace />;
  }

  const isMessagesPage = location.pathname === '/messages';

  return (
    <div className="min-h-screen text-[#002f34] flex flex-col bg-[#f5f5f5]">
      <Navbar />

      <div className="flex-1 flex flex-col">
        {isMessagesPage ? (
          <div className="flex-1 flex flex-col w-full h-full min-h-0">
            <Outlet />
          </div>
        ) : (
          <main className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 pt-5 pb-16 flex-1">
            <div key={location.pathname} className="page-fade">
              <Outlet />
            </div>
          </main>
        )}
      </div>

      {!hideFooter && <Footer />}
      {location.pathname === '/' && <AIChatbotWidget />}
    </div>
  );
}
