import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { PortalLayout } from '../../components/layout/PortalLayout';
import { SafeMediaImage, StatusIndicator } from '../../components/shared/Common';
import { SecuritySettingsPanel } from '../../components/shared/SecuritySettingsPanel';
import { useAuth } from '../../context/AuthContext';
import type { DeveloperPortfolioItem, DeveloperProfileItem, ProjectItem } from '../../types';

export function DeveloperDashboardPage() {
  const { apiFetch } = useAuth();
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    apiFetch('/api/developer/overview').then(setData).catch((e) => toast.error(e.message));
  }, []);

  const m = data?.metrics || { assignedProjects: 0, activeProjects: 0, completedProjects: 0, portfolioCount: 0, profileCompletion: 0 };
  const profile: DeveloperProfileItem | undefined = data?.profile;

  return (
    <PortalLayout
      breadcrumbs={[{ label: 'Developer Overview' }]}
      actions={
        profile?.username && (
          <Link
            to={`/developers/${profile.username}`}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-blue-500/20 text-xs font-medium hover:border-[#2563EB]"
          >
            Public Profile <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        )
      }
    >
      <div className="space-y-8">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold">Engineering Workspace</h1>
          <p className="text-xs text-[#526477] dark:text-[#A8B8CC] mt-1">
            Manage assigned CodaByte projects, submit deliverables, and curate your independent developer portfolio.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Assigned Projects', value: m.assignedProjects },
            { label: 'Active Builds', value: m.activeProjects },
            { label: 'Portfolio Entries', value: m.portfolioCount },
            { label: 'Profile Completion', value: `${m.profileCompletion}%` },
          ].map((k) => (
            <div key={k.label} className="p-5 rounded-xl border border-slate-200 dark:border-blue-500/20 bg-white dark:bg-[#0B1D33]">
              <p className="text-xs text-[#526477] dark:text-[#A8B8CC]">{k.label}</p>
              <p className="font-display text-3xl font-bold tabular-nums mt-2">{k.value}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="p-6 rounded-xl border border-slate-200 dark:border-blue-500/20 bg-white dark:bg-[#0B1D33] space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold">Assigned CodaByte Projects</h2>
              <Link to="/developer/projects" className="text-xs text-[#2563EB] hover:underline">View All</Link>
            </div>
            {(data?.projects || []).length === 0 ? (
              <p className="text-xs text-[#526477] dark:text-[#A8B8CC]">No active project assignments yet.</p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-blue-500/10 text-xs">
                {(data?.projects || []).map((p: ProjectItem) => (
                  <Link key={p.id} to={`/developer/projects/${p.id}`} className="py-3 flex items-center justify-between hover:text-[#2563EB]">
                    <div>
                      <p className="font-semibold">{p.title}</p>
                      <p className="text-[#526477] dark:text-[#A8B8CC]">{p.contribution_role} · {p.category}</p>
                    </div>
                    <StatusIndicator status={p.status} />
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="p-6 rounded-xl border border-slate-200 dark:border-blue-500/20 bg-white dark:bg-[#0B1D33] space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold">My Personal Portfolio</h2>
              <Link to="/developer/portfolio/new" className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:underline">
                <Plus className="w-3.5 h-3.5" /> Add Project
              </Link>
            </div>
            {(data?.portfolios || []).length === 0 ? (
              <p className="text-xs text-[#526477] dark:text-[#A8B8CC]">Create your first personal portfolio project to showcase on your public developer profile.</p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-blue-500/10 text-xs">
                {(data?.portfolios || []).map((pt: DeveloperPortfolioItem) => (
                  <Link key={pt.id} to={`/developer/portfolio/${pt.id}/edit`} className="py-3 flex items-center justify-between hover:text-[#2563EB]">
                    <div>
                      <p className="font-semibold">{pt.title}</p>
                      <p className="text-[#526477] dark:text-[#A8B8CC]">{pt.category}</p>
                    </div>
                    <StatusIndicator status={pt.visibility} />
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </PortalLayout>
  );
}

export function DeveloperProjectsPage() {
  const { apiFetch } = useAuth();
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  useEffect(() => {
    apiFetch('/api/developer/projects').then((d) => setProjects(d.projects || []));
  }, []);

  return (
    <PortalLayout breadcrumbs={[{ label: 'Assigned Projects' }]}>
      <div className="space-y-6">
        <h1 className="font-display text-2xl font-bold">Assigned &amp; Accessible Projects</h1>
        {projects.length === 0 ? (
          <div className="p-8 rounded-xl border border-slate-200 dark:border-blue-500/20 bg-white dark:bg-[#0B1D33] text-xs text-[#526477] dark:text-[#A8B8CC]">
            You have no assigned projects yet. An administrator can assign you to CodaByte projects.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {projects.map((p) => (
              <Link
                key={p.id}
                to={`/developer/projects/${p.id}`}
                className="rounded-xl overflow-hidden border border-slate-200 dark:border-blue-500/20 bg-white dark:bg-[#0B1D33] hover:border-[#2563EB] flex flex-col"
              >
                <div className="aspect-[16/9] overflow-hidden border-b border-slate-200 dark:border-blue-500/15">
                  <SafeMediaImage src={p.cover_image} alt={p.title} className="w-full h-full object-cover" fallbackTitle={p.title} />
                </div>
                <div className="p-5 space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-[#2563EB] dark:text-[#60A5FA] font-medium">{p.contribution_role}</span>
                    <StatusIndicator status={p.status} />
                  </div>
                  <h2 className="font-display text-lg font-bold">{p.title}</h2>
                  <p className="text-[#526477] dark:text-[#A8B8CC] line-clamp-2">{p.short_description}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </PortalLayout>
  );
}

export function DeveloperProjectDetailPage() {
  const { id } = useParams();
  const { apiFetch } = useAuth();
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState('');

  const [updTitle, setUpdTitle] = useState('');
  const [updSummary, setUpdSummary] = useState('');
  const [delTitle, setDelTitle] = useState('');
  const [delUrl, setDelUrl] = useState('');
  const [msg, setMsg] = useState('');

  const load = () => {
    apiFetch(`/api/developer/projects/${id}`)
      .then(setData)
      .catch((e) => setError(e.message));
  };

  useEffect(() => {
    load();
  }, [id]);

  const submitUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch(`/api/developer/projects/${id}/updates`, {
      method: 'POST',
      body: JSON.stringify({ title: updTitle, summary: updSummary }),
    });
    toast.success('Progress update submitted for admin review.');
    setUpdTitle('');
    setUpdSummary('');
    load();
  };

  const submitDeliverable = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch(`/api/developer/projects/${id}/deliverables`, {
      method: 'POST',
      body: JSON.stringify({ title: delTitle, file_url: delUrl, doc_type: 'Implementation Deliverable' }),
    });
    toast.success('Deliverable submitted for review.');
    setDelTitle('');
    setDelUrl('');
    load();
  };

  const sendInternalMsg = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!msg.trim()) return;
    await apiFetch(`/api/developer/projects/${id}/discussions`, {
      method: 'POST',
      body: JSON.stringify({ message: msg }),
    });
    setMsg('');
    load();
  };

  const project: ProjectItem | undefined = data?.project;

  return (
    <PortalLayout breadcrumbs={[{ label: 'Projects', to: '/developer/projects' }, { label: project?.title || 'Workspace' }]}>
      {error ? (
        <div className="p-6 rounded-xl border border-rose-500/30 bg-white dark:bg-[#0B1D33] text-sm text-rose-600">{error}</div>
      ) : !project ? (
        <div className="h-64 rounded-xl bg-white dark:bg-[#0B1D33] animate-pulse" />
      ) : (
        <div className="space-y-8">
          <div>
            <Link to="/developer/projects" className="inline-flex items-center gap-1 text-xs text-[#2563EB] hover:underline mb-2">
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Assigned Projects
            </Link>
            <h1 className="font-display text-2xl font-bold">{project.title}</h1>
            <p className="text-xs text-[#526477] dark:text-[#A8B8CC] mt-1">
              {project.category} · <StatusIndicator status={project.status} /> · {project.technologies.join(' · ')}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <form onSubmit={submitUpdate} className="p-6 rounded-xl border border-slate-200 dark:border-blue-500/20 bg-white dark:bg-[#0B1D33] space-y-3 text-xs">
              <h2 className="font-display text-base font-bold">Submit Progress Update</h2>
              <input type="text" required placeholder="Update Title" value={updTitle} onChange={(e) => setUpdTitle(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426]" />
              <textarea required rows={3} placeholder="Engineering notes, implemented features, blockers..." value={updSummary} onChange={(e) => setUpdSummary(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426]" />
              <button type="submit" className="px-4 py-2 rounded-lg bg-[#2563EB] text-white font-semibold">Submit for Admin Review</button>
            </form>

            <form onSubmit={submitDeliverable} className="p-6 rounded-xl border border-slate-200 dark:border-blue-500/20 bg-white dark:bg-[#0B1D33] space-y-3 text-xs">
              <h2 className="font-display text-base font-bold">Submit Deliverable</h2>
              <input type="text" required placeholder="Deliverable Title" value={delTitle} onChange={(e) => setDelTitle(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426]" />
              <input type="url" placeholder="Artifact / Document URL (https://...)" value={delUrl} onChange={(e) => setDelUrl(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426]" />
              <button type="submit" className="px-4 py-2 rounded-lg bg-[#0B1D33] dark:bg-[#2563EB] text-white font-semibold">Submit Deliverable</button>
            </form>
          </div>

          <div className="p-6 rounded-xl border border-slate-200 dark:border-blue-500/20 bg-white dark:bg-[#0B1D33] space-y-4">
            <h2 className="font-display text-base font-bold">Internal Engineering Thread</h2>
            <div className="space-y-2 max-h-48 overflow-y-auto text-xs">
              {(data.discussions || []).map((m: any) => (
                <div key={m.id} className="p-2.5 rounded-lg bg-[#F5F8FC] dark:bg-[#071426]">
                  <p className="font-semibold">{m.author_name} <span className="font-mono font-normal text-[#526477] dark:text-[#A8B8CC]">· {m.created_at.slice(0, 16)}</span></p>
                  <p className="mt-1">{m.message}</p>
                </div>
              ))}
            </div>
            <form onSubmit={sendInternalMsg} className="flex gap-2">
              <input type="text" value={msg} onChange={(e) => setMsg(e.target.value)} placeholder="Internal team note..." className="flex-1 px-3 py-2 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426] text-xs" />
              <button type="submit" className="px-4 py-2 rounded-lg bg-[#2563EB] text-white text-xs font-semibold">Post</button>
            </form>
          </div>
        </div>
      )}
    </PortalLayout>
  );
}

export function DeveloperPortfolioListPage() {
  const { apiFetch } = useAuth();
  const [portfolios, setPortfolios] = useState<DeveloperPortfolioItem[]>([]);
  const [profile, setProfile] = useState<DeveloperProfileItem | null>(null);

  const load = () => {
    apiFetch('/api/developer/portfolio').then((d) => {
      setPortfolios(d.portfolios || []);
      setProfile(d.profile || null);
    });
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <PortalLayout
      breadcrumbs={[{ label: 'My Portfolio' }]}
      actions={
        <Link to="/developer/portfolio/new" className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#2563EB] text-white text-xs font-semibold">
          <Plus className="w-3.5 h-3.5" /> New Portfolio Project
        </Link>
      }
    >
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h1 className="font-display text-2xl font-bold">Personal Portfolio Manager</h1>
            <p className="text-xs text-[#526477] dark:text-[#A8B8CC]">
              Entries linked to official CodaByte projects require administrator moderation before public display.
            </p>
          </div>
          {profile?.username && (
            <Link to={`/developers/${profile.username}`} className="text-xs font-semibold text-[#2563EB] hover:underline">
              Preview /developers/{profile.username} &rarr;
            </Link>
          )}
        </div>

        {portfolios.length === 0 ? (
          <div className="p-8 rounded-xl border border-slate-200 dark:border-blue-500/20 bg-white dark:bg-[#0B1D33] text-center space-y-3">
            <p className="text-sm text-[#526477] dark:text-[#A8B8CC]">You have no portfolio entries yet.</p>
            <Link to="/developer/portfolio/new" className="inline-block px-4 py-2 rounded-lg bg-[#2563EB] text-white text-xs font-semibold">
              Add First Portfolio Entry
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {portfolios.map((item) => (
              <div key={item.id} className="rounded-xl overflow-hidden border border-slate-200 dark:border-blue-500/20 bg-white dark:bg-[#0B1D33] flex flex-col">
                <div className="aspect-[16/9] overflow-hidden border-b border-slate-200 dark:border-blue-500/15">
                  <SafeMediaImage src={item.cover_image} alt={item.title} className="w-full h-full object-cover" fallbackTitle={item.title} />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between space-y-3 text-xs">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-[#2563EB] font-medium">{item.category}</span>
                      <StatusIndicator status={item.visibility} />
                    </div>
                    <h2 className="font-display text-lg font-bold mt-1">{item.title}</h2>
                    <p className="text-[#526477] dark:text-[#A8B8CC] mt-1">{item.short_description}</p>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-blue-500/10">
                    <Link to={`/developer/portfolio/${item.id}/edit`} className="font-semibold text-[#2563EB] hover:underline">
                      Edit Entry
                    </Link>
                    <button
                      type="button"
                      onClick={async () => {
                        await apiFetch(`/api/developer/portfolio/${item.id}`, { method: 'DELETE' });
                        toast.success('Portfolio entry deleted.');
                        load();
                      }}
                      className="text-rose-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </PortalLayout>
  );
}

export function DeveloperPortfolioEditorPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const { apiFetch } = useAuth();
  const navigate = useNavigate();

  const [officialProjects, setOfficialProjects] = useState<{ id: string; title: string }[]>([]);
  const [title, setTitle] = useState('');
  const [shortDesc, setShortDesc] = useState('');
  const [detailedDesc, setDetailedDesc] = useState('');
  const [category, setCategory] = useState('Web Application');
  const [techTags, setTechTags] = useState('React, TypeScript, Node.js');
  const [roleContribution, setRoleContribution] = useState('Lead Developer');
  const [coverImage, setCoverImage] = useState('/src/assets/images/project_automation_1795685839125.jpg');
  const [liveUrl, setLiveUrl] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [officialProjectId, setOfficialProjectId] = useState('');
  const [visibility, setVisibility] = useState<'private' | 'pending_review' | 'public'>('public');

  useEffect(() => {
    apiFetch('/api/developer/portfolio').then((d) => setOfficialProjects(d.officialProjects || []));
    if (isEdit && id) {
      apiFetch(`/api/developer/portfolio/${id}`).then((d) => {
        const p: DeveloperPortfolioItem = d.portfolio;
        setTitle(p.title);
        setShortDesc(p.short_description);
        setDetailedDesc(p.detailed_description);
        setCategory(p.category);
        setTechTags(p.tech_tags.join(', '));
        setRoleContribution(p.role_contribution);
        setCoverImage(p.cover_image);
        setLiveUrl(p.live_url);
        setGithubUrl(p.github_url);
        setOfficialProjectId(p.official_project_id || '');
        setVisibility(p.visibility);
      });
    }
  }, [id, isEdit]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      title,
      short_description: shortDesc,
      detailed_description: detailedDesc,
      category,
      tech_tags: techTags.split(',').map((s) => s.trim()).filter(Boolean),
      role_contribution: roleContribution,
      cover_image: coverImage,
      live_url: liveUrl,
      github_url: githubUrl,
      official_project_id: officialProjectId || null,
      visibility,
    };

    try {
      if (isEdit && id) {
        const res = await apiFetch(`/api/developer/portfolio/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
        toast.success(`Portfolio updated (${res.visibility}).`);
      } else {
        const res = await apiFetch('/api/developer/portfolio', { method: 'POST', body: JSON.stringify(payload) });
        toast.success(`Portfolio created (${res.visibility}).`);
      }
      navigate('/developer/portfolio');
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  return (
    <PortalLayout breadcrumbs={[{ label: 'My Portfolio', to: '/developer/portfolio' }, { label: isEdit ? 'Edit Entry' : 'New Entry' }]}>
      <form onSubmit={handleSave} className="p-6 rounded-xl border border-slate-200 dark:border-blue-500/20 bg-white dark:bg-[#0B1D33] space-y-4 max-w-3xl text-xs">
        <h1 className="font-display text-xl font-bold">{isEdit ? 'Edit Portfolio Project' : 'Create Portfolio Project'}</h1>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block mb-1 font-medium">Project Title *</label>
            <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426]" />
          </div>
          <div>
            <label className="block mb-1 font-medium">Category</label>
            <input type="text" value={category} onChange={(e) => setCategory(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426]" />
          </div>
        </div>

        <div>
          <label className="block mb-1 font-medium">Short Description *</label>
          <input type="text" required value={shortDesc} onChange={(e) => setShortDesc(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426]" />
        </div>

        <div>
          <label className="block mb-1 font-medium">Detailed Architecture &amp; Contribution</label>
          <textarea rows={4} value={detailedDesc} onChange={(e) => setDetailedDesc(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426]" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block mb-1 font-medium">Technologies (comma-separated)</label>
            <input type="text" value={techTags} onChange={(e) => setTechTags(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426]" />
          </div>
          <div>
            <label className="block mb-1 font-medium">Your Role</label>
            <input type="text" value={roleContribution} onChange={(e) => setRoleContribution(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426]" />
          </div>
          <div>
            <label className="block mb-1 font-medium">Live Project URL</label>
            <input type="url" value={liveUrl} onChange={(e) => setLiveUrl(e.target.value)} placeholder="https://..." className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426]" />
          </div>
          <div>
            <label className="block mb-1 font-medium">GitHub Repository URL</label>
            <input type="url" value={githubUrl} onChange={(e) => setGithubUrl(e.target.value)} placeholder="https://github.com/..." className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426]" />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block mb-1 font-medium">Official CodaByte Project Link (Optional)</label>
            <select value={officialProjectId} onChange={(e) => setOfficialProjectId(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426]">
              <option value="">Independent Personal Project</option>
              {officialProjects.map((op) => (
                <option key={op.id} value={op.id}>{op.title}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block mb-1 font-medium">Visibility</label>
            <select value={visibility} onChange={(e) => setVisibility(e.target.value as any)} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426]">
              <option value="private">Private</option>
              <option value="public">Public (official links trigger admin review)</option>
            </select>
          </div>
        </div>

        <div className="flex gap-3 pt-2">
          <button type="submit" className="px-5 py-2.5 rounded-lg bg-[#2563EB] text-white font-semibold">Save Portfolio Entry</button>
          <Link to="/developer/portfolio" className="px-5 py-2.5 rounded-lg border border-slate-200 dark:border-blue-500/20">Cancel</Link>
        </div>
      </form>
    </PortalLayout>
  );
}

export function DeveloperProfileEditorPage() {
  const { apiFetch } = useAuth();
  const [form, setForm] = useState<any>(null);

  useEffect(() => {
    apiFetch('/api/developer/profile').then((d) => {
      const p = d.profile;
      setForm({
        ...p,
        skillsText: (p.skills || []).join(', '),
        languagesText: (p.languages || []).join(', '),
        frameworksText: (p.frameworks || []).join(', '),
        hobbiesText: (p.hobbies || []).join(', '),
        github: p.social_links?.github || '',
        linkedin: p.social_links?.linkedin || '',
        portfolioUrl: p.website_links?.portfolio || '',
      });
    });
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await apiFetch('/api/developer/profile', {
        method: 'PUT',
        body: JSON.stringify({
          full_name: form.full_name,
          username: form.username,
          title: form.title,
          short_bio: form.short_bio,
          extended_bio: form.extended_bio,
          location: form.location,
          email: form.email,
          availability_status: form.availability_status,
          specialization: form.specialization,
          skills: form.skillsText.split(',').map((s: string) => s.trim()).filter(Boolean),
          languages: form.languagesText.split(',').map((s: string) => s.trim()).filter(Boolean),
          frameworks: form.frameworksText.split(',').map((s: string) => s.trim()).filter(Boolean),
          hobbies: form.hobbiesText.split(',').map((s: string) => s.trim()).filter(Boolean),
          social_links: { github: form.github, linkedin: form.linkedin },
          website_links: { portfolio: form.portfolioUrl },
          public_visible: Boolean(form.public_visible),
        }),
      });
      toast.success('Developer profile updated.');
      setForm((prev: any) => ({ ...prev, username: res.profile.username }));
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  return (
    <PortalLayout breadcrumbs={[{ label: 'Public Profile' }]}>
      {form && (
        <form onSubmit={handleSave} className="p-6 rounded-xl border border-slate-200 dark:border-blue-500/20 bg-white dark:bg-[#0B1D33] space-y-4 max-w-3xl text-xs">
          <div className="flex items-center justify-between">
            <h1 className="font-display text-xl font-bold">Developer Identity &amp; Public Profile</h1>
            {form.public_visible && (
              <Link to={`/developers/${form.username}`} className="text-[#2563EB] font-semibold hover:underline">
                Preview /developers/{form.username} &rarr;
              </Link>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block mb-1 font-medium">Full Name</label>
              <input type="text" required value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426]" />
            </div>
            <div>
              <label className="block mb-1 font-medium">Public Username</label>
              <input type="text" required value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426] font-mono" />
            </div>
            <div>
              <label className="block mb-1 font-medium">Professional Title</label>
              <input type="text" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426]" />
            </div>
            <div>
              <label className="block mb-1 font-medium">Location</label>
              <input type="text" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426]" />
            </div>
          </div>

          <div>
            <label className="block mb-1 font-medium">Short Bio</label>
            <input type="text" value={form.short_bio} onChange={(e) => setForm({ ...form, short_bio: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426]" />
          </div>

          <div>
            <label className="block mb-1 font-medium">Extended Biography</label>
            <textarea rows={3} value={form.extended_bio} onChange={(e) => setForm({ ...form, extended_bio: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426]" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block mb-1 font-medium">Skills (comma-separated)</label>
              <input type="text" value={form.skillsText} onChange={(e) => setForm({ ...form, skillsText: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426]" />
            </div>
            <div>
              <label className="block mb-1 font-medium">Programming Languages</label>
              <input type="text" value={form.languagesText} onChange={(e) => setForm({ ...form, languagesText: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426]" />
            </div>
            <div>
              <label className="block mb-1 font-medium">Frameworks &amp; Tools</label>
              <input type="text" value={form.frameworksText} onChange={(e) => setForm({ ...form, frameworksText: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426]" />
            </div>
            <div>
              <label className="block mb-1 font-medium">Interests &amp; Hobbies</label>
              <input type="text" value={form.hobbiesText} onChange={(e) => setForm({ ...form, hobbiesText: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426]" />
            </div>
            <div>
              <label className="block mb-1 font-medium">GitHub URL</label>
              <input type="url" value={form.github} onChange={(e) => setForm({ ...form, github: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426]" />
            </div>
            <div>
              <label className="block mb-1 font-medium">LinkedIn URL</label>
              <input type="url" value={form.linkedin} onChange={(e) => setForm({ ...form, linkedin: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426]" />
            </div>
          </div>

          <label className="inline-flex items-center gap-2 pt-2">
            <input type="checkbox" checked={Boolean(form.public_visible)} onChange={(e) => setForm({ ...form, public_visible: e.target.checked })} />
            Make my profile visible on CodaByte Team &amp; Public Developer Directory
          </label>

          <div>
            <button type="submit" className="px-5 py-2.5 rounded-lg bg-[#2563EB] text-white font-semibold">
              Save Developer Profile
            </button>
          </div>
        </form>
      )}
    </PortalLayout>
  );
}

export function DeveloperSettingsPage() {
  return (
    <PortalLayout breadcrumbs={[{ label: 'Security Settings' }]}>
      <SecuritySettingsPanel />
    </PortalLayout>
  );
}
