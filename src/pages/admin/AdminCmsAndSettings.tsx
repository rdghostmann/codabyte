import React, { useEffect, useState } from 'react';
import { Eye, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { PortalLayout } from '../../components/layout/PortalLayout';
import { StatusIndicator } from '../../components/shared/Common';
import { SecuritySettingsPanel } from '../../components/shared/SecuritySettingsPanel';
import { useAuth } from '../../context/AuthContext';
import type { ActivityLogItem, BlogCategoryItem, BlogPostItem, InquiryItem, ServiceItem, SiteSettings, TestimonialItem } from '../../types';

export function AdminBlogPage() {
  const { apiFetch } = useAuth();
  const [posts, setPosts] = useState<BlogPostItem[]>([]);
  const [categories, setCategories] = useState<BlogCategoryItem[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [previewMode, setPreviewMode] = useState(false);

  const [title, setTitle] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [content, setContent] = useState('');
  const [categorySlug, setCategorySlug] = useState('software-architecture');
  const [authorName, setAuthorName] = useState('NovaByte Engineering');
  const [status, setStatus] = useState<'Draft' | 'Scheduled' | 'Published' | 'Archived'>('Published');
  const [coverImage, setCoverImage] = useState('/src/assets/images/insight_security_1795685839322.jpg');
  const [tags, setTags] = useState('Engineering, Architecture');
  const [readingTime, setReadingTime] = useState('5 min read');

  const load = () => {
    apiFetch('/api/admin/blog').then((d) => {
      setPosts(d.posts || []);
      setCategories(d.categories || []);
    });
  };

  useEffect(() => {
    load();
  }, []);

  const insertFormatting = (snippet: string) => {
    setContent((c) => `${c}${c ? '\n\n' : ''}${snippet}`);
  };

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setExcerpt('');
    setContent('');
    setStatus('Published');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      title,
      excerpt,
      content,
      category_slug: categorySlug,
      author_name: authorName,
      status,
      cover_image: coverImage,
      tags: tags.split(',').map((t) => t.trim()).filter(Boolean),
      reading_time: readingTime,
    };

    try {
      if (editingId) {
        await apiFetch(`/api/admin/blog/${editingId}`, { method: 'PUT', body: JSON.stringify(payload) });
        toast.success('Article updated.');
      } else {
        await apiFetch('/api/admin/blog', { method: 'POST', body: JSON.stringify(payload) });
        toast.success('Article saved.');
      }
      resetForm();
      load();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const startEdit = (p: BlogPostItem) => {
    setEditingId(p.id);
    setTitle(p.title);
    setExcerpt(p.excerpt);
    setContent(p.content);
    setCategorySlug(p.category_slug);
    setAuthorName(p.author_name);
    setStatus(p.status);
    setCoverImage(p.cover_image);
    setTags(p.tags.join(', '));
    setReadingTime(p.reading_time);
  };

  return (
    <PortalLayout breadcrumbs={[{ label: 'Blog CMS' }]}>
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <h1 className="font-display text-2xl font-bold">Blog &amp; Insights CMS</h1>
          <button
            type="button"
            onClick={() => setPreviewMode(!previewMode)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-blue-500/20 text-xs font-medium"
          >
            <Eye className="w-3.5 h-3.5" /> {previewMode ? 'Back to Editor' : 'Preview Draft'}
          </button>
        </div>

        {previewMode ? (
          <div className="p-8 rounded-2xl border border-slate-200 dark:border-blue-500/20 bg-white dark:bg-[#0B1D33] space-y-4">
            <p className="font-mono text-xs text-[#2563EB]">{categorySlug} · {readingTime}</p>
            <h2 className="font-display text-3xl font-bold">{title || 'Untitled Article'}</h2>
            <p className="text-sm text-[#526477] dark:text-[#A8B8CC]">{excerpt}</p>
            <div className="pt-4 border-t border-slate-200 dark:border-blue-500/15 whitespace-pre-line text-sm leading-relaxed">
              {content}
            </div>
          </div>
        ) : (
          <form onSubmit={handleSave} className="p-6 rounded-xl border border-slate-200 dark:border-blue-500/20 bg-white dark:bg-[#0B1D33] space-y-4">
            <h2 className="font-display text-base font-bold">{editingId ? 'Edit Article' : 'Publish New Article'}</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <input
                type="text"
                required
                placeholder="Article Title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="md:col-span-2 px-3 py-2 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426] text-xs"
              />
              <select
                value={categorySlug}
                onChange={(e) => setCategorySlug(e.target.value)}
                className="px-3 py-2 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426] text-xs"
              >
                {categories.map((c) => (
                  <option key={c.slug} value={c.slug}>{c.name}</option>
                ))}
              </select>
            </div>
            <input
              type="text"
              required
              placeholder="Concise Excerpt"
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426] text-xs"
            />
            <div className="flex flex-wrap gap-1.5 border border-slate-200 dark:border-blue-500/15 p-1.5 rounded-lg bg-[#F5F8FC] dark:bg-[#071426]">
              {[
                { label: 'H2 Heading', snippet: '## Section Heading' },
                { label: 'Bullet List', snippet: '- Key point one\n- Key point two' },
                { label: 'Code Block', snippet: '```python\nprint("NovaByte Automation")\n```' },
                { label: 'Quote', snippet: '> Engineering clarity comes before optimization.' },
                { label: 'Link', snippet: '[NovaByte Services](/#services)' },
              ].map((btn) => (
                <button
                  key={btn.label}
                  type="button"
                  onClick={() => insertFormatting(btn.snippet)}
                  className="px-2.5 py-1 rounded bg-white dark:bg-[#0B1D33] border border-slate-200 dark:border-blue-500/20 text-[11px] font-medium hover:border-[#2563EB]"
                >
                  {btn.label}
                </button>
              ))}
            </div>
            <textarea
              required
              rows={7}
              placeholder="Write article content..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426] text-xs font-mono"
            />
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <input
                type="text"
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="Author Name"
                className="px-3 py-2 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426] text-xs"
              />
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as any)}
                className="px-3 py-2 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426] text-xs"
              >
                <option value="Draft">Draft</option>
                <option value="Scheduled">Scheduled</option>
                <option value="Published">Published</option>
                <option value="Archived">Archived</option>
              </select>
              <input
                type="text"
                value={readingTime}
                onChange={(e) => setReadingTime(e.target.value)}
                placeholder="5 min read"
                className="px-3 py-2 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426] text-xs"
              />
              <input
                type="text"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder="Tags (comma-separated)"
                className="px-3 py-2 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426] text-xs"
              />
            </div>
            <div className="flex gap-2">
              <button type="submit" className="px-4 py-2 rounded-lg bg-[#2563EB] text-white text-xs font-semibold">
                {editingId ? 'Update Article' : 'Save Article'}
              </button>
              {editingId && (
                <button type="button" onClick={resetForm} className="px-4 py-2 rounded-lg border border-slate-200 dark:border-blue-500/20 text-xs">
                  Cancel Edit
                </button>
              )}
            </div>
          </form>
        )}

        <div className="rounded-xl border border-slate-200 dark:border-blue-500/20 bg-white dark:bg-[#0B1D33] divide-y divide-slate-100 dark:divide-blue-500/10">
          {posts.map((p) => (
            <div key={p.id} className="p-4 flex items-center justify-between gap-4 text-xs">
              <div>
                <p className="font-semibold text-[#0B1D33] dark:text-white">{p.title}</p>
                <p className="text-[#526477] dark:text-[#A8B8CC]">
                  {p.category_slug} · <StatusIndicator status={p.status} /> · {p.published_at.slice(0, 10)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => startEdit(p)} className="px-3 py-1 rounded border border-slate-200 dark:border-blue-500/20 font-medium">
                  Edit
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await apiFetch(`/api/admin/blog/${p.id}`, { method: 'DELETE' });
                    load();
                  }}
                  className="p-1.5 text-rose-600"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </PortalLayout>
  );
}

export function AdminServicesPage() {
  const { apiFetch } = useAuth();
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [title, setTitle] = useState('');
  const [shortDesc, setShortDesc] = useState('');
  const [capabilities, setCapabilities] = useState('');

  const load = () => apiFetch('/api/admin/services').then((d) => setServices(d.services || []));
  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch('/api/admin/services', {
      method: 'POST',
      body: JSON.stringify({
        title,
        short_description: shortDesc,
        capabilities: capabilities.split(',').map((s) => s.trim()).filter(Boolean),
        is_published: true,
        display_order: services.length + 1,
      }),
    });
    toast.success('Service added.');
    setTitle('');
    setShortDesc('');
    setCapabilities('');
    load();
  };

  return (
    <PortalLayout breadcrumbs={[{ label: 'Services' }]}>
      <div className="space-y-6">
        <h1 className="font-display text-2xl font-bold">Services Management</h1>
        <form onSubmit={handleCreate} className="p-6 rounded-xl border border-slate-200 dark:border-blue-500/20 bg-white dark:bg-[#0B1D33] space-y-3">
          <h2 className="font-display text-base font-bold flex items-center gap-2"><Plus className="w-4 h-4 text-[#2563EB]" /> Add Service Offering</h2>
          <input type="text" required placeholder="Service Title" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426] text-xs" />
          <textarea required rows={2} placeholder="Short description" value={shortDesc} onChange={(e) => setShortDesc(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426] text-xs" />
          <input type="text" placeholder="Capabilities (comma-separated)" value={capabilities} onChange={(e) => setCapabilities(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426] text-xs" />
          <button type="submit" className="px-4 py-2 rounded-lg bg-[#2563EB] text-white text-xs font-semibold">Add Service</button>
        </form>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {services.map((s) => (
            <div key={s.id} className="p-5 rounded-xl border border-slate-200 dark:border-blue-500/20 bg-white dark:bg-[#0B1D33] flex justify-between gap-4">
              <div>
                <h3 className="font-display text-base font-bold">{s.title}</h3>
                <p className="text-xs text-[#526477] dark:text-[#A8B8CC] mt-1">{s.short_description}</p>
              </div>
              <button
                type="button"
                onClick={async () => {
                  await apiFetch(`/api/admin/services/${s.id}`, { method: 'DELETE' });
                  load();
                }}
                className="text-rose-600 self-start"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </PortalLayout>
  );
}

export function AdminTestimonialsPage() {
  const { apiFetch } = useAuth();
  const [items, setItems] = useState<TestimonialItem[]>([]);
  const [clientName, setClientName] = useState('');
  const [clientRole, setClientRole] = useState('');
  const [company, setCompany] = useState('');
  const [content, setContent] = useState('');
  const [isDemo, setIsDemo] = useState(false);

  const load = () => apiFetch('/api/admin/testimonials').then((d) => setItems(d.testimonials || []));
  useEffect(() => {
    load();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch('/api/admin/testimonials', {
      method: 'POST',
      body: JSON.stringify({ client_name: clientName, client_role: clientRole, company, content, is_demo: isDemo, status: 'approved', is_featured: true }),
    });
    toast.success('Testimonial added.');
    setClientName('');
    setClientRole('');
    setCompany('');
    setContent('');
    load();
  };

  return (
    <PortalLayout breadcrumbs={[{ label: 'Testimonials' }]}>
      <div className="space-y-6">
        <h1 className="font-display text-2xl font-bold">Testimonials Management</h1>
        <form onSubmit={handleAdd} className="p-6 rounded-xl border border-slate-200 dark:border-blue-500/20 bg-white dark:bg-[#0B1D33] space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input type="text" required placeholder="Client Name" value={clientName} onChange={(e) => setClientName(e.target.value)} className="px-3 py-2 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426] text-xs" />
            <input type="text" required placeholder="Client Role" value={clientRole} onChange={(e) => setClientRole(e.target.value)} className="px-3 py-2 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426] text-xs" />
            <input type="text" required placeholder="Company" value={company} onChange={(e) => setCompany(e.target.value)} className="px-3 py-2 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426] text-xs" />
          </div>
          <textarea required rows={3} placeholder="Verified testimonial quote..." value={content} onChange={(e) => setContent(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426] text-xs" />
          <div className="flex items-center justify-between">
            <label className="inline-flex items-center gap-2 text-xs">
              <input type="checkbox" checked={isDemo} onChange={(e) => setIsDemo(e.target.checked)} />
              Mark as Sample Demonstration Content
            </label>
            <button type="submit" className="px-4 py-2 rounded-lg bg-[#2563EB] text-white text-xs font-semibold">Add Testimonial</button>
          </div>
        </form>

        <div className="space-y-3">
          {items.map((t) => (
            <div key={t.id} className="p-5 rounded-xl border border-slate-200 dark:border-blue-500/20 bg-white dark:bg-[#0B1D33] flex justify-between gap-4 text-xs">
              <div className="space-y-1">
                <p className="font-semibold">{t.client_name} · {t.client_role} @ {t.company} {t.is_demo && '(Demo)'}</p>
                <p className="text-[#526477] dark:text-[#A8B8CC]">&ldquo;{t.content}&rdquo;</p>
              </div>
              <button
                type="button"
                onClick={async () => {
                  await apiFetch(`/api/admin/testimonials/${t.id}`, { method: 'DELETE' });
                  load();
                }}
                className="text-rose-600 self-start"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </PortalLayout>
  );
}

export function AdminInquiriesPage() {
  const { apiFetch } = useAuth();
  const [inquiries, setInquiries] = useState<InquiryItem[]>([]);
  const load = () => apiFetch('/api/admin/inquiries').then((d) => setInquiries(d.inquiries || []));
  useEffect(() => {
    load();
  }, []);

  const updateInquiry = async (id: string, status: string) => {
    await apiFetch(`/api/admin/inquiries/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status, is_read: true }),
    });
    toast.success('Inquiry status updated.');
    load();
  };

  return (
    <PortalLayout breadcrumbs={[{ label: 'Contact Inquiries' }]}>
      <div className="space-y-6">
        <h1 className="font-display text-2xl font-bold">Contact Inquiries ({inquiries.length})</h1>
        <div className="space-y-4">
          {inquiries.length === 0 ? (
            <div className="p-8 rounded-xl border border-slate-200 dark:border-blue-500/20 bg-white dark:bg-[#0B1D33] text-xs text-[#526477] dark:text-[#A8B8CC]">
              No inquiries submitted yet. Inquiries submitted via the public Contact form appear here immediately.
            </div>
          ) : (
            inquiries.map((inq) => (
              <div key={inq.id} className="p-5 rounded-xl border border-slate-200 dark:border-blue-500/20 bg-white dark:bg-[#0B1D33] space-y-3 text-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <p className="font-display text-sm font-bold">{inq.full_name} · {inq.email}</p>
                    <p className="text-[#526477] dark:text-[#A8B8CC]">
                      {inq.service_interest} {inq.budget ? `· Budget: ${inq.budget}` : ''} {inq.phone ? `· ${inq.phone}` : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      value={inq.status}
                      onChange={(e) => updateInquiry(inq.id, e.target.value)}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426] text-xs"
                    >
                      {['New', 'Contacted', 'In Discussion', 'Converted', 'Closed'].map((st) => (
                        <option key={st} value={st}>{st}</option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={async () => {
                        await apiFetch(`/api/admin/inquiries/${inq.id}`, { method: 'DELETE' });
                        load();
                      }}
                      className="p-1.5 text-rose-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <p className="text-[#0B1D33] dark:text-slate-200 bg-[#F5F8FC] dark:bg-[#071426] p-3 rounded-lg">
                  {inq.message}
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    </PortalLayout>
  );
}

export function AdminSettingsPage() {
  const { apiFetch } = useAuth();
  const [form, setForm] = useState<SiteSettings | null>(null);

  useEffect(() => {
    apiFetch('/api/admin/settings').then((d) => setForm(d.settings));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    await apiFetch('/api/admin/settings', { method: 'PUT', body: JSON.stringify(form) });
    toast.success('Site configuration saved.');
  };

  return (
    <PortalLayout breadcrumbs={[{ label: 'Site Settings' }]}>
      <div className="space-y-6 max-w-3xl">
        <h1 className="font-display text-2xl font-bold">Global Site &amp; Brand Configuration</h1>
        {form && (
          <form onSubmit={handleSave} className="p-6 rounded-xl border border-slate-200 dark:border-blue-500/20 bg-white dark:bg-[#0B1D33] space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block mb-1 font-medium">Company Name</label>
                <input type="text" value={form.company_name} onChange={(e) => setForm({ ...form, company_name: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426]" />
              </div>
              <div>
                <label className="block mb-1 font-medium">Tagline</label>
                <input type="text" value={form.tagline} onChange={(e) => setForm({ ...form, tagline: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426]" />
              </div>
              <div>
                <label className="block mb-1 font-medium">Official Email</label>
                <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426]" />
              </div>
              <div>
                <label className="block mb-1 font-medium">WhatsApp Number</label>
                <input type="text" value={form.whatsapp} onChange={(e) => setForm({ ...form, whatsapp: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426]" />
              </div>
            </div>
            <div>
              <label className="block mb-1 font-medium">Hero Headline</label>
              <input type="text" value={form.hero_headline} onChange={(e) => setForm({ ...form, hero_headline: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426]" />
            </div>
            <div>
              <label className="block mb-1 font-medium">Hero Subtext</label>
              <textarea rows={2} value={form.hero_subtext} onChange={(e) => setForm({ ...form, hero_subtext: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426]" />
            </div>
            <div>
              <label className="block mb-1 font-medium">SEO Title</label>
              <input type="text" value={form.seo_title} onChange={(e) => setForm({ ...form, seo_title: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426]" />
            </div>
            <button type="submit" className="px-5 py-2.5 rounded-lg bg-[#2563EB] text-white font-semibold">
              Save Global Settings
            </button>
          </form>
        )}
      </div>
    </PortalLayout>
  );
}

export function AdminSecurityPage() {
  const { apiFetch } = useAuth();
  const [logs, setLogs] = useState<ActivityLogItem[]>([]);
  useEffect(() => {
    apiFetch('/api/admin/logs').then((d) => setLogs(d.logs || []));
  }, []);

  return (
    <PortalLayout breadcrumbs={[{ label: 'Security & Audit Logs' }]}>
      <div className="space-y-8">
        <SecuritySettingsPanel />

        <div className="rounded-xl border border-slate-200 dark:border-blue-500/20 bg-white dark:bg-[#0B1D33] overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 dark:border-blue-500/15">
            <h2 className="font-display text-base font-bold">Immutable Administrative &amp; Access Audit Log</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F5F8FC] dark:bg-[#071426] text-[#526477] dark:text-[#A8B8CC]">
                <tr>
                  <th className="px-4 py-3 font-medium">Timestamp</th>
                  <th className="px-4 py-3 font-medium">Actor</th>
                  <th className="px-4 py-3 font-medium">Action</th>
                  <th className="px-4 py-3 font-medium">Resource</th>
                  <th className="px-4 py-3 font-medium">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-blue-500/10">
                {logs.map((l) => (
                  <tr key={l.id}>
                    <td className="px-4 py-2.5 font-mono tabular-nums whitespace-nowrap">{l.created_at}</td>
                    <td className="px-4 py-2.5 font-medium">{l.actor_name}</td>
                    <td className="px-4 py-2.5 font-mono text-[#2563EB] dark:text-[#60A5FA]">{l.action}</td>
                    <td className="px-4 py-2.5 font-mono">{l.resource_type}</td>
                    <td className="px-4 py-2.5 text-[#526477] dark:text-[#A8B8CC]">{l.details || '—'}</td>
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
