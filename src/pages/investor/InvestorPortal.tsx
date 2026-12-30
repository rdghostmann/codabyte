import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, Download, FileText, MessageSquare } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { toast } from 'sonner';
import { PortalLayout } from '../../components/layout/PortalLayout';
import { SafeMediaImage, StatusIndicator } from '../../components/shared/Common';
import { SecuritySettingsPanel } from '../../components/shared/SecuritySettingsPanel';
import { useAuth } from '../../context/AuthContext';
import type { MilestoneItem, ProjectItem } from '../../types';

export function InvestorDashboardPage() {
  const { apiFetch } = useAuth();
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    apiFetch('/api/investor/overview').then(setData).catch((e) => toast.error(e.message));
  }, []);

  const m = data?.metrics || { totalAuthorized: 0, activeProjects: 0, completedProjects: 0, planningProjects: 0 };
  const projects: ProjectItem[] = data?.projects || [];

  return (
    <PortalLayout breadcrumbs={[{ label: 'Investor Overview' }]}>
      <div className="space-y-8">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold">Investor &amp; Partner Intelligence</h1>
          <p className="text-xs text-[#526477] dark:text-[#A8B8CC] mt-1">
            Verified project progress derived strictly from administrator-approved milestones and published reports.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Authorized Projects', value: m.totalAuthorized },
            { label: 'In Development / Review', value: m.activeProjects },
            { label: 'Completed', value: m.completedProjects },
            { label: 'Planning / Proposed', value: m.planningProjects },
          ].map((k) => (
            <div key={k.label} className="p-5 rounded-xl border border-slate-200 dark:border-blue-500/20 bg-white dark:bg-[#0B1D33]">
              <p className="text-xs text-[#526477] dark:text-[#A8B8CC]">{k.label}</p>
              <p className="font-display text-3xl font-bold tabular-nums mt-2">{k.value}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 p-6 rounded-xl border border-slate-200 dark:border-blue-500/20 bg-white dark:bg-[#0B1D33]">
            <h2 className="font-display text-base font-bold mb-4">Verified Milestone Completion (%)</h2>
            {projects.length === 0 ? (
              <p className="text-xs text-[#526477] dark:text-[#A8B8CC] py-12 text-center">
                No projects have been explicitly authorized for your account yet.
              </p>
            ) : (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={projects.map((p) => ({ name: p.title.slice(0, 18), progress: p.verified_progress }))}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
                    <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#94A3B8' }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#94A3B8' }} />
                    <Tooltip />
                    <Bar dataKey="progress" fill="#2563EB" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          <div className="lg:col-span-5 p-6 rounded-xl border border-slate-200 dark:border-blue-500/20 bg-white dark:bg-[#0B1D33] space-y-4">
            <h2 className="font-display text-base font-bold">Upcoming Verified Milestones</h2>
            {(data?.upcomingMilestones || []).length === 0 ? (
              <p className="text-xs text-[#526477] dark:text-[#A8B8CC]">No pending milestones on authorized projects.</p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-blue-500/10 text-xs">
                {(data?.upcomingMilestones || []).map((ms: MilestoneItem) => (
                  <div key={ms.id} className="py-3 flex items-center justify-between gap-2">
                    <div>
                      <p className="font-semibold">{ms.title}</p>
                      <p className="text-[#526477] dark:text-[#A8B8CC]">{ms.project_title} · Target {ms.target_date || 'TBD'}</p>
                    </div>
                    <StatusIndicator status={ms.status} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </PortalLayout>
  );
}

export function InvestorProjectsPage() {
  const { apiFetch } = useAuth();
  const [projects, setProjects] = useState<ProjectItem[]>([]);

  useEffect(() => {
    apiFetch('/api/investor/projects').then((d) => setProjects(d.projects || []));
  }, []);

  return (
    <PortalLayout breadcrumbs={[{ label: 'Authorized Projects' }]}>
      <div className="space-y-6">
        <h1 className="font-display text-2xl font-bold">Authorized Project Directory</h1>
        {projects.length === 0 ? (
          <div className="p-10 rounded-xl border border-slate-200 dark:border-blue-500/20 bg-white dark:bg-[#0B1D33] text-center text-sm text-[#526477] dark:text-[#A8B8CC]">
            No projects are currently assigned to your investor profile. Contact your NovaByte administrator for project access.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {projects.map((p) => (
              <Link
                key={p.id}
                to={`/investor/projects/${p.id}`}
                className="group rounded-xl overflow-hidden border border-slate-200 dark:border-blue-500/20 bg-white dark:bg-[#0B1D33] hover:border-[#2563EB] transition-colors flex flex-col"
              >
                <div className="aspect-[16/9] overflow-hidden border-b border-slate-200 dark:border-blue-500/15">
                  <SafeMediaImage src={p.cover_image} alt={p.title} className="w-full h-full object-cover" fallbackTitle={p.title} />
                </div>
                <div className="p-6 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#2563EB] dark:text-[#60A5FA] font-medium">{p.category}</span>
                    <StatusIndicator status={p.status} />
                  </div>
                  <h2 className="font-display text-lg font-bold">{p.title}</h2>
                  <p className="text-xs text-[#526477] dark:text-[#A8B8CC] line-clamp-2">{p.short_description}</p>
                  <div className="pt-2 space-y-1.5">
                    <div className="flex justify-between text-xs font-mono tabular-nums">
                      <span>Verified Progress</span>
                      <span>{p.verified_progress}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-200 dark:bg-[#071426] overflow-hidden">
                      <div className="h-full bg-[#2563EB]" style={{ width: `${p.verified_progress}%` }} />
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </PortalLayout>
  );
}

export function InvestorProjectDetailPage() {
  const { id } = useParams();
  const { apiFetch } = useAuth();
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState('');
  const [question, setQuestion] = useState('');

  const load = () => {
    apiFetch(`/api/investor/projects/${id}`)
      .then(setData)
      .catch((e) => setError(e.message));
  };

  useEffect(() => {
    load();
  }, [id]);

  const sendQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;
    await apiFetch(`/api/investor/projects/${id}/discussions`, {
      method: 'POST',
      body: JSON.stringify({ message: question }),
    });
    toast.success('Inquiry sent to project administrators.');
    setQuestion('');
    load();
  };

  const project: ProjectItem | undefined = data?.project;

  return (
    <PortalLayout breadcrumbs={[{ label: 'Projects', to: '/investor/projects' }, { label: project?.title || 'Project Overview' }]}>
      {error ? (
        <div className="p-8 rounded-xl border border-rose-500/30 bg-white dark:bg-[#0B1D33] text-sm text-rose-600 dark:text-rose-400">
          {error}
        </div>
      ) : !project ? (
        <div className="h-64 rounded-xl bg-white dark:bg-[#0B1D33] animate-pulse" />
      ) : (
        <div className="space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <Link to="/investor/projects" className="inline-flex items-center gap-1 text-xs text-[#2563EB] hover:underline mb-2">
                <ArrowLeft className="w-3.5 h-3.5" /> Back to Authorized Projects
              </Link>
              <h1 className="font-display text-2xl sm:text-3xl font-bold">{project.title}</h1>
              <p className="text-xs text-[#526477] dark:text-[#A8B8CC] mt-1">
                {project.category} · Stage: {project.stage} · <StatusIndicator status={project.status} /> · Access:{' '}
                <span className="font-mono">{data.accessLevel}</span>
              </p>
            </div>
            <div className="p-4 rounded-xl border border-slate-200 dark:border-blue-500/20 bg-white dark:bg-[#0B1D33] text-right">
              <p className="text-xs text-[#526477] dark:text-[#A8B8CC]">Verified Completion</p>
              <p className="font-display text-2xl font-bold font-mono tabular-nums text-[#2563EB] dark:text-[#60A5FA]">
                {project.verified_progress}%
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 rounded-xl border border-slate-200 dark:border-blue-500/20 bg-white dark:bg-[#0B1D33] space-y-2 text-xs">
              <h2 className="font-display text-base font-bold">Overview &amp; Objectives</h2>
              <p className="text-[#526477] dark:text-[#A8B8CC] leading-relaxed">{project.overview || project.short_description}</p>
              {project.vision_objectives && <p className="pt-2 text-[#0B1D33] dark:text-slate-200">{project.vision_objectives}</p>}
            </div>
            <div className="p-6 rounded-xl border border-slate-200 dark:border-blue-500/20 bg-white dark:bg-[#0B1D33] space-y-2 text-xs">
              <h2 className="font-display text-base font-bold">Timeline &amp; Scope</h2>
              <p><span className="text-[#526477] dark:text-[#A8B8CC]">Start Date:</span> <span className="font-mono">{project.start_date || '—'}</span></p>
              <p><span className="text-[#526477] dark:text-[#A8B8CC]">Planned Completion:</span> <span className="font-mono">{project.target_end_date || '—'}</span></p>
              <p><span className="text-[#526477] dark:text-[#A8B8CC]">Actual Completion:</span> <span className="font-mono">{project.actual_end_date || 'In Progress'}</span></p>
              <p className="pt-2 font-mono text-[#2563EB] dark:text-[#60A5FA]">{project.technologies.join(' · ')}</p>
            </div>
          </div>

          {/* Verified Milestone Timeline */}
          <div className="p-6 rounded-xl border border-slate-200 dark:border-blue-500/20 bg-white dark:bg-[#0B1D33] space-y-4">
            <h2 className="font-display text-base font-bold">Verified Milestone Timeline</h2>
            {(data.milestones || []).length === 0 ? (
              <p className="text-xs text-[#526477] dark:text-[#A8B8CC]">No administrator-approved milestones published yet.</p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-blue-500/10 text-xs">
                {(data.milestones || []).map((m: MilestoneItem) => (
                  <div key={m.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <p className="font-semibold">{m.title}</p>
                      <p className="text-[#526477] dark:text-[#A8B8CC]">{m.description}</p>
                      <p className="font-mono text-[11px] text-[#526477] dark:text-[#A8B8CC] mt-1">
                        Planned: {m.target_date || 'TBD'} · Actual: {m.actual_date || 'Pending'} {m.approved_by ? `· Verified by ${m.approved_by}` : ''}
                      </p>
                    </div>
                    <StatusIndicator status={m.status} />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Progress Updates & Deliverables */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="p-6 rounded-xl border border-slate-200 dark:border-blue-500/20 bg-white dark:bg-[#0B1D33] space-y-4">
              <h2 className="font-display text-base font-bold">Approved Progress Reports</h2>
              {(data.updates || []).length === 0 ? (
                <p className="text-xs text-[#526477] dark:text-[#A8B8CC]">No approved updates published yet.</p>
              ) : (
                <div className="space-y-3 text-xs">
                  {(data.updates || []).map((u: any) => (
                    <div key={u.id} className="p-3.5 rounded-lg bg-[#F5F8FC] dark:bg-[#071426] space-y-1">
                      <div className="flex justify-between">
                        <span className="font-semibold">{u.title}</span>
                        <span className="font-mono text-[11px] text-[#526477] dark:text-[#A8B8CC]">{u.created_at.slice(0, 10)}</span>
                      </div>
                      <p className="text-[#526477] dark:text-[#A8B8CC]">{u.summary}</p>
                      {u.challenges_blockers && <p className="text-amber-600 dark:text-amber-400">Note: {u.challenges_blockers}</p>}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="p-6 rounded-xl border border-slate-200 dark:border-blue-500/20 bg-white dark:bg-[#0B1D33] space-y-4">
              <h2 className="font-display text-base font-bold">Authorized Deliverables &amp; Q&amp;A</h2>
              {(data.deliverables || []).length === 0 ? (
                <p className="text-xs text-[#526477] dark:text-[#A8B8CC]">No investor-facing deliverables published yet.</p>
              ) : (
                <div className="space-y-2 text-xs">
                  {(data.deliverables || []).map((d: any) => (
                    <div key={d.id} className="p-3 rounded-lg bg-[#F5F8FC] dark:bg-[#071426] flex items-center justify-between gap-2">
                      <div>
                        <p className="font-semibold">{d.title}</p>
                        <p className="text-[#526477] dark:text-[#A8B8CC]">{d.doc_type}</p>
                      </div>
                      {data.accessLevel === 'download' && d.file_url && (
                        <a href={d.file_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[#2563EB] font-semibold">
                          <Download className="w-3.5 h-3.5" /> Open
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              )}

              <div className="pt-4 border-t border-slate-200 dark:border-blue-500/15 space-y-3">
                <h3 className="font-display text-sm font-bold flex items-center gap-1.5">
                  <MessageSquare className="w-4 h-4 text-[#2563EB]" /> Investor–Admin Channel
                </h3>
                <div className="space-y-2 max-h-44 overflow-y-auto text-xs">
                  {(data.discussions || []).map((m: any) => (
                    <div key={m.id} className="p-2.5 rounded-lg bg-[#F5F8FC] dark:bg-[#071426]">
                      <div className="flex justify-between text-[11px] text-[#526477] dark:text-[#A8B8CC]">
                        <span className="font-semibold text-[#0B1D33] dark:text-white">{m.author_name}</span>
                        <span>{m.created_at.slice(0, 16)}</span>
                      </div>
                      <p className="mt-1">{m.message}</p>
                    </div>
                  ))}
                </div>
                <form onSubmit={sendQuestion} className="flex gap-2">
                  <input
                    type="text"
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    placeholder="Ask a question or request clarification..."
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

export function InvestorReportsPage() {
  const { apiFetch } = useAuth();
  const [deliverables, setDeliverables] = useState<any[]>([]);
  useEffect(() => {
    apiFetch('/api/investor/reports').then((d) => setDeliverables(d.deliverables || []));
  }, []);

  return (
    <PortalLayout breadcrumbs={[{ label: 'Authorized Reports' }]}>
      <div className="space-y-6">
        <h1 className="font-display text-2xl font-bold">Authorized Reports &amp; Documents</h1>
        {deliverables.length === 0 ? (
          <div className="p-8 rounded-xl border border-slate-200 dark:border-blue-500/20 bg-white dark:bg-[#0B1D33] text-xs text-[#526477] dark:text-[#A8B8CC]">
            No approved reports available yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {deliverables.map((d) => (
              <div key={d.id} className="p-5 rounded-xl border border-slate-200 dark:border-blue-500/20 bg-white dark:bg-[#0B1D33] flex items-center justify-between gap-4 text-xs">
                <div className="flex items-start gap-3">
                  <FileText className="w-5 h-5 text-[#2563EB] shrink-0" />
                  <div>
                    <p className="font-semibold">{d.title}</p>
                    <p className="text-[#526477] dark:text-[#A8B8CC]">{d.project_title} · {d.doc_type}</p>
                  </div>
                </div>
                {d.file_url && d.access_level === 'download' && (
                  <a href={d.file_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[#2563EB] font-semibold">
                    Open <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </PortalLayout>
  );
}

export function InvestorMessagesPage() {
  const { apiFetch } = useAuth();
  const [messages, setMessages] = useState<any[]>([]);
  useEffect(() => {
    apiFetch('/api/investor/messages').then((d) => setMessages(d.messages || []));
  }, []);

  return (
    <PortalLayout breadcrumbs={[{ label: 'Messages' }]}>
      <div className="space-y-6">
        <h1 className="font-display text-2xl font-bold">Project Communications</h1>
        <div className="rounded-xl border border-slate-200 dark:border-blue-500/20 bg-white dark:bg-[#0B1D33] divide-y divide-slate-100 dark:divide-blue-500/10 text-xs">
          {messages.length === 0 ? (
            <p className="p-8 text-[#526477] dark:text-[#A8B8CC]">No project messages yet. Open any authorized project to ask questions.</p>
          ) : (
            messages.map((m) => (
              <div key={m.id} className="p-4 space-y-1">
                <div className="flex justify-between">
                  <Link to={`/investor/projects/${m.project_id}`} className="font-semibold text-[#2563EB] hover:underline">
                    {m.project_title}
                  </Link>
                  <span className="font-mono text-[#526477] dark:text-[#A8B8CC]">{m.created_at.slice(0, 16)}</span>
                </div>
                <p className="font-medium">{m.author_name}:</p>
                <p className="text-[#526477] dark:text-[#A8B8CC]">{m.message}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </PortalLayout>
  );
}

export function InvestorProfilePage() {
  const { apiFetch } = useAuth();
  const [fullName, setFullName] = useState('');
  const [organization, setOrganization] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [interests, setInterests] = useState('');
  const [bio, setBio] = useState('');

  useEffect(() => {
    apiFetch('/api/investor/profile').then((d) => {
      setFullName(d.user?.full_name || '');
      setOrganization(d.profile?.organization || '');
      setContactPhone(d.profile?.contact_phone || '');
      setInterests(d.profile?.interests || '');
      setBio(d.profile?.bio || '');
    });
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch('/api/investor/profile', {
      method: 'PUT',
      body: JSON.stringify({ full_name: fullName, organization, contact_phone: contactPhone, interests, bio }),
    });
    toast.success('Investor profile saved.');
  };

  return (
    <PortalLayout breadcrumbs={[{ label: 'Organization Profile' }]}>
      <form onSubmit={handleSave} className="p-6 rounded-xl border border-slate-200 dark:border-blue-500/20 bg-white dark:bg-[#0B1D33] space-y-4 max-w-xl text-xs">
        <h1 className="font-display text-xl font-bold">Investor &amp; Organization Profile</h1>
        <div>
          <label className="block mb-1 font-medium">Representative Name</label>
          <input type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426]" />
        </div>
        <div>
          <label className="block mb-1 font-medium">Organization / Fund Name</label>
          <input type="text" value={organization} onChange={(e) => setOrganization(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426]" />
        </div>
        <div>
          <label className="block mb-1 font-medium">Contact Phone</label>
          <input type="text" value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426]" />
        </div>
        <div>
          <label className="block mb-1 font-medium">Strategic Interests</label>
          <input type="text" value={interests} onChange={(e) => setInterests(e.target.value)} placeholder="FinTech, Cybersecurity, EdTech" className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426]" />
        </div>
        <div>
          <label className="block mb-1 font-medium">Partner Overview</label>
          <textarea rows={3} value={bio} onChange={(e) => setBio(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426]" />
        </div>
        <button type="submit" className="px-5 py-2.5 rounded-lg bg-[#2563EB] text-white font-semibold">
          Save Profile
        </button>
      </form>
    </PortalLayout>
  );
}

export function InvestorSettingsPage() {
  return (
    <PortalLayout breadcrumbs={[{ label: 'Security Settings' }]}>
      <SecuritySettingsPanel />
    </PortalLayout>
  );
}
