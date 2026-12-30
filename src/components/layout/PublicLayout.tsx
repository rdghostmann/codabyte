import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, Moon, Sun, X, ArrowUpRight } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useTheme } from '../../context/ThemeContext';
import { useAuth, getHomeRouteForRole } from '../../context/AuthContext';
import { CodaByteLogo } from '../shared/Common';
import type { SiteSettings } from '../../types';

interface PublicLayoutProps {
  children: React.ReactNode;
  settings?: SiteSettings | null;
}

export function PublicLayout({ children, settings }: PublicLayoutProps) {
  const { theme, toggleTheme } = useTheme();
  const { user } = useAuth();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { label: 'Home', to: '/' },
    { label: 'Services', to: '/#services' },
    { label: 'Projects', to: '/projects' },
    { label: 'Team', to: '/team' },
    { label: 'Insights', to: '/insights' },
  ];

  const isActive = (to: string) => {
    if (to === '/') return location.pathname === '/' && !location.hash;
    if (to.startsWith('/#')) return location.pathname === '/' && location.hash === to.slice(1);
    return location.pathname.startsWith(to);
  };

  const handleNavClick = (to: string) => {
    setMobileOpen(false);
    if (to.startsWith('/#') && location.pathname === '/') {
      const el = document.getElementById(to.slice(2));
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const email = settings?.email || 'contact.CodaBytetechinc@gmail.com';
  const whatsappClean = (settings?.whatsapp || '+2347044653542').replace(/[^0-9]/g, '');

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#0B1D33] dark:bg-[#071426] dark:text-white transition-colors duration-200">
      <header className="sticky top-0 z-40 border-b border-slate-200/80 dark:border-blue-500/15 bg-white/90 dark:bg-[#071426]/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <Link to="/" className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] rounded-md">
            <CodaByteLogo />
          </Link>

          <nav className="hidden lg:flex items-center gap-7" aria-label="Primary Navigation">
            {navItems.map((item) => {
              const active = isActive(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => handleNavClick(item.to)}
                  className={`text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                    active
                      ? 'border-[#2563EB] text-[#0B1D33] dark:text-white'
                      : 'border-transparent text-[#526477] dark:text-[#A8B8CC] hover:text-[#0B1D33] dark:hover:text-white'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              className="w-10 h-10 inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-blue-500/20 text-[#526477] dark:text-[#A8B8CC] hover:bg-slate-100 dark:hover:bg-[#0B1D33] transition-colors"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <Link
              to={user ? getHomeRouteForRole(user.role) : '/login'}
              className="hidden sm:inline-flex items-center px-3 py-2 text-sm font-medium text-[#526477] dark:text-[#A8B8CC] hover:text-[#0B1D33] dark:hover:text-white whitespace-nowrap shrink-0 transition-colors"
            >
              {user ? 'Workspace' : 'Portal'}
            </Link>

            <Link
              to="/contact"
              className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white whitespace-nowrap shrink-0 transition-colors"
            >
              Let&apos;s Talk
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle mobile menu"
              className="lg:hidden w-11 h-11 inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-blue-500/20 text-[#0B1D33] dark:text-white"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.16 }}
              className="lg:hidden border-t border-slate-200 dark:border-blue-500/15 bg-white dark:bg-[#0B1D33] px-4 py-4 space-y-2"
            >
              {[
                { label: 'Home', to: '/' },
                { label: 'About', to: '/about' },
                { label: 'Services', to: '/#services' },
                { label: 'Projects', to: '/projects' },
                { label: 'Our Team', to: '/team' },
                { label: 'Insights', to: '/insights' },
                { label: 'Contact', to: '/contact' },
              ].map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => handleNavClick(item.to)}
                  className="block px-3 py-2.5 rounded-lg text-sm font-medium text-[#0B1D33] dark:text-white hover:bg-[#F5F8FC] dark:hover:bg-[#071426]"
                >
                  {item.label}
                </Link>
              ))}
              <div className="pt-2 border-t border-slate-200 dark:border-blue-500/15 flex items-center gap-3">
                <Link
                  to={user ? getHomeRouteForRole(user.role) : '/login'}
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center py-2.5 rounded-lg border border-slate-200 dark:border-blue-500/25 text-sm font-medium"
                >
                  {user ? 'Open Workspace' : 'Portal Sign In'}
                </Link>
                <Link
                  to="/contact"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center py-2.5 rounded-lg bg-[#2563EB] text-white text-sm font-semibold"
                >
                  Let&apos;s Talk
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-slate-200 dark:border-blue-500/15 bg-[#F5F8FC] dark:bg-[#0B1D33]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
            <div className="space-y-4">
              <CodaByteLogo />
              <p className="text-sm text-[#526477] dark:text-[#A8B8CC] leading-relaxed max-w-xs">
                {settings?.positioning ||
                  'We build, secure, and teach powerful digital solutions for individuals, startups, and growing businesses.'}
              </p>
              <p className="font-mono text-xs tracking-wider text-[#2563EB] dark:text-[#60A5FA]">
                {settings?.tagline || 'BUILD. SECURE. INNOVATE. EMPOWER.'}
              </p>
            </div>

            <div>
              <h3 className="font-display text-sm font-semibold text-[#0B1D33] dark:text-white mb-4">
                Navigation
              </h3>
              <ul className="space-y-2.5 text-sm text-[#526477] dark:text-[#A8B8CC]">
                <li><Link to="/" className="hover:text-[#2563EB] dark:hover:text-white transition-colors">Home</Link></li>
                <li><Link to="/about" className="hover:text-[#2563EB] dark:hover:text-white transition-colors">About CodaByte</Link></li>
                <li><Link to="/projects" className="hover:text-[#2563EB] dark:hover:text-white transition-colors">Selected Work</Link></li>
                <li><Link to="/team" className="hover:text-[#2563EB] dark:hover:text-white transition-colors">Engineering Team</Link></li>
                <li><Link to="/insights" className="hover:text-[#2563EB] dark:hover:text-white transition-colors">Insights &amp; Articles</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="font-display text-sm font-semibold text-[#0B1D33] dark:text-white mb-4">
                Core Services
              </h3>
              <ul className="space-y-2.5 text-sm text-[#526477] dark:text-[#A8B8CC]">
                <li><Link to="/services/web-development" className="hover:text-[#2563EB] dark:hover:text-white transition-colors">Web Development</Link></li>
                <li><Link to="/services/python-automation" className="hover:text-[#2563EB] dark:hover:text-white transition-colors">Python &amp; Automation</Link></li>
                <li><Link to="/services/cybersecurity-solutions" className="hover:text-[#2563EB] dark:hover:text-white transition-colors">Cybersecurity Solutions</Link></li>
                <li><Link to="/services/technology-education" className="hover:text-[#2563EB] dark:hover:text-white transition-colors">Technology Education</Link></li>
                <li><Link to="/login" className="hover:text-[#2563EB] dark:hover:text-white transition-colors">Partner &amp; Team Portals</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="font-display text-sm font-semibold text-[#0B1D33] dark:text-white mb-4">
                Direct Contact
              </h3>
              <ul className="space-y-3 text-sm text-[#526477] dark:text-[#A8B8CC]">
                <li>
                  <a href={`mailto:${email}`} className="hover:text-[#2563EB] dark:hover:text-white transition-colors break-all">
                    {email}
                  </a>
                </li>
                <li>
                  <a
                    href={`https://wa.me/${whatsappClean}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-[#14532D] dark:text-emerald-400 font-medium hover:underline"
                  >
                    WhatsApp {settings?.whatsapp || '+2347044653542'}
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                </li>
                <li className="pt-2">
                  <Link
                    to="/contact"
                    className="inline-flex items-center px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold transition-colors"
                  >
                    Start a Project
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-12 pt-6 border-t border-slate-200 dark:border-blue-500/15 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#526477] dark:text-[#A8B8CC]">
            <p>&copy; {new Date().getFullYear()} CodaByte Technologies. All rights reserved.</p>
            <div className="flex items-center gap-6">
              <Link to="/privacy" className="hover:text-[#0B1D33] dark:hover:text-white transition-colors">Privacy Policy</Link>
              <Link to="/terms" className="hover:text-[#0B1D33] dark:hover:text-white transition-colors">Terms of Service</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
