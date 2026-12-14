import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { PublicLayout } from './layouts/PublicLayout';
import { DashboardLayout } from './layouts/DashboardLayout';

// Public pages
import { LandingPage } from './pages/public/LandingPage';
import { AboutPage } from './pages/public/AboutPage';
import { HowItWorksPage } from './pages/public/HowItWorksPage';
import { ContactPage } from './pages/public/ContactPage';

// Auth pages
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { AdminLoginPage } from './pages/auth/AdminLoginPage';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';

// User (Sender / Receiver) pages
import { UserDashboard } from './pages/user/UserDashboard';
import { CreateDeliveryRequestPage } from './pages/user/CreateDeliveryRequestPage';
import { MyRequestsPage } from './pages/user/MyRequestsPage';
import { FindTravellersPage } from './pages/user/FindTravellersPage';
import { DeliveryTrackingPage } from './pages/user/DeliveryTrackingPage';

// Traveller pages
import { TravellerDashboard } from './pages/traveller/TravellerDashboard';
import { PublishJourneyPage } from './pages/traveller/PublishJourneyPage';
import { AvailableRequestsPage } from './pages/traveller/AvailableRequestsPage';
import { MatchingDeliveriesPage } from './pages/traveller/MatchingDeliveriesPage';
import { ActiveDeliveriesPage } from './pages/traveller/ActiveDeliveriesPage';
import { DeliveryHistoryPage } from './pages/traveller/DeliveryHistoryPage';
import { EarningsSummaryPage } from './pages/traveller/EarningsSummaryPage';

// Shared pages
import { DeliveryDetailsPage } from './pages/shared/DeliveryDetailsPage';
import { ProfileVerificationPage } from './pages/shared/ProfileVerificationPage';
import { NotificationsPage } from './pages/shared/NotificationsPage';
import { ReviewsPage } from './pages/shared/ReviewsPage';

// Admin pages
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { UserManagementPage } from './pages/admin/UserManagementPage';
import { TravellerVerificationPage } from './pages/admin/TravellerVerificationPage';
import { DeliveryManagementPage } from './pages/admin/DeliveryManagementPage';
import { ComplaintManagementPage } from './pages/admin/ComplaintManagementPage';
import { ReportsAnalyticsPage } from './pages/admin/ReportsAnalyticsPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<LandingPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/how-it-works" element={<HowItWorksPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/admin/login" element={<AdminLoginPage />} />
          </Route>

          {/* User (Sender / Receiver) Protected Routes */}
          <Route element={<ProtectedRoute allowedRoles={['user']} />}>
            <Route path="/dashboard" element={<DashboardLayout />}>
              <Route index element={<UserDashboard />} />
              <Route path="create-request" element={<CreateDeliveryRequestPage />} />
              <Route path="requests" element={<MyRequestsPage />} />
              <Route path="find-travellers" element={<FindTravellersPage />} />
              <Route path="tracking" element={<DeliveryTrackingPage />} />
              <Route path="notifications" element={<NotificationsPage />} />
              <Route path="reviews" element={<ReviewsPage />} />
              <Route path="profile" element={<ProfileVerificationPage />} />
            </Route>
          </Route>

          {/* Traveller Protected Routes */}
          <Route element={<ProtectedRoute allowedRoles={['traveller']} />}>
            <Route path="/traveller" element={<DashboardLayout />}>
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<TravellerDashboard />} />
              <Route path="publish-journey" element={<PublishJourneyPage />} />
              <Route path="available-requests" element={<AvailableRequestsPage />} />
              <Route path="matching-deliveries" element={<MatchingDeliveriesPage />} />
              <Route path="active-deliveries" element={<ActiveDeliveriesPage />} />
              <Route path="history" element={<DeliveryHistoryPage />} />
              <Route path="earnings" element={<EarningsSummaryPage />} />
              <Route path="notifications" element={<NotificationsPage />} />
              <Route path="reviews" element={<ReviewsPage />} />
              <Route path="profile" element={<ProfileVerificationPage />} />
            </Route>
          </Route>

          {/* Shared Delivery Details Route (Sender, Receiver, Traveller, Admin) */}
          <Route element={<ProtectedRoute allowedRoles={['user', 'traveller', 'admin']} />}>
            <Route path="/deliveries" element={<DashboardLayout />}>
              <Route path=":id" element={<DeliveryDetailsPage />} />
            </Route>
          </Route>

          {/* Admin Protected Routes */}
          <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
            <Route path="/admin" element={<DashboardLayout />}>
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route path="users" element={<UserManagementPage />} />
              <Route path="verifications" element={<TravellerVerificationPage />} />
              <Route path="deliveries" element={<DeliveryManagementPage />} />
              <Route path="complaints" element={<ComplaintManagementPage />} />
              <Route path="analytics" element={<ReportsAnalyticsPage />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
