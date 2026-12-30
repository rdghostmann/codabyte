import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Plus, Trash2, Users } from 'lucide-react';
import { toast } from 'sonner';
import { PortalLayout } from '../../components/layout/PortalLayout';
import { StatusIndicator } from '../../components/shared/Common';
import { useAuth } from '../../context/AuthContext';
import type { MilestoneItem, ProjectItem } from '../../types';

export function AdminProjectsPage() {
  const { apiFetch } = useAuth();
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [showCreate, setShowCreate] = useState(false);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Web Development');
  const [status, setStatus] = useState('Planning');
  const [shortDesc, setShortDesc] = useState('');
  const [techInput, setTechInput] = useState('TypeScript, React, Node.js');
  const [coverImage, setCoverImage] = useState('/src/assets/images/project_fintech_1795685836599.jpg');
  const [isFeatured, setIsFeatured] = useState(false);

  const loadProjects = () => {
    apiFetch('/api/admin/projects').then((d) => setProjects(d.projects || [])).catch((e) => toast.error(e.message));
  };

  useEffect(() => {
    loadProjects();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/api/admin/projects', {
        method: 'POST',
        body: JSON.stringify({
          title,
          category,
          status,
          short_description: shortDesc,
          technologies: techInput.split(',').map((s) => s.trim()).filter(Boolean),
          cover_image: coverImage,
          is_featured: isFeatured,
          is_published: true,
        }),
      });
      toast.success('Project created in central engine.');
      setTitle('');
      setShortDesc('');
      setShowCreate(false);
      loadProjects();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const handleDelete = async (id: string) => {
    await apiFetch(`/api/admin/projects/${id}`, { method: 'DELETE' });
    toast.success('Project removed.');
    loadProjects();
  };

  return (
    <PortalLayout
      breadcrumbs={[{ label: 'Projects' }]}
      actions={
        <button
          type="button"
          onClick={() => setShowCreate(!showCreate)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#2563EB] text-white text-xs font-semibold"
        >
          <Plus className="w-3.5 h-3.5" /> New Project
        </button>
      }
    >
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold">Central Project Management Engine</h1>
          <p className="text-xs text-[#526477] dark:text-[#A8B8CC] mt-1">
            Single source of truth shared across Public Portfolio, Developer Assignments, and Investor Visibility.
          </p>
        </div>

        {showCreate && (
          <form onSubmit={handleCreate} className="p-6 rounded-xl border border-slate-200 dark:border-blue-500/20 bg-white dark:bg-[#0B1D33] space-y-4">
            <h2 className="font-display text-base font-bold">Create Official Project</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <input
                type="text"
                required
                placeholder="Project Title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="px-3 py-2 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426] text-xs"
              />
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="px-3 py-2 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426] text-xs"
              >
                <option value="Web Development">Web Development</option>
                <option value="Python Automation">Python Automation</option>
                <option value="Cybersecurity Solutions">Cybersecurity Solutions</option>
                <option value="Technology Education">Technology Education</option>
              </select>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="px-3 py-2 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426] text-xs"
              >
                <option value="Proposed">Proposed</option>
                <option value="Planning">Planning</option>
                <option value="In Progress">In Progress</option>
                <option value="Under Review">Under Review</option>
                <option value="Completed">Completed</option>
                <option value="On Hold">On Hold</option>
              </select>
            </div>
            <textarea
              required
              rows={2}
              placeholder="Short description..."
              value={shortDesc}
              onChange={(e) => setShortDesc(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426] text-xs"
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <input
                type="text"
                placeholder="Technologies (comma-separated)"
                value={techInput}
                onChange={(e) => setTechInput(e.target.value)}
                className="px-3 py-2 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426] text-xs"
              />
              <input
                type="text"
                placeholder="Cover Image URL"
                value={coverImage}
                onChange={(e) => setCoverImage(e.target.value)}
                className="px-3 py-2 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426] text-xs"
              />
            </div>
            <label className="inline-flex items-center gap-2 text-xs">
              <input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} />
              Feature on Public Homepage
            </label>
            <div className="flex gap-2">
              <button type="submit" className="px-4 py-2 rounded-lg bg-[#2563EB] text-white text-xs font-semibold">
                Save Project
              </button>
              <button type="button" onClick={() => setShowCreate(false)} className="px-4 py-2 rounded-lg border border-slate-200 dark:border-blue-500/20 text-xs">
                Cancel
              </button>
            </div>
          </form>
        )}

        <div className="rounded-xl border border-slate-200 dark:border-blue-500/20 bg-white dark:bg-[#0B1D33] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F5F8FC] dark:bg-[#071426] text-[#526477] dark:text-[#A8B8CC]">
                <tr>
                  <th className="px-4 py-3 font-medium">Project</th>
                  <th className="px-4 py-3 font-medium">Category</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Verified Progress</th>
                  <th className="px-4 py-3 font-medium text-right">Manage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-blue-500/10">
                {projects.map((p) => (
                  <tr key={p.id}>
                    <td className="px-4 py-3">
                      <Link to={`/dashboard/projects/${p.id}`} className="font-semibold text-[#0B1D33] dark:text-white hover:text-[#2563EB]">
                        {p.title}
                      </Link>
                      <p className="text-[11px] text-[#526477] dark:text-[#A8B8CC]">
                        {p.is_featured ? 'Featured · ' : ''}{p.is_published ? 'Published' : 'Unpublished'}{p.is_demo ? ' · Demo' : ''}
                      </p>
                    </td>
                    <td className="px-4 py-3">{p.category}</td>
                    <td className="px-4 py-3"><StatusIndicator status={p.status} /></td>
                    <td className="px-4 py-3 font-mono tabular-nums">
                      {p.verified_progress}% ({p.milestone_completed}/{p.milestone_total})
                    </td>
                    <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                      <Link
                        to={`/dashboard/projects/${p.id}`}
                        className="inline-block px-3 py-1 rounded bg-[#2563EB] text-white text-[11px] font-semibold"
                      >
                        Open Engine
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDelete(p.id)}
                        aria-label="Delete project"
                        className="p-1.5 rounded text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </PortalLayout>
  );
}

export function AdminProjectDetailPage() {
  const { id } = useParams();
  const { apiFetch } = useAuth();
  const [data, setData] = useState<any>(null);
  const [allUsers, setAllUsers] = useState<any[]>([]);

  const [devUserId, setDevUserId] = useState('');
  const [devRole, setDevRole] = useState('Full-Stack Engineer');

  const [invUserId, setInvUserId] = useState('');
  const [invLevel, setInvLevel] = useState<'read_only' | 'download'>('read_only');
  const [invExpiry, setInvExpiry] = useState('');

  const [msTitle, setMsTitle] = useState('');
  const [msDate, setMsDate] = useState('');
  const [msStatus, setMsStatus] = useState('In Progress');

  const [updTitle, setUpdTitle] = useState('');
  const [updSummary, setUpdSummary] = useState('');
  const [updInvestorVisible, setUpdInvestorVisible] = useState(true);

  const [msgText, setMsgText] = useState('');
  const [msgChannel, setMsgChannel] = useState<'investor' | 'internal'>('investor');

  const load = async () => {
    try {
      const [pRes, uRes] = await Promise.all([
        apiFetch(`/api/admin/projects/${id}`),
        apiFetch('/api/admin/users'),
      ]);
      setData(pRes);
      setAllUsers(uRes.users || []);
    } catch (e: any) {
      toast.error(e.message);
    }
  };

  useEffect(() => {
    load();
  }, [id]);

  const assignDev = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!devUserId) return;
    await apiFetch(`/api/admin/projects/${id}/assignments`, {
      method: 'POST',
      body: JSON.stringify({ developer_user_id: devUserId, contribution_role: devRole, access_level: 'contributor' }),
    });
    toast.success('Developer assigned.');
    load();
  };

  const grantInvestor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!invUserId) return;
    await apiFetch(`/api/admin/projects/${id}/investor-access`, {
      method: 'POST',
      body: JSON.stringify({ investor_user_id: invUserId, access_level: invLevel, expires_at: invExpiry }),
    });
    toast.success('Investor access granted.');
    load();
  };

  const createMilestone = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch(`/api/admin/projects/${id}/milestones`, {
      method: 'POST',
      body: JSON.stringify({
        title: msTitle,
        target_date: msDate,
        status: msStatus,
        approval_status: 'approved',
      }),
    });
    toast.success('Milestone added.');
    setMsTitle('');
    load();
  };

  const toggleMilestoneApproval = async (m: MilestoneItem, nextStatus: MilestoneItem['status'], approval: 'approved' | 'pending') => {
    await apiFetch(`/api/admin/projects/${id}/milestones/${m.id}`, {
      method: 'PUT',
      body: JSON.stringify({
        title: m.title,
        description: m.description,
        target_date: m.target_date,
        actual_date: nextStatus === 'Completed' ? new Date().toISOString().slice(0, 10) : m.actual_date,
        status: nextStatus,
        approval_status: approval,
      }),
    });
    toast.success('Milestone updated.');
    load();
  };

  const publishUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch(`/api/admin/projects/${id}/updates`, {
      method: 'POST',
      body: JSON.stringify({ title: updTitle, summary: updSummary, investor_visible: updInvestorVisible }),
    });
    toast.success('Progress report published.');
    setUpdTitle('');
    setUpdSummary('');
    load();
  };

  const approveUpdate = async (updateId: string, investorVisible: boolean) => {
    await apiFetch(`/api/admin/projects/${id}/updates/${updateId}`, {
      method: 'PATCH',
      body: JSON.stringify({ approval_status: 'approved', investor_visible: investorVisible }),
    });
    toast.success('Update approved.');
    load();
  };

  const approveDeliverable = async (delId: string, approvalStatus: string, investorVisible: boolean) => {
    await apiFetch(`/api/admin/projects/${id}/deliverables/${delId}`, {
      method: 'PATCH',
      body: JSON.stringify({ approval_status: approvalStatus, investor_visible: investorVisible }),
    });
    toast.success('Deliverable reviewed.');
    load();
  };

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!msgText.trim()) return;
    await apiFetch(`/api/admin/projects/${id}/discussions`, {
      method: 'POST',
      body: JSON.stringify({ channel: msgChannel, message: msgText }),
    });
    setMsgText('');
    load();
  };

  const project: ProjectItem | undefined = data?.project;
  const developers = allUsers.filter((u) => ['developer', 'team_member', 'admin'].includes(u.role) && u.status === 'active');
  const investors = allUsers.filter((u) => u.role === 'investor' && u.status === 'active');

  return (
    <PortalLayout breadcrumbs={[{ label: 'Projects', to: '/dashboard/projects' }, { label: project?.title || 'Project Engine' }]}>
      {!project ? (
        <div className="h-48 rounded-xl bg-white dark:bg-[#0B1D33] animate-pulse" />
      ) : (
        <div className="space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <Link to="/dashboard/projects" className="inline-flex items-center gap-1 text-xs text-[#2563EB] hover:underline mb-2">
                <ArrowLeft className="w-3.5 h-3.5" /> Back to Projects
              </Link>
              <h1 className="font-display text-2xl font-bold">{project.title}</h1>
              <p className="text-xs text-[#526477] dark:text-[#A8B8CC] mt-1">
                {project.category} · <StatusIndicator status={project.status} /> · Verified Progress:{' '}
                <span className="font-mono font-semibold">{project.verified_progress}%</span>
              </p>
            </div>
          </div>

          {/* Assignments & Investor Access */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="p-6 rounded-xl border border-slate-200 dark:border-blue-500/20 bg-white dark:bg-[#0B1D33] space-y-4">
              <h2 className="font-display text-base font-bold flex items-center gap-2">
                <Users className="w-4 h-4 text-[#2563EB]" /> Assigned Developers
              </h2>
              <form onSubmit={assignDev} className="flex flex-wrap gap-2">
                <select
                  value={devUserId}
                  onChange={(e) => setDevUserId(e.target.value)}
                  className="flex-1 min-w-[160px] px-3 py-2 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426] text-xs"
                >
                  <option value="">Select Developer...</option>
                  {developers.map((d) => (
                    <option key={d.id} value={d.id}>{d.full_name} ({d.email})</option>
                  ))}
                </select>
                <input
                  type="text"
                  value={devRole}
                  onChange={(e) => setDevRole(e.target.value)}
                  placeholder="Role"
                  className="w-36 px-3 py-2 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426] text-xs"
                />
                <button type="submit" className="px-3.5 py-2 rounded-lg bg-[#2563EB] text-white text-xs font-semibold">
                  Assign
                </button>
              </form>
              <div className="divide-y divide-slate-100 dark:divide-blue-500/10 text-xs">
                {(data.assignments || []).map((a: any) => (
                  <div key={a.id} className="py-2.5 flex items-center justify-between">
                    <div>
                      <p className="font-semibold">{a.full_name}</p>
                      <p className="text-[#526477] dark:text-[#A8B8CC]">{a.contribution_role}</p>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await apiFetch(`/api/admin/projects/${id}/assignments/${a.id}`, { method: 'DELETE' });
                        load();
                      }}
                      className="text-rose-600 hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-6 rounded-xl border border-slate-200 dark:border-blue-500/20 bg-white dark:bg-[#0B1D33] space-y-4">
              <h2 className="font-display text-base font-bold">Authorized Investor Access</h2>
              <form onSubmit={grantInvestor} className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <select
                  value={invUserId}
                  onChange={(e) => setInvUserId(e.target.value)}
                  className="px-3 py-2 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426] text-xs"
                >
                  <option value="">Select Investor...</option>
                  {investors.map((inv) => (
                    <option key={inv.id} value={inv.id}>{inv.full_name} ({inv.investor_org || inv.email})</option>
                  ))}
                </select>
                <select
                  value={invLevel}
                  onChange={(e) => setInvLevel(e.target.value as any)}
                  className="px-3 py-2 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426] text-xs"
                >
                  <option value="read_only">Read Only</option>
                  <option value="download">Read &amp; Download</option>
                </select>
                <button type="submit" className="px-3.5 py-2 rounded-lg bg-[#2563EB] text-white text-xs font-semibold">
                  Grant Access
                </button>
              </form>
              <input
                type="date"
                value={invExpiry}
                onChange={(e) => setInvExpiry(e.target.value)}
                title="Optional access expiry date"
                className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426] text-xs"
              />
              <div className="divide-y divide-slate-100 dark:divide-blue-500/10 text-xs">
                {(data.investorAccess || []).map((ia: any) => (
                  <div key={ia.id} className="py-2.5 flex items-center justify-between">
                    <div>
                      <p className="font-semibold">{ia.full_name} · {ia.organization}</p>
                      <p className="font-mono text-[#526477] dark:text-[#A8B8CC]">
                        {ia.access_level} · <StatusIndicator status={ia.status} />
                      </p>
                    </div>
                    {ia.status === 'active' && (
                      <button
                        type="button"
                        onClick={async () => {
                          await apiFetch(`/api/admin/projects/${id}/investor-access/${ia.id}`, { method: 'DELETE' });
                          load();
                        }}
                        className="text-rose-600 hover:underline"
                      >
                        Revoke
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Milestones */}
          <div className="p-6 rounded-xl border border-slate-200 dark:border-blue-500/20 bg-white dark:bg-[#0B1D33] space-y-4">
            <h2 className="font-display text-base font-bold">Project Milestones (Verified Progress Engine)</h2>
            <form onSubmit={createMilestone} className="flex flex-wrap gap-2">
              <input
                type="text"
                required
                placeholder="Milestone Title"
                value={msTitle}
                onChange={(e) => setMsTitle(e.target.value)}
                className="flex-1 min-w-[200px] px-3 py-2 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426] text-xs"
              />
              <input
                type="date"
                value={msDate}
                onChange={(e) => setMsDate(e.target.value)}
                className="px-3 py-2 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426] text-xs"
              />
              <select
                value={msStatus}
                onChange={(e) => setMsStatus(e.target.value)}
                className="px-3 py-2 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426] text-xs"
              >
                <option value="Not Started">Not Started</option>
                <option value="In Progress">In Progress</option>
                <option value="Awaiting Review">Awaiting Review</option>
                <option value="Completed">Completed</option>
              </select>
              <button type="submit" className="px-4 py-2 rounded-lg bg-[#2563EB] text-white text-xs font-semibold">
                Add Milestone
              </button>
            </form>
            <div className="divide-y divide-slate-100 dark:divide-blue-500/10 text-xs">
              {(data.milestones || []).map((m: MilestoneItem) => (
                <div key={m.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold">{m.title}</p>
                    <p className="text-[#526477] dark:text-[#A8B8CC]">
                      Target: {m.target_date || 'TBD'} · Actual: {m.actual_date || 'Pending'} ·{' '}
                      <StatusIndicator status={m.status} /> · Approval: <StatusIndicator status={m.approval_status} />
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => toggleMilestoneApproval(m, 'Completed', 'approved')}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-600 text-white font-medium"
                    >
                      <CheckCircle2 className="w-3 h-3" /> Mark Completed &amp; Approve
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Progress Updates & Deliverables */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="p-6 rounded-xl border border-slate-200 dark:border-blue-500/20 bg-white dark:bg-[#0B1D33] space-y-4">
              <h2 className="font-display text-base font-bold">Progress Reports &amp; Developer Updates</h2>
              <form onSubmit={publishUpdate} className="space-y-3 pb-4 border-b border-slate-200 dark:border-blue-500/15">
                <input
                  type="text"
                  required
                  placeholder="Report / Update Title"
                  value={updTitle}
                  onChange={(e) => setUpdTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426] text-xs"
                />
                <textarea
                  required
                  rows={2}
                  placeholder="Summary of verified progress..."
                  value={updSummary}
                  onChange={(e) => setUpdSummary(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426] text-xs"
                />
                <div className="flex items-center justify-between">
                  <label className="inline-flex items-center gap-2 text-xs">
                    <input
                      type="checkbox"
                      checked={updInvestorVisible}
                      onChange={(e) => setUpdInvestorVisible(e.target.checked)}
                    />
                    Publish to Authorized Investors
                  </label>
                  <button type="submit" className="px-3.5 py-2 rounded-lg bg-[#2563EB] text-white text-xs font-semibold">
                    Publish Report
                  </button>
                </div>
              </form>
              <div className="space-y-3 text-xs max-h-72 overflow-y-auto">
                {(data.updates || []).map((u: any) => (
                  <div key={u.id} className="p-3 rounded-lg bg-[#F5F8FC] dark:bg-[#071426] space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold">{u.title}</span>
                      <StatusIndicator status={u.approval_status} />
                    </div>
                    <p className="text-[#526477] dark:text-[#A8B8CC]">{u.summary}</p>
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-[11px] text-[#526477] dark:text-[#A8B8CC]">
                        By {u.author_name} · {u.investor_visible ? 'Investor Visible' : 'Internal Only'}
                      </span>
                      {u.approval_status === 'pending' && (
                        <button
                          type="button"
                          onClick={() => approveUpdate(u.id, true)}
                          className="text-[#2563EB] font-semibold hover:underline"
                        >
                          Approve &amp; Share with Investors
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-6 rounded-xl border border-slate-200 dark:border-blue-500/20 bg-white dark:bg-[#0B1D33] space-y-4">
              <h2 className="font-display text-base font-bold">Deliverables &amp; Discussions</h2>
              <div className="space-y-2 text-xs max-h-40 overflow-y-auto">
                {(data.deliverables || []).length === 0 ? (
                  <p className="text-[#526477] dark:text-[#A8B8CC]">No deliverables submitted yet.</p>
                ) : (
                  (data.deliverables || []).map((d: any) => (
                    <div key={d.id} className="p-3 rounded-lg bg-[#F5F8FC] dark:bg-[#071426] flex items-center justify-between gap-2">
                      <div>
                        <p className="font-semibold">{d.title}</p>
                        <p className="text-[#526477] dark:text-[#A8B8CC]">{d.submitter_name} · <StatusIndicator status={d.approval_status} /></p>
                      </div>
                      {d.approval_status !== 'approved' && (
                        <button
                          type="button"
                          onClick={() => approveDeliverable(d.id, 'approved', true)}
                          className="px-2.5 py-1 rounded bg-emerald-600 text-white font-medium"
                        >
                          Approve
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>

              <div className="pt-4 border-t border-slate-200 dark:border-blue-500/15 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-sm font-bold">Project Discussions</h3>
                  <select
                    value={msgChannel}
                    onChange={(e) => setMsgChannel(e.target.value as any)}
                    className="px-2 py-1 rounded border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426] text-xs"
                  >
                    <option value="investor">Investor Channel</option>
                    <option value="internal">Internal Team Channel</option>
                  </select>
                </div>
                <div className="space-y-2 max-h-40 overflow-y-auto text-xs">
                  {(data.discussions || []).map((m: any) => (
                    <div key={m.id} className="p-2.5 rounded-lg bg-[#F5F8FC] dark:bg-[#071426]">
                      <div className="flex items-center justify-between text-[11px] text-[#526477] dark:text-[#A8B8CC]">
                        <span className="font-semibold text-[#0B1D33] dark:text-white">{m.author_name} ({m.channel})</span>
                        <span>{m.created_at.slice(0, 16)}</span>
                      </div>
                      <p className="mt-1">{m.message}</p>
                    </div>
                  ))}
                </div>
                <form onSubmit={sendMessage} className="flex gap-2">
                  <input
                    type="text"
                    value={msgText}
                    onChange={(e) => setMsgText(e.target.value)}
                    placeholder={`Reply in ${msgChannel} channel...`}
                    className="flex-1 px-3 py-2 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426] text-xs"
                  />
                  <button type="submit" className="px-3.5 py-2 rounded-lg bg-[#2563EB] text-white text-xs font-semibold">
                    Send
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}
    </PortalLayout>
  );
}

export function AdminMilestonesPage() {
  const { apiFetch } = useAuth();
  const [milestones, setMilestones] = useState<MilestoneItem[]>([]);
  useEffect(() => {
    apiFetch('/api/admin/milestones').then((d) => setMilestones(d.milestones || []));
  }, []);

  return (
    <PortalLayout breadcrumbs={[{ label: 'Milestones' }]}>
      <div className="space-y-6">
        <h1 className="font-display text-2xl font-bold">Cross-Project Milestones</h1>
        <div className="rounded-xl border border-slate-200 dark:border-blue-500/20 bg-white dark:bg-[#0B1D33] overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F5F8FC] dark:bg-[#071426] text-[#526477] dark:text-[#A8B8CC]">
              <tr>
                <th className="px-4 py-3 font-medium">Milestone</th>
                <th className="px-4 py-3 font-medium">Project</th>
                <th className="px-4 py-3 font-medium">Target Date</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Approval</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-blue-500/10">
              {milestones.map((m) => (
                <tr key={m.id}>
                  <td className="px-4 py-3 font-semibold">{m.title}</td>
                  <td className="px-4 py-3">
                    <Link to={`/dashboard/projects/${m.project_id}`} className="text-[#2563EB] hover:underline">
                      {m.project_title}
                    </Link>
                  </td>
                  <td className="px-4 py-3 font-mono tabular-nums">{m.target_date || '—'}</td>
                  <td className="px-4 py-3"><StatusIndicator status={m.status} /></td>
                  <td className="px-4 py-3"><StatusIndicator status={m.approval_status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </PortalLayout>
  );
}

export function AdminReportsPage() {
  const { apiFetch } = useAuth();
  const [data, setData] = useState<{ updates: any[]; deliverables: any[] }>({ updates: [], deliverables: [] });
  useEffect(() => {
    apiFetch('/api/admin/reports').then(setData);
  }, []);

  return (
    <PortalLayout breadcrumbs={[{ label: 'Reports & Deliverables' }]}>
      <div className="space-y-8">
        <h1 className="font-display text-2xl font-bold">Project Progress Reports &amp; Deliverables</h1>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="p-6 rounded-xl border border-slate-200 dark:border-blue-500/20 bg-white dark:bg-[#0B1D33] space-y-3">
            <h2 className="font-display text-base font-bold">Published &amp; Pending Updates ({data.updates.length})</h2>
            <div className="divide-y divide-slate-100 dark:divide-blue-500/10 text-xs">
              {data.updates.map((u) => (
                <div key={u.id} className="py-3">
                  <div className="flex justify-between">
                    <Link to={`/dashboard/projects/${u.project_id}`} className="font-semibold text-[#2563EB] hover:underline">{u.title}</Link>
                    <StatusIndicator status={u.approval_status} />
                  </div>
                  <p className="text-[#526477] dark:text-[#A8B8CC] mt-1">{u.project_title} · {u.author_name}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="p-6 rounded-xl border border-slate-200 dark:border-blue-500/20 bg-white dark:bg-[#0B1D33] space-y-3">
            <h2 className="font-display text-base font-bold">Submitted Deliverables ({data.deliverables.length})</h2>
            <div className="divide-y divide-slate-100 dark:divide-blue-500/10 text-xs">
              {data.deliverables.map((d) => (
                <div key={d.id} className="py-3">
                  <div className="flex justify-between">
                    <Link to={`/dashboard/projects/${d.project_id}`} className="font-semibold text-[#2563EB] hover:underline">{d.title}</Link>
                    <StatusIndicator status={d.approval_status} />
                  </div>
                  <p className="text-[#526477] dark:text-[#A8B8CC] mt-1">{d.project_title} · {d.doc_type}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </PortalLayout>
  );
}
