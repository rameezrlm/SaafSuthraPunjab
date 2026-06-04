import React from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AppLayout } from '../components/layout/AppLayout.jsx';
import { RequireAuth } from '../components/auth/RequireAuth.jsx';
import { RequireRole } from '../components/auth/RequireRole.jsx';

import { HomePage } from '../pages/marketplace/HomePage.jsx';
import { SearchPage } from '../pages/marketplace/SearchPage.jsx';
import { ProductDetailsPage } from '../pages/marketplace/ProductDetailsPage.jsx';
import { PostAdPage } from '../pages/marketplace/PostAdPage.jsx';
import { FavoritesPage } from '../pages/marketplace/FavoritesPage.jsx';
import { MessagesPage } from '../pages/social/MessagesPage.jsx';
import { AboutUsPage } from '../pages/social/AboutUsPage.jsx';
import { OffersPage } from '../pages/social/OffersPage.jsx';

import { LoginPage } from '../pages/auth/LoginPage.jsx';
import { SignupPage } from '../pages/auth/SignupPage.jsx';
import { OtpPage } from '../pages/auth/OtpPage.jsx';
import { ForgotPasswordPage } from '../pages/auth/ForgotPasswordPage.jsx';
import { ResetPasswordPage } from '../pages/auth/ResetPasswordPage.jsx';
import { GoogleAuthCallbackPage } from '../pages/auth/GoogleAuthCallbackPage.jsx';
import { MockFeaturePage } from '../pages/profile/MockFeaturePage.jsx';
import { MyAdsPage } from '../pages/profile/MyAdsPage.jsx';
import { MyOrdersPage } from '../pages/profile/MyOrdersPage.jsx';
import { PublicProfilePage } from '../pages/profile/PublicProfilePage.jsx';
import { EditProfilePage } from '../pages/profile/EditProfilePage.jsx';
import { SettingsPage } from '../pages/profile/SettingsPage.jsx';
import { HelpCenterPage } from '../pages/social/HelpCenterPage.jsx';

import { UpdateProfilePage } from '../pages/profile/UpdateProfilePage.jsx';
import { NgoProfileSetupPage } from '../pages/profile/NgoProfileSetupPage.jsx';

import { DonationListingsPage } from '../pages/donations/DonationListingsPage.jsx';
import { DonationDetailsPage } from '../pages/donations/DonationDetailsPage.jsx';
import { UrgentRequestsPanel } from '../pages/donations/UrgentRequestsPanel.jsx';
import { VolunteerOpportunitiesPanel } from '../pages/donations/VolunteerOpportunitiesPanel.jsx';
import { SuccessStoriesPage } from '../pages/donations/SuccessStoriesPage.jsx';
import { DonationsCollectedPage } from '../pages/donations/DonationsCollectedPage.jsx';

import { AdminLayout } from '../pages/admin/AdminLayout.jsx';
import { AdminOverviewPage } from '../pages/admin/AdminOverviewPage.jsx';
import { AdminUsersPage } from '../pages/admin/AdminUsersPage.jsx';
import { AdminManagementPage } from '../pages/admin/AdminManagementPage.jsx';
import { AdminListingsPage } from '../pages/admin/AdminListingsPage.jsx';
import { AdminCategoriesPage } from '../pages/admin/AdminCategoriesPage.jsx';
import { AdminBroadcastPage } from '../pages/admin/AdminBroadcastPage.jsx';
import { AdminNGOsPage } from '../pages/admin/AdminNGOsPage.jsx';
import { AdminReviewsPage } from '../pages/admin/AdminReviewsPage.jsx';
import { AdminReportsPage } from '../pages/admin/AdminReportsPage.jsx';
import { AdminSliderPage } from '../pages/admin/AdminSliderPage.jsx';

import { SmartBinsListPage } from '../pages/smartbins/SmartBinsListPage.jsx';
import { SmartBinDetailsPage } from '../pages/smartbins/SmartBinDetailsPage.jsx';

import { NotFoundPage } from '../pages/NotFoundPage.jsx';
import { BlogPage } from '../pages/BlogPage.jsx';
import { ContactPage } from '../pages/ContactPage.jsx';
import { BusinessesPage } from '../pages/BusinessesPage.jsx';
import { usePageTitle } from '../hooks/usePageTitle.js';

function PageTitleBridge() {
  const location = useLocation();
  usePageTitle(location.pathname);
  
  React.useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [location.pathname]);

  return null;
}

export function AppRoutes() {
  return (
    <>
      <PageTitleBridge />
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<HomePage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/product/:productId" element={<ProductDetailsPage />} />
          <Route path="/about" element={<AboutUsPage />} />
          <Route path="/blog" element={<BlogPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/businesses" element={<BusinessesPage />} />

          <Route
            path="/post"
            element={
              <RequireAuth>
                <PostAdPage />
              </RequireAuth>
            }
          />
          <Route
            path="/favorites"
            element={
              <RequireAuth>
                <FavoritesPage />
              </RequireAuth>
            }
          />
          <Route
            path="/messages"
            element={
              <RequireAuth>
                <MessagesPage />
              </RequireAuth>
            }
          />
          <Route
            path="/offers"
            element={
              <RequireAuth>
                <OffersPage />
              </RequireAuth>
            }
          />
          <Route
            path="/profile"
            element={
              <RequireAuth>
                <UpdateProfilePage />
              </RequireAuth>
            }
          />
          <Route
            path="/ngo/setup"
            element={
              <RequireAuth>
                <RequireRole allow={['ngo']}>
                  <NgoProfileSetupPage />
                </RequireRole>
              </RequireAuth>
            }
          />

          <Route path="/donations" element={<DonationListingsPage />} />
          <Route path="/donations/urgent-requests" element={<UrgentRequestsPanel />} />
          <Route path="/donations/collected" element={<DonationsCollectedPage />} />
          <Route path="/donations/volunteer-opportunities" element={<VolunteerOpportunitiesPanel />} />
          <Route path="/donations/success-stories" element={<SuccessStoriesPage />} />
          <Route path="/donations/:donationId" element={<DonationDetailsPage />} />

          <Route path="/login" element={<LoginPage />} />
          <Route path="/user-login" element={<Navigate to="/login" replace />} />
          <Route path="/register" element={<SignupPage />} />
          <Route path="/otp" element={<OtpPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/google-callback" element={<GoogleAuthCallbackPage />} />
          
          <Route path="/public-profile" element={<PublicProfilePage />} />
          <Route path="/packages" element={<MockFeaturePage />} />
          <Route path="/my-ads" element={<MyAdsPage />} />
          <Route path="/favorites" element={<MockFeaturePage />} />
          <Route path="/my-orders" element={<MyOrdersPage />} />
          <Route path="/addresses" element={<MockFeaturePage />} />
          <Route path="/help" element={<HelpCenterPage />} />
          <Route
            path="/settings"
            element={
              <RequireAuth>
                <SettingsPage />
              </RequireAuth>
            }
          />
          <Route
            path="/edit-profile"
            element={
              <RequireAuth>
                <EditProfilePage />
              </RequireAuth>
            }
          />
        </Route>



        <Route
          path="/admin"
          element={
            <RequireAuth>
              <RequireRole allow={['admin']}>
                <AdminLayout />
              </RequireRole>
            </RequireAuth>
          }
        >
           <Route index element={<AdminOverviewPage />} />
          <Route path="users" element={<AdminUsersPage />} />
          <Route path="admins" element={<AdminManagementPage />} />
          <Route path="listings" element={<AdminListingsPage />} />
          <Route path="categories" element={<AdminCategoriesPage />} />
          <Route path="broadcast" element={<AdminBroadcastPage />} />
          <Route path="ngos" element={<AdminNGOsPage />} />
          <Route path="reviews" element={<AdminReviewsPage />} />
          <Route path="reports" element={<AdminReportsPage />} />
          <Route path="sliders" element={<AdminSliderPage />} />
          <Route path="smart-bins" element={<SmartBinsListPage />} />
          <Route path="smart-bins/:binId" element={<SmartBinDetailsPage />} />
        </Route>

        <Route path="/home" element={<Navigate to="/" replace />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  );
}

