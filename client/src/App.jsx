import { Navigate, Route, Routes } from 'react-router-dom';
import { AdminRoute } from './components/admin/AdminRoute.jsx';
import { AppLayout } from './components/layout/AppLayout.jsx';
import { ProtectedRoute } from './components/ProtectedRoute.jsx';
import { RoleGate } from './components/RoleGate.jsx';
import AccessDeniedPage from './pages/AccessDeniedPage.jsx';
import AdminAnalyticsPage from './pages/admin/AdminAnalyticsPage.jsx';
import AdminBookingsPage from './pages/admin/AdminBookingsPage.jsx';
import AdminIssuesPage from './pages/admin/AdminIssuesPage.jsx';
import AdminSettingsPage from './pages/admin/AdminSettingsPage.jsx';
import UserManagementPage from './pages/admin/UserManagementPage.jsx';
import BookResourcePage from './pages/BookResourcePage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import IssueTrackerPage from './pages/IssueTrackerPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import SignupPage from './pages/SignupPage.jsx';
import MaintenancePage from './pages/MaintenancePage.jsx';
import MyBookingsPage from './pages/MyBookingsPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import ReportIssuePage from './pages/ReportIssuePage.jsx';
import SettingsPage from './pages/SettingsPage.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />

          <Route element={<RoleGate roles={['student', 'faculty', 'admin']} />}>
            <Route path="/resources" element={<BookResourcePage />} />
            <Route path="/bookings" element={<MyBookingsPage />} />
            <Route path="/report-issue" element={<ReportIssuePage />} />
          </Route>

          <Route element={<RoleGate roles={['faculty', 'maintenance', 'admin']} />}>
            <Route path="/issues" element={<IssueTrackerPage />} />
          </Route>

          <Route element={<RoleGate roles={['maintenance', 'admin']} />}>
            <Route path="/maintenance" element={<MaintenancePage />} />
          </Route>

          <Route element={<AdminRoute />}>
            <Route path="/admin/users" element={<UserManagementPage />} />
            <Route path="/admin/bookings" element={<AdminBookingsPage />} />
            <Route path="/admin/issues" element={<AdminIssuesPage />} />
            <Route path="/admin/analytics" element={<AdminAnalyticsPage />} />
            <Route path="/admin/settings" element={<AdminSettingsPage />} />
          </Route>

          <Route path="/settings" element={<SettingsPage />} />
        </Route>
      </Route>

      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="/access-denied" element={<AccessDeniedPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
