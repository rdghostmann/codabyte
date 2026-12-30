import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Copy, Plus, UserPlus } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { toast } from 'sonner';
import { PortalLayout } from '../../components/layout/PortalLayout';
import { StatusIndicator } from '../../components/shared/Common';
import { useAuth } from '../../context/AuthContext';
import type { ActivityLogItem, DeveloperPortfolioItem, DeveloperProfileItem } from '../../types';

export function AdminOverviewPage() {
  const { apiFetch } = useAuth();
  const [data, setData] = useState<{
    metrics: Record<string, number>;
    projectsByStatus: { status: string; count: number }[];
    milestonesByStatus: { status: string; count: number }[];
    recentActivity: ActivityLogItem[];
  } | null>(null);

  useEffect(() => {
    apiFetch('/api/admin/overview').then(setData).catch((e) => toast.error(e.message));
  }, [apiFetch]);

  const m = data?.metrics;
  const kpis = [
    { label: 'Total Projects', value: m?.totalProjects ?? 0, sub: `${m?.featuredProjects ?? 0} featured` },
    { label: 'Published Insights', value: m?.publishedPosts ?? 0, sub: `${m?.draftPosts ?? 0} drafts` },
    { label: 'Developer Profiles', value: m?.teamMembers ?? 0, sub: `${m?.pendingPortfolios ?? 0} pending review` },
    { label: 'New Inquiries', value: m?.newInquiries ?? 0, sub: `${m?.pendingUsers ?? 0} pending users` },
  ];

  return (
    <PortalLayout breadcrumbs={[{ label: 'Overview' }]}>
      <div className="space-y-8">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold">Executive Operations Overview</h1>
          <p className="text-xs text-[#526477] dark:text-[#A8B8CC] mt-1">
            Live metrics computed directly from persistent platform records.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {kpis.map((k) => (
            <div key={k.label} className="p-5 rounded-xl border border-slate-200 dark:border-blue-500/20 bg-white dark:bg-[#0B1D33]">
              <p className="text-xs font-medium text-[#526477] dark:text-[#A8B8CC]">{k.label}</p>
              <p className="font-display text-3xl font-bold tabular-nums mt-2">{k.value}</p>
              <p className="font-mono text-[11px] text-[#2563EB] dark:text-[#60A5FA] mt-1">{k.sub}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 p-6 rounded-xl border border-slate-200 dark:border-blue-500/20 bg-white dark:bg-[#0B1D33]">
            <h2 className="font-display text-base font-bold mb-4">Project Status Distribution</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data?.projectsByStatus || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
                  <XAxis dataKey="status" tick={{ fontSize: 11, fill: '#94A3B8' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#94A3B8' }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#2563EB" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="lg:col-span-5 p-6 rounded-xl border border-slate-200 dark:border-blue-500/20 bg-white dark:bg-[#0B1D33]">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-base font-bold">Recent Audit Activity</h2>
              <Link to="/dashboard/security" className="text-xs text-[#2563EB] hover:underline">View All</Link>
            </div>
            <div className="divide-y divide-slate-100 dark:divide-blue-500/10 max-h-64 overflow-y-auto">
              {(data?.recentActivity || []).map((log) => (
                <div key={log.id} className="py-2.5 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold truncate">{log.action}</p>
                    <p className="text-[11px] text-[#526477] dark:text-[#A8B8CC] truncate">
                      {log.actor_name} {log.details ? `· ${log.details}` : ''}
                    </p>
                  </div>
                  <span className="font-mono text-[10px] text-[#526477] dark:text-[#A8B8CC] shrink-0 tabular-nums">
                    {log.created_at.slice(0, 10)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </PortalLayout>
  );
}

export function AdminUsersPage({ filterRole }: { filterRole?: 'investor' | 'developer' }) {
  const { apiFetch } = useAuth();
  const [users, setUsers] = useState<any[]>([]);
  const [invitations, setInvitations] = useState<any[]>([]);
  const [devProfiles, setDevProfiles] = useState<DeveloperProfileItem[]>([]);
  const [portfolios, setPortfolios] = useState<DeveloperPortfolioItem[]>([]);

  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<'investor' | 'developer' | 'admin'>(filterRole || 'developer');
  const [inviteOrg, setInviteOrg] = useState('');
  const [generatedLink, setGeneratedLink] = useState('');

  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newRole, setNewRole] = useState<'investor' | 'developer' | 'admin'>(filterRole || 'investor');
  const [newOrg, setNewOrg] = useState('');

  const loadAll = async () => {
    try {
      const [uRes, dRes] = await Promise.all([
        apiFetch('/api/admin/users'),
        apiFetch('/api/admin/developers'),
      ]);
      setUsers(uRes.users || []);
      setInvitations(uRes.invitations || []);
      setDevProfiles(dRes.profiles || []);
      setPortfolios(dRes.portfolios || []);
    } catch (e: any) {
      toast.error(e.message);
    }
  };

  useEffect(() => {
    loadAll();
  }, [filterRole]);

  const handleCreateInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await apiFetch('/api/admin/invitations', {
        method: 'POST',
        body: JSON.stringify({ email: inviteEmail, role: inviteRole, organization: inviteOrg }),
      });
      const link = `${window.location.origin}/invite/accept?token=${res.invitation.token}`;
      setGeneratedLink(link);
      toast.success('Invitation generated.');
      setInviteEmail('');
      setInviteOrg('');
      loadAll();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const handleDirectCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/api/admin/users', {
        method: 'POST',
        body: JSON.stringify({ fullName: newName, email: newEmail, password: newPassword, role: newRole, organization: newOrg }),
      });
      toast.success('Account created.');
      setNewName('');
      setNewEmail('');
      setNewPassword('');
      setNewOrg('');
      loadAll();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const updateUser = async (id: string, patch: { status?: string; role?: string }) => {
    try {
      await apiFetch(`/api/admin/users/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(patch),
      });
      toast.success('User updated.');
      loadAll();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const toggleDevFlag = async (id: string, field: 'public_visible' | 'featured', value: boolean) => {
    await apiFetch(`/api/admin/developers/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ [field]: value }),
    });
    loadAll();
  };

  const moderatePortfolio = async (id: string, visibility: 'public' | 'private') => {
    await apiFetch(`/api/admin/portfolios/${id}/moderate`, {
      method: 'PATCH',
      body: JSON.stringify({ visibility }),
    });
    toast.success(`Portfolio marked ${visibility}.`);
    loadAll();
  };

  const displayedUsers = filterRole
    ? users.filter((u) => (filterRole === 'developer' ? u.role === 'developer' || u.role === 'team_member' : u.role === filterRole))
    : users;

  return (
    <PortalLayout breadcrumbs={[{ label: filterRole === 'investor' ? 'Investors' : filterRole === 'developer' ? 'Developers' : 'Users & Roles' }]}>
      <div className="space-y-8">
        <div>
          <h1 className="font-display text-2xl font-bold">
            {filterRole === 'investor' ? 'Investor & Sponsor Management' : filterRole === 'developer' ? 'Developer & Portfolio Governance' : 'User, Role & Invitation Management'}
          </h1>
          <p className="text-xs text-[#526477] dark:text-[#A8B8CC] mt-1">
            Approve registrations, issue secure invitation links, and enforce account governance.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Invitation Generator */}
          <form onSubmit={handleCreateInvite} className="p-6 rounded-xl border border-slate-200 dark:border-blue-500/20 bg-white dark:bg-[#0B1D33] space-y-4">
            <div className="flex items-center gap-2">
              <UserPlus className="w-4 h-4 text-[#2563EB]" />
              <h2 className="font-display text-base font-bold">Generate Secure Invite Link</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="email"
                required
                placeholder="invitee@company.com"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                className="px-3 py-2 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426] text-xs"
              />
              <select
                value={inviteRole}
                onChange={(e) => setInviteRole(e.target.value as any)}
                className="px-3 py-2 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426] text-xs"
              >
                <option value="developer">Developer</option>
                <option value="investor">Investor / Sponsor</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <input
              type="text"
              placeholder="Organization (optional, for Investors)"
              value={inviteOrg}
              onChange={(e) => setInviteOrg(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426] text-xs"
            />
            <button type="submit" className="px-4 py-2 rounded-lg bg-[#2563EB] text-white text-xs font-semibold">
              Create Invite Link
            </button>
            {generatedLink && (
              <div className="p-3 rounded-lg bg-[#F5F8FC] dark:bg-[#071426] border border-blue-500/30 flex items-center justify-between gap-2 text-xs">
                <span className="font-mono truncate">{generatedLink}</span>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(generatedLink);
                    toast.success('Invite URL copied.');
                  }}
                  className="inline-flex items-center gap-1 text-[#2563EB] shrink-0 font-semibold"
                >
                  <Copy className="w-3.5 h-3.5" /> Copy
                </button>
              </div>
            )}
          </form>

          {/* Direct Account Creation */}
          <form onSubmit={handleDirectCreate} className="p-6 rounded-xl border border-slate-200 dark:border-blue-500/20 bg-white dark:bg-[#0B1D33] space-y-4">
            <div className="flex items-center gap-2">
              <Plus className="w-4 h-4 text-[#2563EB]" />
              <h2 className="font-display text-base font-bold">Direct Account Provisioning</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                placeholder="Full Name"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="px-3 py-2 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426] text-xs"
              />
              <input
                type="email"
                required
                placeholder="Email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                className="px-3 py-2 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426] text-xs"
              />
              <input
                type="password"
                required
                minLength={8}
                placeholder="Initial Password (8+ chars)"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="px-3 py-2 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426] text-xs"
              />
              <select
                value={newRole}
                onChange={(e) => setNewRole(e.target.value as any)}
                className="px-3 py-2 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426] text-xs"
              >
                <option value="investor">Investor / Sponsor</option>
                <option value="developer">Developer</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <input
              type="text"
              placeholder="Organization (if Investor)"
              value={newOrg}
              onChange={(e) => setNewOrg(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426] text-xs"
            />
            <button type="submit" className="px-4 py-2 rounded-lg bg-[#0B1D33] dark:bg-[#2563EB] text-white text-xs font-semibold">
              Provision Active Account
            </button>
          </form>
        </div>

        {/* Registered Users Table */}
        <div className="rounded-xl border border-slate-200 dark:border-blue-500/20 bg-white dark:bg-[#0B1D33] overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 dark:border-blue-500/15">
            <h2 className="font-display text-base font-bold">Registered Accounts ({displayedUsers.length})</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F5F8FC] dark:bg-[#071426] text-[#526477] dark:text-[#A8B8CC]">
                <tr>
                  <th className="px-4 py-3 font-medium">Name &amp; Email</th>
                  <th className="px-4 py-3 font-medium">Role</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Details</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-blue-500/10">
                {displayedUsers.map((u) => (
                  <tr key={u.id}>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-[#0B1D33] dark:text-white">{u.full_name}</p>
                      <p className="text-[#526477] dark:text-[#A8B8CC]">{u.email}</p>
                    </td>
                    <td className="px-4 py-3 font-mono">{u.role}</td>
                    <td className="px-4 py-3"><StatusIndicator status={u.status} /></td>
                    <td className="px-4 py-3 text-[#526477] dark:text-[#A8B8CC]">
                      {u.investor_org || u.dev_title || '—'}
                    </td>
                    <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                      {u.role !== 'super_admin' && (
                        <>
                          {u.status !== 'active' && (
                            <button
                              type="button"
                              onClick={() => updateUser(u.id, { status: 'active' })}
                              className="px-2.5 py-1 rounded bg-emerald-600 text-white text-[11px] font-medium"
                            >
                              Approve / Activate
                            </button>
                          )}
                          {u.status === 'active' && (
                            <button
                              type="button"
                              onClick={() => updateUser(u.id, { status: 'suspended' })}
                              className="px-2.5 py-1 rounded border border-rose-500/30 text-rose-600 dark:text-rose-400 text-[11px] font-medium"
                            >
                              Suspend
                            </button>
                          )}
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Public Team Profiles & Portfolio Moderation (shown on Developers or Users) */}
        {(!filterRole || filterRole === 'developer') && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="p-6 rounded-xl border border-slate-200 dark:border-blue-500/20 bg-white dark:bg-[#0B1D33] space-y-4">
              <h2 className="font-display text-base font-bold">Public Team Profile Controls</h2>
              <div className="divide-y divide-slate-100 dark:divide-blue-500/10">
                {devProfiles.map((dp) => (
                  <div key={dp.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                    <div className="min-w-0">
                      <p className="font-semibold truncate">{dp.full_name}</p>
                      <p className="text-[#526477] dark:text-[#A8B8CC] truncate">@{dp.username} · {dp.title}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => toggleDevFlag(dp.id, 'public_visible', !dp.public_visible)}
                        className={`px-2.5 py-1 rounded text-[11px] font-medium ${dp.public_visible ? 'bg-[#2563EB] text-white' : 'border border-slate-300 dark:border-blue-500/20'}`}
                      >
                        {dp.public_visible ? 'Public' : 'Hidden'}
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleDevFlag(dp.id, 'featured', !dp.featured)}
                        className={`px-2.5 py-1 rounded text-[11px] font-medium ${dp.featured ? 'bg-emerald-600 text-white' : 'border border-slate-300 dark:border-blue-500/20'}`}
                      >
                        {dp.featured ? 'Featured' : 'Standard'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-6 rounded-xl border border-slate-200 dark:border-blue-500/20 bg-white dark:bg-[#0B1D33] space-y-4">
              <h2 className="font-display text-base font-bold">Developer Portfolio Moderation Queue</h2>
              <div className="divide-y divide-slate-100 dark:divide-blue-500/10">
                {portfolios.map((pt) => (
                  <div key={pt.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                    <div className="min-w-0">
                      <p className="font-semibold truncate">{pt.title}</p>
                      <p className="text-[#526477] dark:text-[#A8B8CC] truncate">
                        {pt.developer_name} · <StatusIndicator status={pt.visibility} />
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {pt.visibility !== 'public' && (
                        <button
                          type="button"
                          onClick={() => moderatePortfolio(pt.id, 'public')}
                          className="px-2.5 py-1 rounded bg-emerald-600 text-white text-[11px] font-medium"
                        >
                          Approve Public
                        </button>
                      )}
                      {pt.visibility !== 'private' && (
                        <button
                          type="button"
                          onClick={() => moderatePortfolio(pt.id, 'private')}
                          className="px-2.5 py-1 rounded border border-slate-300 dark:border-blue-500/20 text-[11px] font-medium"
                        >
                          Set Private
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Recent Invitations */}
        {invitations.length > 0 && (
          <div className="p-6 rounded-xl border border-slate-200 dark:border-blue-500/20 bg-white dark:bg-[#0B1D33] space-y-3">
            <h2 className="font-display text-base font-bold">Recent Invitations</h2>
            <div className="divide-y divide-slate-100 dark:divide-blue-500/10 text-xs">
              {invitations.slice(0, 8).map((inv) => (
                <div key={inv.id} className="py-2 flex items-center justify-between gap-4">
                  <span>{inv.email} · <span className="font-mono">{inv.role}</span></span>
                  <span className="font-mono text-[#526477] dark:text-[#A8B8CC]">
                    {inv.accepted_at ? `Accepted ${inv.accepted_at.slice(0, 10)}` : 'Pending'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </PortalLayout>
  );
}
