import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  Briefcase,
  CheckCheck,
  ChevronRight,
  Code2,
  FileText,
  FolderKanban,
  Globe,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Milestone,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  Shield,
  Sparkles,
  Sun,
  UserCheck,
  Users,
  X,
  Inbox,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { CodaByteLogo } from '../shared/Common';
import type { NotificationItem } from '../../types';

interface PortalLayoutProps {
  children: React.ReactNode;
  breadcrumbs?: { label: string; to?: string }[];
  actions?: React.ReactNode;
}

const SIDEBAR_COLLAPSE_KEY = 'CodaByte-sidebar-collapsed';

export function PortalLayout({ children, breadcrumbs = [], actions }: PortalLayoutProps) {
  const { user, logout, apiFetch, unreadNotifications, setUnreadNotifications } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.localStorage.getItem(SIDEBAR_COLLAPSE_KEY) === 'true';
  });
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev;
      window.localStorage.setItem(SIDEBAR_COLLAPSE_KEY, String(next));
      return next;
    });
  };

  const loadNotifications = async () => {
    try {
      const data = await apiFetch<{ notifications: NotificationItem[] }>('/api/notifications');
      setNotifications(data.notifications);
      setUnreadNotifications(data.notifications.filter((n) => !n.is_read).length);
    } catch {
      // ignore transient notification errors
    }
  };

  useEffect(() => {
    if (user) loadNotifications();
  }, [user, location.pathname]);

  const markRead = async (id: string, link?: string) => {
    await apiFetch(`/api/notifications/${id}/read`, { method: 'PATCH' });
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, is_read: 1 } : n)));
    setUnreadNotifications((c) => Math.max(0, c - 1));
    setNotifOpen(false);
    if (link) navigate(link);
  };

  const markAllRead = async () => {
    await apiFetch('/api/notifications/read-all', { method: 'POST' });
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: 1 })));
    setUnreadNotifications(0);
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const role = user?.role || 'developer';

  const adminNav = [
    { label: 'Overview', to: '/dashboard', icon: LayoutDashboard },
    { label: 'Projects', to: '/dashboard/projects', icon: FolderKanban },
    { label: 'Milestones', to: '/dashboard/milestones', icon: Milestone },
    { label: 'Reports', to: '/dashboard/reports', icon: FileText },
    { label: 'Users & Roles', to: '/dashboard/users', icon: Users },
    { label: 'Investors', to: '/dashboard/investors', icon: Briefcase },
    { label: 'Developers', to: '/dashboard/developers', icon: Code2 },
    { label: 'Blog CMS', to: '/dashboard/blog', icon: Layers },
    { label: 'Services', to: '/dashboard/services', icon: Sparkles },
    { label: 'Testimonials', to: '/dashboard/testimonials', icon: UserCheck },
    { label: 'Inquiries', to: '/dashboard/inquiries', icon: Inbox },
    { label: 'Site Settings', to: '/dashboard/settings', icon: Settings },
    { label: 'Security & Logs', to: '/dashboard/security', icon: Shield },
  ];

  const investorNav = [
    { label: 'Overview', to: '/investor/dashboard', icon: LayoutDashboard },
    { label: 'Authorized Projects', to: '/investor/projects', icon: FolderKanban },
    { label: 'Reports & Docs', to: '/investor/reports', icon: FileText },
    { label: 'Messages', to: '/investor/messages', icon: MessageSquare },
    { label: 'Organization Profile', to: '/investor/profile', icon: Briefcase },
    { label: 'Security Settings', to: '/investor/settings', icon: Shield },
  ];

  const developerNav = [
    { label: 'Overview', to: '/developer/dashboard', icon: LayoutDashboard },
    { label: 'Assigned Projects', to: '/developer/projects', icon: FolderKanban },
    { label: 'My Portfolio', to: '/developer/portfolio', icon: Layers },
    { label: 'Public Profile', to: '/developer/profile', icon: Code2 },
    { label: 'Security Settings', to: '/developer/settings', icon: Shield },
  ];

  const navItems =
    role === 'super_admin' || role === 'admin'
      ? adminNav
      : role === 'investor'
      ? investorNav
      : developerNav;

  const portalLabel =
    role === 'super_admin' || role === 'admin'
      ? 'Administration'
      : role === 'investor'
      ? 'Investor Portal'
      : 'Developer Workspace';

  const isRouteActive = (to: string) => {
    if (to === '/dashboard' || to === '/investor/dashboard' || to === '/developer/dashboard') {
      return location.pathname === to;
    }
    return location.pathname.startsWith(to);
  };

  return (
    <div className="min-h-screen flex bg-[#F5F8FC] dark:bg-[#071426] text-[#0B1D33] dark:text-white">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-64 ${
          collapsed ? 'lg:w-[72px]' : 'lg:w-64'
        } shrink-0 flex flex-col border-r border-slate-200 dark:border-blue-500/15 bg-white dark:bg-[#0B1D33] transition-[transform,width] duration-200 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div
          className={`h-16 flex items-center border-b border-slate-200 dark:border-blue-500/15 ${
            collapsed ? 'px-5 lg:px-0 lg:justify-center' : 'px-5 justify-between'
          }`}
        >
          <Link to="/" title="CodaByte Technologies" className="focus-visible:outline-none">
            <span className="lg:hidden">
              <CodaByteLogo />
            </span>
            <span className="hidden lg:inline-flex">
              <CodaByteLogo iconOnly={collapsed} />
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation"
            className="lg:hidden p-1.5 rounded-md text-[#526477] dark:text-[#A8B8CC]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className={`px-5 py-3 border-b border-slate-200/80 dark:border-blue-500/10 ${collapsed ? 'lg:hidden' : ''}`}>
          <p className="font-mono text-[11px] font-medium text-[#2563EB] dark:text-[#60A5FA] truncate">
            {portalLabel}
          </p>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isRouteActive(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                title={collapsed ? item.label : undefined}
                aria-label={item.label}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  collapsed ? 'lg:justify-center lg:px-0' : ''
                } ${
                  active
                    ? 'bg-[#2563EB] text-white'
                    : 'text-[#526477] dark:text-[#A8B8CC] hover:bg-slate-100 dark:hover:bg-[#071426] hover:text-[#0B1D33] dark:hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className={`truncate ${collapsed ? 'lg:hidden' : ''}`}>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-slate-200 dark:border-blue-500/15 space-y-1">
          {(role === 'super_admin' || role === 'admin') && (
            <div
              className={`pb-2 mb-2 border-b border-slate-200 dark:border-blue-500/15 ${
                collapsed ? 'grid grid-cols-2 lg:grid-cols-1 gap-1' : 'grid grid-cols-2 gap-1'
              }`}
            >
              <Link
                to="/investor/dashboard"
                title="Investor View"
                aria-label="Investor View"
                className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded text-xs font-medium text-[#526477] dark:text-[#A8B8CC] hover:bg-slate-100 dark:hover:bg-[#071426] ${
                  collapsed ? 'lg:py-2' : ''
                }`}
              >
                <Briefcase className={`w-4 h-4 shrink-0 ${collapsed ? 'hidden lg:inline' : 'hidden'}`} />
                <span className={collapsed ? 'lg:hidden' : ''}>Investor View</span>
              </Link>
              <Link
                to="/developer/dashboard"
                title="Developer View"
                aria-label="Developer View"
                className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded text-xs font-medium text-[#526477] dark:text-[#A8B8CC] hover:bg-slate-100 dark:hover:bg-[#071426] ${
                  collapsed ? 'lg:py-2' : ''
                }`}
              >
                <Code2 className={`w-4 h-4 shrink-0 ${collapsed ? 'hidden lg:inline' : 'hidden'}`} />
                <span className={collapsed ? 'lg:hidden' : ''}>Dev View</span>
              </Link>
            </div>
          )}
          <Link
            to="/"
            title={collapsed ? 'Public Website' : undefined}
            aria-label="Public Website"
            className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-[#526477] dark:text-[#A8B8CC] hover:bg-slate-100 dark:hover:bg-[#071426] ${
              collapsed ? 'lg:justify-center lg:px-0' : ''
            }`}
          >
            <Globe className="w-4 h-4 shrink-0" />
            <span className={collapsed ? 'lg:hidden' : ''}>Public Website</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            title={collapsed ? 'Sign Out' : undefined}
            aria-label="Sign Out"
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 ${
              collapsed ? 'lg:justify-center lg:px-0' : ''
            }`}
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span className={collapsed ? 'lg:hidden' : ''}>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 px-4 sm:px-6 border-b border-slate-200 dark:border-blue-500/15 bg-white/95 dark:bg-[#0B1D33]/95 backdrop-blur-md flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
              className="lg:hidden w-10 h-10 inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-blue-500/20"
            >
              <Menu className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={toggleCollapsed}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar to icons'}
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="hidden lg:inline-flex w-9 h-9 items-center justify-center rounded-lg border border-slate-200 dark:border-blue-500/20 text-[#526477] dark:text-[#A8B8CC] hover:bg-slate-100 dark:hover:bg-[#071426] hover:text-[#0B1D33] dark:hover:text-white transition-colors shrink-0"
            >
              {collapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
            </button>

            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm min-w-0 overflow-hidden">
              <span className="font-medium text-[#526477] dark:text-[#A8B8CC] hidden sm:inline whitespace-nowrap">
                {portalLabel}
              </span>
              {breadcrumbs.map((bc, idx) => (
                <React.Fragment key={idx}>
                  <ChevronRight className="w-4 h-4 text-slate-400 shrink-0 hidden sm:inline" />
                  {bc.to ? (
                    <Link to={bc.to} className="text-[#526477] dark:text-[#A8B8CC] hover:text-[#2563EB] truncate">
                      {bc.label}
                    </Link>
                  ) : (
                    <span className="font-semibold text-[#0B1D33] dark:text-white truncate">{bc.label}</span>
                  )}
                </React.Fragment>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {actions}

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-blue-500/20 text-[#526477] dark:text-[#A8B8CC] hover:bg-slate-100 dark:hover:bg-[#071426]"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen(!notifOpen)}
                aria-label="Notifications"
                className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-blue-500/20 text-[#526477] dark:text-[#A8B8CC] hover:bg-slate-100 dark:hover:bg-[#071426] relative"
              >
                <Bell className="w-4 h-4" />
                {unreadNotifications > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#2563EB] text-white font-mono text-[10px] font-semibold flex items-center justify-center">
                    {unreadNotifications}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-xl border border-slate-200 dark:border-blue-500/20 bg-white dark:bg-[#0B1D33] shadow-xl z-50 overflow-hidden">
                  <div className="px-4 py-3 border-b border-slate-200 dark:border-blue-500/15 flex items-center justify-between">
                    <span className="text-sm font-semibold">Notifications</span>
                    {unreadNotifications > 0 && (
                      <button
                        type="button"
                        onClick={markAllRead}
                        className="inline-flex items-center gap-1 text-xs text-[#2563EB] dark:text-[#60A5FA] hover:underline"
                      >
                        <CheckCheck className="w-3.5 h-3.5" />
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-blue-500/10">
                    {notifications.length === 0 ? (
                      <div className="p-6 text-center text-xs text-[#526477] dark:text-[#A8B8CC]">
                        No notifications yet.
                      </div>
                    ) : (
                      notifications.map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => markRead(n.id, n.link)}
                          className={`w-full text-left px-4 py-3 hover:bg-slate-50 dark:hover:bg-[#071426]/60 transition-colors ${
                            !n.is_read ? 'bg-blue-50/50 dark:bg-blue-950/20' : ''
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-[#0B1D33] dark:text-white">{n.title}</span>
                            <span className="font-mono text-[10px] text-[#526477] dark:text-[#A8B8CC]">
                              {n.created_at.slice(0, 10)}
                            </span>
                          </div>
                          <p className="text-xs text-[#526477] dark:text-[#A8B8CC] mt-1 line-clamp-2">{n.message}</p>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="hidden md:flex items-center gap-2.5 pl-2 border-l border-slate-200 dark:border-blue-500/15">
              <div className="w-8 h-8 rounded-lg bg-[#2563EB]/15 text-[#2563EB] dark:text-[#60A5FA] font-display text-xs font-bold flex items-center justify-center">
                {user?.full_name?.slice(0, 2).toUpperCase() || 'NB'}
              </div>
              <div className="leading-tight">
                <p className="text-xs font-semibold text-[#0B1D33] dark:text-white max-w-[130px] truncate">
                  {user?.full_name}
                </p>
                <p className="font-mono text-[10px] text-[#526477] dark:text-[#A8B8CC]">
                  {user?.role.replace('_', ' ')}
                </p>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
