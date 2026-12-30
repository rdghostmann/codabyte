import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, KeyRound, ShieldCheck, UserPlus } from 'lucide-react';
import { toast } from 'sonner';
import { getHomeRouteForRole, useAuth } from '../../context/AuthContext';
import { NovaByteLogo, SeoHead } from '../../components/shared/Common';

export function LoginPage() {
  const { user, login, bootstrapAdmin } = useAuth();
  const navigate = useNavigate();

  const [needsBootstrap, setNeedsBootstrap] = useState(false);
  const [requiresSecret, setRequiresSecret] = useState(false);
  const [checking, setChecking] = useState(true);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [bootstrapSecret, setBootstrapSecret] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) {
      navigate(getHomeRouteForRole(user.role), { replace: true });
    }
  }, [user, navigate]);

  useEffect(() => {
    fetch('/api/auth/bootstrap-status')
      .then((r) => r.json())
      .then((d) => {
        setNeedsBootstrap(Boolean(d.needsBootstrap));
        setRequiresSecret(Boolean(d.requiresSecret));
      })
      .finally(() => setChecking(false));
  }, []);

  const handleBootstrap = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const loggedUser = await bootstrapAdmin({ fullName, email, password, bootstrapSecret });
      toast.success('Super Admin account initialized.');
      navigate(getHomeRouteForRole(loggedUser.role), { replace: true });
    } catch (err: any) {
      setError(err.message || 'Initialization failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const loggedUser = await login(email, password);
      toast.success(`Welcome back, ${loggedUser.full_name}`);
      navigate(getHomeRouteForRole(loggedUser.role), { replace: true });
    } catch (err: any) {
      setError(err.message || 'Sign in failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center items-center px-4 py-12 bg-[#F5F8FC] dark:bg-[#071426] text-[#0B1D33] dark:text-white">
      <SeoHead title="Portal Sign In — NovaByte Technologies" />

      <div className="w-full max-w-md space-y-6">
        <div className="flex items-center justify-between">
          <Link to="/">
            <NovaByteLogo />
          </Link>
          <Link to="/" className="inline-flex items-center gap-1 text-xs font-medium text-[#526477] dark:text-[#A8B8CC] hover:text-[#2563EB]">
            <ArrowLeft className="w-3.5 h-3.5" />
            Public Site
          </Link>
        </div>

        <div className="p-7 sm:p-8 rounded-2xl border border-slate-200 dark:border-blue-500/20 bg-white dark:bg-[#0B1D33] space-y-6">
          {checking ? (
            <div className="h-48 rounded-xl bg-slate-100 dark:bg-[#071426] animate-pulse" />
          ) : needsBootstrap ? (
            <>
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-2 text-xs font-mono text-[#2563EB] dark:text-[#60A5FA]">
                  <ShieldCheck className="w-4 h-4" />
                  First-Run Platform Setup
                </div>
                <h1 className="font-display text-2xl font-bold">Initialize Super Admin</h1>
                <p className="text-xs text-[#526477] dark:text-[#A8B8CC] leading-relaxed">
                  Create the primary Super Admin credential to unlock the NovaByte administration platform, invite developers, and authorize investors.
                </p>
              </div>

              <form onSubmit={handleBootstrap} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-[#526477] dark:text-[#A8B8CC] mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Principal Administrator"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426] text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#526477] dark:text-[#A8B8CC] mb-1">Admin Email</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@novabytetech.com"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426] text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#526477] dark:text-[#A8B8CC] mb-1">Password (min 8 chars)</label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426] text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                  />
                </div>
                {requiresSecret && (
                  <div>
                    <label className="block text-xs font-medium text-[#526477] dark:text-[#A8B8CC] mb-1">Bootstrap Secret</label>
                    <input
                      type="password"
                      required
                      value={bootstrapSecret}
                      onChange={(e) => setBootstrapSecret(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426] text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                    />
                  </div>
                )}

                {error && <p className="text-xs text-rose-600 dark:text-rose-400 font-medium">{error}</p>}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-2.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold transition-colors disabled:opacity-60"
                >
                  {submitting ? 'Initializing...' : 'Claim Super Admin & Enter Dashboard'}
                </button>
              </form>
            </>
          ) : (
            <>
              <div className="space-y-1">
                <p className="font-mono text-xs text-[#2563EB] dark:text-[#60A5FA]">
                  NovaByte Ecosystem Portal
                </p>
                <h1 className="font-display text-2xl font-bold">Sign In to Workspace</h1>
                <p className="text-xs text-[#526477] dark:text-[#A8B8CC]">
                  Administrators, Investors, and Developers are routed automatically based on verified role permissions.
                </p>
              </div>

              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-[#526477] dark:text-[#A8B8CC] mb-1">Email Address</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.com"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426] text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-medium text-[#526477] dark:text-[#A8B8CC]">Password</label>
                    <Link to="/forgot-password" className="text-xs text-[#2563EB] dark:text-[#60A5FA] hover:underline">
                      Forgot password?
                    </Link>
                  </div>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426] text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                  />
                </div>

                {error && <p className="text-xs text-rose-600 dark:text-rose-400 font-medium">{error}</p>}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-2.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold transition-colors disabled:opacity-60"
                >
                  {submitting ? 'Signing In...' : 'Sign In'}
                </button>
              </form>

              <div className="pt-4 border-t border-slate-200 dark:border-blue-500/15 text-center">
                <p className="text-xs text-[#526477] dark:text-[#A8B8CC]">
                  Applying as a Developer or Investor?{' '}
                  <Link to="/register" className="text-[#2563EB] dark:text-[#60A5FA] font-semibold hover:underline">
                    Request Portal Access
                  </Link>
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export function RegisterPage() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'developer' | 'investor'>('developer');
  const [organization, setOrganization] = useState('');
  const [title, setTitle] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName, email, password, role, organization, title }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Registration failed');
      setDone(true);
      toast.success('Application submitted for review.');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center items-center px-4 py-12 bg-[#F5F8FC] dark:bg-[#071426] text-[#0B1D33] dark:text-white">
      <SeoHead title="Request Portal Access — NovaByte Technologies" />
      <div className="w-full max-w-md space-y-6">
        <div className="flex items-center justify-between">
          <Link to="/"><NovaByteLogo /></Link>
          <Link to="/login" className="text-xs font-medium text-[#2563EB] dark:text-[#60A5FA] hover:underline">
            Back to Sign In
          </Link>
        </div>

        <div className="p-7 sm:p-8 rounded-2xl border border-slate-200 dark:border-blue-500/20 bg-white dark:bg-[#0B1D33] space-y-5">
          {done ? (
            <div className="text-center space-y-4 py-4">
              <UserPlus className="w-10 h-10 text-[#2563EB] mx-auto" />
              <h1 className="font-display text-xl font-bold">Application Submitted</h1>
              <p className="text-xs text-[#526477] dark:text-[#A8B8CC] leading-relaxed">
                Your {role} registration is pending administrator verification. Once approved, you can sign in via the portal login.
              </p>
              <Link to="/login" className="inline-block px-5 py-2.5 rounded-lg bg-[#2563EB] text-white text-xs font-semibold">
                Return to Sign In
              </Link>
            </div>
          ) : (
            <>
              <div className="space-y-1">
                <h1 className="font-display text-2xl font-bold">Request Portal Access</h1>
                <p className="text-xs text-[#526477] dark:text-[#A8B8CC]">
                  New Investor and Developer accounts require administrator approval before activation.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-[#F5F8FC] dark:bg-[#071426] border border-slate-200 dark:border-blue-500/15">
                <button
                  type="button"
                  onClick={() => setRole('developer')}
                  className={`py-2 rounded-md text-xs font-semibold ${role === 'developer' ? 'bg-[#2563EB] text-white' : 'text-[#526477] dark:text-[#A8B8CC]'}`}
                >
                  Developer / Engineer
                </button>
                <button
                  type="button"
                  onClick={() => setRole('investor')}
                  className={`py-2 rounded-md text-xs font-semibold ${role === 'investor' ? 'bg-[#2563EB] text-white' : 'text-[#526477] dark:text-[#A8B8CC]'}`}
                >
                  Investor / Sponsor
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-[#526477] dark:text-[#A8B8CC] mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#526477] dark:text-[#A8B8CC] mb-1">Email Address</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426] text-sm"
                  />
                </div>
                {role === 'investor' ? (
                  <div>
                    <label className="block text-xs font-medium text-[#526477] dark:text-[#A8B8CC] mb-1">Organization / Fund</label>
                    <input
                      type="text"
                      value={organization}
                      onChange={(e) => setOrganization(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426] text-sm"
                    />
                  </div>
                ) : (
                  <div>
                    <label className="block text-xs font-medium text-[#526477] dark:text-[#A8B8CC] mb-1">Engineering Title</label>
                    <input
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Full-Stack Python & React Engineer"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426] text-sm"
                    />
                  </div>
                )}
                <div>
                  <label className="block text-xs font-medium text-[#526477] dark:text-[#A8B8CC] mb-1">Password (min 8 chars)</label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426] text-sm"
                  />
                </div>

                {error && <p className="text-xs text-rose-600 dark:text-rose-400 font-medium">{error}</p>}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-2.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold disabled:opacity-60"
                >
                  {submitting ? 'Submitting...' : 'Submit Application'}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export function AcceptInvitePage() {
  const [params] = useSearchParams();
  const token = params.get('token') || '';
  const { acceptInvite } = useAuth();
  const navigate = useNavigate();

  const [invite, setInvite] = useState<{ email: string; role: string; organization: string } | null>(null);
  const [error, setError] = useState('');
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!token) {
      setError('No invitation token provided.');
      return;
    }
    fetch(`/api/auth/invite-info?token=${encodeURIComponent(token)}`)
      .then(async (r) => {
        const j = await r.json();
        if (!r.ok) throw new Error(j.error || 'Invalid invitation');
        setInvite(j.invite);
      })
      .catch((err) => setError(err.message));
  }, [token]);

  const handleAccept = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const user = await acceptInvite({ token, fullName, password });
      toast.success('Invitation accepted. Welcome to NovaByte.');
      navigate(getHomeRouteForRole(user.role), { replace: true });
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center items-center px-4 py-12 bg-[#F5F8FC] dark:bg-[#071426] text-[#0B1D33] dark:text-white">
      <SeoHead title="Accept Invitation — NovaByte Technologies" />
      <div className="w-full max-w-md space-y-6">
        <Link to="/"><NovaByteLogo /></Link>
        <div className="p-7 sm:p-8 rounded-2xl border border-slate-200 dark:border-blue-500/20 bg-white dark:bg-[#0B1D33] space-y-5">
          <h1 className="font-display text-2xl font-bold">Accept Portal Invitation</h1>
          {error && !invite ? (
            <div className="space-y-3">
              <p className="text-sm text-rose-600 dark:text-rose-400">{error}</p>
              <Link to="/login" className="text-xs text-[#2563EB] hover:underline">Go to Sign In</Link>
            </div>
          ) : invite ? (
            <form onSubmit={handleAccept} className="space-y-4">
              <div className="p-3.5 rounded-lg bg-[#F5F8FC] dark:bg-[#071426] border border-slate-200 dark:border-blue-500/15 text-xs space-y-1">
                <p><span className="text-[#526477] dark:text-[#A8B8CC]">Email:</span> {invite.email}</p>
                <p><span className="text-[#526477] dark:text-[#A8B8CC]">Assigned Role:</span> <span className="font-mono text-[#2563EB] dark:text-[#60A5FA]">{invite.role}</span></p>
                {invite.organization && <p><span className="text-[#526477] dark:text-[#A8B8CC]">Organization:</span> {invite.organization}</p>}
              </div>
              <div>
                <label className="block text-xs font-medium text-[#526477] dark:text-[#A8B8CC] mb-1">Your Full Name</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#526477] dark:text-[#A8B8CC] mb-1">Set Password (min 8 chars)</label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426] text-sm"
                />
              </div>
              {error && <p className="text-xs text-rose-600 dark:text-rose-400">{error}</p>}
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold disabled:opacity-60"
              >
                {submitting ? 'Activating Account...' : 'Activate Account & Sign In'}
              </button>
            </form>
          ) : (
            <p className="text-xs text-[#526477] dark:text-[#A8B8CC]">Validating invitation token...</p>
          )}
        </div>
      </div>
    </div>
  );
}

export function ForgotPasswordPage() {
  return (
    <div className="min-h-screen flex flex-col justify-center items-center px-4 py-12 bg-[#F5F8FC] dark:bg-[#071426] text-[#0B1D33] dark:text-white">
      <SeoHead title="Password Recovery — NovaByte Technologies" />
      <div className="w-full max-w-md space-y-6">
        <Link to="/"><NovaByteLogo /></Link>
        <div className="p-7 sm:p-8 rounded-2xl border border-slate-200 dark:border-blue-500/20 bg-white dark:bg-[#0B1D33] space-y-4">
          <KeyRound className="w-8 h-8 text-[#2563EB]" />
          <h1 className="font-display text-2xl font-bold">Account Credential Recovery</h1>
          <p className="text-sm text-[#526477] dark:text-[#A8B8CC] leading-relaxed">
            For security governance, password resets for Investor, Developer, and Administrator accounts are verified directly by NovaByte platform administrators.
          </p>
          <p className="text-xs text-[#526477] dark:text-[#A8B8CC]">
            Contact <a href="mailto:contact.novabytetechinc@gmail.com" className="text-[#2563EB] hover:underline">contact.novabytetechinc@gmail.com</a> or your project administrator for an invitation reset link.
          </p>
          <Link to="/login" className="inline-block px-4 py-2 rounded-lg bg-[#2563EB] text-white text-xs font-semibold">
            Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
