import React, { Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import ProtectedRoute from './components/auth/ProtectedRoute';
import LoadingSpinner from './components/common/LoadingSpinner';

// Public Pages
import LandingPage from './pages/public/LandingPage';
import PropertiesPage from './pages/public/PropertiesPage';
import PropertyDetailPage from './pages/public/PropertyDetailPage';
import ContactPage from './pages/public/ContactPage';

// Auth Pages
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import VerifyOtpPage from './pages/auth/VerifyOtpPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';
import ResetPasswordPage from './pages/auth/ResetPasswordPage';

// User Dashboard Pages
import UserDashboard from './pages/user/UserDashboard';
import UserProfile from './pages/user/UserProfile';
import UserBookings from './pages/user/UserBookings';
import UserPayments from './pages/user/UserPayments';
import UserWishlist from './pages/user/UserWishlist';
import UserReviews from './pages/user/UserReviews';
import UserNotifications from './pages/user/UserNotifications';

// Host Dashboard Pages
import HostDashboard from './pages/host/HostDashboard';
import HostProperties from './pages/host/HostProperties';
import HostPropertyForm from './pages/host/HostPropertyForm';
import HostBookings from './pages/host/HostBookings';
import HostReviews from './pages/host/HostReviews';

// Admin Dashboard Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers from './pages/admin/AdminUsers';
import AdminProperties from './pages/admin/AdminProperties';
import AdminBookings from './pages/admin/AdminBookings';
import AdminReports from './pages/admin/AdminReports';
import AdminCategories from './pages/admin/AdminCategories';
import AdminReviews from './pages/admin/AdminReviews';
import AdminMessages from './pages/admin/AdminMessages';

function App() {
  return (
    <Router>
      <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: { borderRadius: '10px', padding: '12px 16px', fontSize: '14px' },
            success: { style: { background: '#f0fdf4', color: '#166534', border: '1px solid #bbf7d0' } },
            error: { style: { background: '#fef2f2', color: '#991b1b', border: '1px solid #fecaca' } },
          }}
        />
        <Suspense fallback={<LoadingSpinner fullScreen />}>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/properties" element={<PropertiesPage />} />
            <Route path="/properties/:id" element={<PropertyDetailPage />} />
            <Route path="/contact" element={<ContactPage />} />

            {/* Auth Routes */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/verify-otp" element={<VerifyOtpPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />

            {/* User Dashboard */}
            <Route path="/dashboard" element={<ProtectedRoute role="ROLE_USER"><UserDashboard /></ProtectedRoute>} />
            <Route path="/dashboard/profile" element={<ProtectedRoute role="ROLE_USER"><UserProfile /></ProtectedRoute>} />
            <Route path="/dashboard/bookings" element={<ProtectedRoute role="ROLE_USER"><UserBookings /></ProtectedRoute>} />
            <Route path="/dashboard/payments" element={<ProtectedRoute role="ROLE_USER"><UserPayments /></ProtectedRoute>} />
            <Route path="/dashboard/wishlist" element={<ProtectedRoute role="ROLE_USER"><UserWishlist /></ProtectedRoute>} />
            <Route path="/dashboard/reviews" element={<ProtectedRoute role="ROLE_USER"><UserReviews /></ProtectedRoute>} />
            <Route path="/dashboard/notifications" element={<ProtectedRoute role="ROLE_USER"><UserNotifications /></ProtectedRoute>} />

            {/* Host Dashboard */}
            <Route path="/host" element={<ProtectedRoute role="ROLE_HOST"><HostDashboard /></ProtectedRoute>} />
            <Route path="/host/properties" element={<ProtectedRoute role="ROLE_HOST"><HostProperties /></ProtectedRoute>} />
            <Route path="/host/properties/new" element={<ProtectedRoute role="ROLE_HOST"><HostPropertyForm /></ProtectedRoute>} />
            <Route path="/host/properties/:id/edit" element={<ProtectedRoute role="ROLE_HOST"><HostPropertyForm /></ProtectedRoute>} />
            <Route path="/host/bookings" element={<ProtectedRoute role="ROLE_HOST"><HostBookings /></ProtectedRoute>} />
            <Route path="/host/reviews" element={<ProtectedRoute role="ROLE_HOST"><HostReviews /></ProtectedRoute>} />
            <Route path="/host/notifications" element={<ProtectedRoute role="ROLE_HOST"><UserNotifications /></ProtectedRoute>} />

            {/* Admin Dashboard */}
            <Route path="/admin" element={<ProtectedRoute role="ROLE_ADMIN"><AdminDashboard /></ProtectedRoute>} />
            <Route path="/admin/users" element={<ProtectedRoute role="ROLE_ADMIN"><AdminUsers /></ProtectedRoute>} />
            <Route path="/admin/properties" element={<ProtectedRoute role="ROLE_ADMIN"><AdminProperties /></ProtectedRoute>} />
            <Route path="/admin/bookings" element={<ProtectedRoute role="ROLE_ADMIN"><AdminBookings /></ProtectedRoute>} />
            <Route path="/admin/reports" element={<ProtectedRoute role="ROLE_ADMIN"><AdminReports /></ProtectedRoute>} />
            <Route path="/admin/categories" element={<ProtectedRoute role="ROLE_ADMIN"><AdminCategories /></ProtectedRoute>} />
            <Route path="/admin/reviews" element={<ProtectedRoute role="ROLE_ADMIN"><AdminReviews /></ProtectedRoute>} />
            <Route path="/admin/messages" element={<ProtectedRoute role="ROLE_ADMIN"><AdminMessages /></ProtectedRoute>} />
            <Route path="/admin/notifications" element={<ProtectedRoute role="ROLE_ADMIN"><UserNotifications /></ProtectedRoute>} />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </Router>
  );
}

export default App;
