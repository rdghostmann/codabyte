/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { Toaster } from 'sonner';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider, getHomeRouteForRole, useAuth } from './context/AuthContext';
import type { UserRole } from './types';

import { HomePage } from './pages/public/HomePage';
import {
  AboutPage,
  ContactPage,
  LegalPage,
  ProjectDetailPage,
  ProjectsPage,
  ServiceDetailPage,
} from './pages/public/PublicSubpages';
import {
  DeveloperPublicProfilePage,
  InsightDetailPage,
  InsightsPage,
  TeamPage,
} from './pages/public/InsightsAndProfilePages';
import {
  AcceptInvitePage,
  ForgotPasswordPage,
  LoginPage,
  RegisterPage,
} from './pages/auth/AuthPages';
import { AdminOverviewPage, AdminUsersPage } from './pages/admin/AdminOverviewAndUsers';
import {
  AdminMilestonesPage,
  AdminProjectDetailPage,
  AdminProjectsPage,
  AdminReportsPage,
} from './pages/admin/AdminProjects';
import {
  AdminBlogPage,
  AdminInquiriesPage,
  AdminSecurityPage,
  AdminServicesPage,
  AdminSettingsPage,
  AdminTestimonialsPage,
} from './pages/admin/AdminCmsAndSettings';
import {
  InvestorDashboardPage,
  InvestorMessagesPage,
  InvestorProfilePage,
  InvestorProjectDetailPage,
  InvestorProjectsPage,
  InvestorReportsPage,
  InvestorSettingsPage,
} from './pages/investor/InvestorPortal';
import {
  DeveloperDashboardPage,
  DeveloperPortfolioEditorPage,
  DeveloperPortfolioListPage,
  DeveloperProfileEditorPage,
  DeveloperProjectDetailPage,
  DeveloperProjectsPage,
  DeveloperSettingsPage,
} from './pages/developer/DeveloperPortal';

function ProtectedRoute({
  allowedRoles,
  children,
}: {
  allowedRoles: UserRole[];
  children: React.ReactNode;
}) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F5F8FC] dark:bg-[#071426] text-xs font-mono text-[#526477] dark:text-[#A8B8CC]">
        Verifying session...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    return <Navigate to={getHomeRouteForRole(user.role)} replace />;
  }

  return <>{children}</>;
}

const ADMIN_ROLES: UserRole[] = ['super_admin', 'admin'];
const INVESTOR_ROLES: UserRole[] = ['investor', 'super_admin', 'admin'];
const DEVELOPER_ROLES: UserRole[] = ['developer', 'team_member', 'super_admin', 'admin'];

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <AuthProvider>
          <BrowserRouter>
            <Toaster position="top-right" richColors />
            <Routes>
              {/* Public Marketing & Knowledge Routes */}
              <Route path="/" element={<HomePage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/services/:slug" element={<ServiceDetailPage />} />
              <Route path="/projects" element={<ProjectsPage />} />
              <Route path="/projects/:slug" element={<ProjectDetailPage />} />
              <Route path="/team" element={<TeamPage />} />
              <Route path="/developers/:username" element={<DeveloperPublicProfilePage />} />
              <Route path="/insights" element={<InsightsPage />} />
              <Route path="/insights/:slug" element={<InsightDetailPage />} />
              <Route path="/blog" element={<InsightsPage />} />
              <Route path="/blog/:slug" element={<InsightDetailPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/privacy" element={<LegalPage type="privacy" />} />
              <Route path="/terms" element={<LegalPage type="terms" />} />

              {/* Authentication Routes */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/dashboard/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/invite/accept" element={<AcceptInvitePage />} />

              {/* Super Admin / Admin Routes */}
              <Route path="/dashboard" element={<ProtectedRoute allowedRoles={ADMIN_ROLES}><AdminOverviewPage /></ProtectedRoute>} />
              <Route path="/dashboard/users" element={<ProtectedRoute allowedRoles={ADMIN_ROLES}><AdminUsersPage /></ProtectedRoute>} />
              <Route path="/dashboard/investors" element={<ProtectedRoute allowedRoles={ADMIN_ROLES}><AdminUsersPage filterRole="investor" /></ProtectedRoute>} />
              <Route path="/dashboard/developers" element={<ProtectedRoute allowedRoles={ADMIN_ROLES}><AdminUsersPage filterRole="developer" /></ProtectedRoute>} />
              <Route path="/dashboard/projects" element={<ProtectedRoute allowedRoles={ADMIN_ROLES}><AdminProjectsPage /></ProtectedRoute>} />
              <Route path="/dashboard/projects/:id" element={<ProtectedRoute allowedRoles={ADMIN_ROLES}><AdminProjectDetailPage /></ProtectedRoute>} />
              <Route path="/dashboard/milestones" element={<ProtectedRoute allowedRoles={ADMIN_ROLES}><AdminMilestonesPage /></ProtectedRoute>} />
              <Route path="/dashboard/reports" element={<ProtectedRoute allowedRoles={ADMIN_ROLES}><AdminReportsPage /></ProtectedRoute>} />
              <Route path="/dashboard/blog" element={<ProtectedRoute allowedRoles={ADMIN_ROLES}><AdminBlogPage /></ProtectedRoute>} />
              <Route path="/dashboard/services" element={<ProtectedRoute allowedRoles={ADMIN_ROLES}><AdminServicesPage /></ProtectedRoute>} />
              <Route path="/dashboard/testimonials" element={<ProtectedRoute allowedRoles={ADMIN_ROLES}><AdminTestimonialsPage /></ProtectedRoute>} />
              <Route path="/dashboard/inquiries" element={<ProtectedRoute allowedRoles={ADMIN_ROLES}><AdminInquiriesPage /></ProtectedRoute>} />
              <Route path="/dashboard/settings" element={<ProtectedRoute allowedRoles={ADMIN_ROLES}><AdminSettingsPage /></ProtectedRoute>} />
              <Route path="/dashboard/security" element={<ProtectedRoute allowedRoles={ADMIN_ROLES}><AdminSecurityPage /></ProtectedRoute>} />

              {/* Investor / Sponsor Portal Routes */}
              <Route path="/investor/dashboard" element={<ProtectedRoute allowedRoles={INVESTOR_ROLES}><InvestorDashboardPage /></ProtectedRoute>} />
              <Route path="/investor/projects" element={<ProtectedRoute allowedRoles={INVESTOR_ROLES}><InvestorProjectsPage /></ProtectedRoute>} />
              <Route path="/investor/projects/:id" element={<ProtectedRoute allowedRoles={INVESTOR_ROLES}><InvestorProjectDetailPage /></ProtectedRoute>} />
              <Route path="/investor/reports" element={<ProtectedRoute allowedRoles={INVESTOR_ROLES}><InvestorReportsPage /></ProtectedRoute>} />
              <Route path="/investor/messages" element={<ProtectedRoute allowedRoles={INVESTOR_ROLES}><InvestorMessagesPage /></ProtectedRoute>} />
              <Route path="/investor/profile" element={<ProtectedRoute allowedRoles={INVESTOR_ROLES}><InvestorProfilePage /></ProtectedRoute>} />
              <Route path="/investor/settings" element={<ProtectedRoute allowedRoles={INVESTOR_ROLES}><InvestorSettingsPage /></ProtectedRoute>} />

              {/* Developer / Programmer Portal Routes */}
              <Route path="/developer/dashboard" element={<ProtectedRoute allowedRoles={DEVELOPER_ROLES}><DeveloperDashboardPage /></ProtectedRoute>} />
              <Route path="/developer/projects" element={<ProtectedRoute allowedRoles={DEVELOPER_ROLES}><DeveloperProjectsPage /></ProtectedRoute>} />
              <Route path="/developer/projects/:id" element={<ProtectedRoute allowedRoles={DEVELOPER_ROLES}><DeveloperProjectDetailPage /></ProtectedRoute>} />
              <Route path="/developer/portfolio" element={<ProtectedRoute allowedRoles={DEVELOPER_ROLES}><DeveloperPortfolioListPage /></ProtectedRoute>} />
              <Route path="/developer/portfolio/new" element={<ProtectedRoute allowedRoles={DEVELOPER_ROLES}><DeveloperPortfolioEditorPage /></ProtectedRoute>} />
              <Route path="/developer/portfolio/:id/edit" element={<ProtectedRoute allowedRoles={DEVELOPER_ROLES}><DeveloperPortfolioEditorPage /></ProtectedRoute>} />
              <Route path="/developer/profile" element={<ProtectedRoute allowedRoles={DEVELOPER_ROLES}><DeveloperProfileEditorPage /></ProtectedRoute>} />
              <Route path="/developer/settings" element={<ProtectedRoute allowedRoles={DEVELOPER_ROLES}><DeveloperSettingsPage /></ProtectedRoute>} />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </ThemeProvider>
    </MotionConfig>
  );
}
