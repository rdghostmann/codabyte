import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ArrowUpRight, CheckCircle2, MessageCircle } from 'lucide-react';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { SafeMediaImage, SeoHead, ServiceIcon } from '../../components/shared/Common';
import { ContactInquiryForm } from '../../components/shared/ContactInquiryForm';
import type { MilestoneItem, ProjectItem, ServiceItem, SiteSettings } from '../../types';

export function AboutPage() {
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  useEffect(() => {
    fetch('/api/public/bootstrap')
      .then((r) => r.json())
      .then((d) => setSettings(d.settings));
  }, []);

  return (
    <PublicLayout settings={settings}>
      <SeoHead title="About NovaByte Technologies" description={settings?.positioning} />
      <section className="py-16 lg:py-24 bg-white dark:bg-[#071426]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="space-y-4">
            <p className="font-mono text-xs text-[#2563EB] dark:text-[#60A5FA]">Company Overview</p>
            <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#0B1D33] dark:text-white">
              Engineering Digital Solutions That Last.
            </h1>
            <p className="text-lg text-[#526477] dark:text-[#A8B8CC] leading-relaxed">
              {settings?.positioning ||
                'We build, secure, and teach powerful digital solutions for individuals, startups, and growing businesses.'}
            </p>
          </div>

          <div className="aspect-[16/9] rounded-2xl overflow-hidden border border-slate-200 dark:border-blue-500/20">
            <SafeMediaImage
              src="/src/assets/images/about_engineering_1795685836444.jpg"
              alt="NovaByte engineering studio"
              className="w-full h-full object-cover"
              fallbackTitle="NovaByte Technologies"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                title: '01. Build',
                text: 'Custom web platforms, operational dashboards, and Python automation systems tailored to real workflows.',
              },
              {
                title: '02. Secure',
                text: 'Application security assessments, strict RBAC governance, and validated server-side boundaries.',
              },
              {
                title: '03. Teach & Empower',
                text: 'Structured Python and full-stack software mentorship bridging foundational syntax and production shipping.',
              },
            ].map((item) => (
              <div
                key={item.title}
                className="p-6 rounded-2xl border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#0B1D33]"
              >
                <h2 className="font-display text-lg font-bold text-[#0B1D33] dark:text-white mb-2">{item.title}</h2>
                <p className="text-sm text-[#526477] dark:text-[#A8B8CC] leading-relaxed">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}

export function ServiceDetailPage() {
  const { slug } = useParams();
  const [service, setService] = useState<ServiceItem | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/public/services/${slug}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setService(d?.service || null))
      .finally(() => setLoading(false));
  }, [slug]);

  return (
    <PublicLayout>
      <SeoHead title={service ? `${service.title} — NovaByte Technologies` : 'Service — NovaByte'} description={service?.short_description} />
      <section className="py-16 lg:py-20 bg-white dark:bg-[#071426]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link to="/#services" className="inline-flex items-center gap-1.5 text-sm font-medium text-[#2563EB] dark:text-[#60A5FA] mb-8 hover:underline">
            <ArrowLeft className="w-4 h-4" />
            All Services
          </Link>

          {loading ? (
            <div className="h-64 rounded-2xl bg-slate-200/50 dark:bg-[#0B1D33] animate-pulse" />
          ) : !service ? (
            <div className="p-10 rounded-2xl border border-slate-200 dark:border-blue-500/20 text-center">
              <h1 className="font-display text-2xl font-bold mb-2">Service Not Found</h1>
              <Link to="/" className="text-sm text-[#2563EB] hover:underline">Return Home</Link>
            </div>
          ) : (
            <div className="space-y-12">
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-xl bg-[#2563EB]/10 dark:bg-[#2563EB]/20 text-[#2563EB] dark:text-[#60A5FA] flex items-center justify-center">
                  <ServiceIcon name={service.icon_name} className="w-6 h-6" />
                </div>
                <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#0B1D33] dark:text-white">
                  {service.title}
                </h1>
                <p className="text-lg text-[#526477] dark:text-[#A8B8CC] leading-relaxed">
                  {service.overview || service.short_description}
                </p>
              </div>

              {service.cover_image && (
                <div className="aspect-[16/9] rounded-2xl overflow-hidden border border-slate-200 dark:border-blue-500/20">
                  <SafeMediaImage src={service.cover_image} alt={service.title} className="w-full h-full object-cover" fallbackTitle={service.title} />
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="p-6 rounded-2xl border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#0B1D33]">
                  <h2 className="font-display text-lg font-bold mb-4">Challenges Addressed</h2>
                  <ul className="space-y-3">
                    {service.problems_solved.map((item, i) => (
                      <li key={i} className="text-sm text-[#526477] dark:text-[#A8B8CC] flex items-start gap-2.5">
                        <span className="font-mono text-[#2563EB] dark:text-[#60A5FA]">0{i + 1}.</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-6 rounded-2xl border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#0B1D33]">
                  <h2 className="font-display text-lg font-bold mb-4">Key Capabilities &amp; Outcomes</h2>
                  <ul className="space-y-3">
                    {[...service.capabilities, ...service.benefits].map((item, i) => (
                      <li key={i} className="text-sm text-[#0B1D33] dark:text-slate-200 flex items-start gap-2.5">
                        <CheckCircle2 className="w-4 h-4 text-[#14532D] dark:text-emerald-400 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {service.process_steps.length > 0 && (
                <div>
                  <h2 className="font-display text-2xl font-bold mb-6">Delivery Process</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {service.process_steps.map((st) => (
                      <div key={st.step} className="p-5 rounded-xl border border-slate-200 dark:border-blue-500/15 bg-white dark:bg-[#0B1D33]">
                        <span className="font-mono text-xs text-[#2563EB] dark:text-[#60A5FA]">{st.step}</span>
                        <h3 className="font-display text-base font-bold mt-1.5 mb-1.5">{st.title}</h3>
                        <p className="text-xs text-[#526477] dark:text-[#A8B8CC] leading-relaxed">{st.detail}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {service.faqs.length > 0 && (
                <div className="space-y-4">
                  <h2 className="font-display text-2xl font-bold">Service FAQs</h2>
                  <div className="space-y-3">
                    {service.faqs.map((f, i) => (
                      <div key={i} className="p-5 rounded-xl border border-slate-200 dark:border-blue-500/15 bg-[#F5F8FC] dark:bg-[#0B1D33]">
                        <h3 className="font-display text-base font-semibold mb-1.5">{f.q}</h3>
                        <p className="text-sm text-[#526477] dark:text-[#A8B8CC]">{f.a}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-8 border-t border-slate-200 dark:border-blue-500/15">
                <h2 className="font-display text-2xl font-bold mb-6">Request {service.title} Consultation</h2>
                <ContactInquiryForm defaultService={service.title} />
              </div>
            </div>
          )}
        </div>
      </section>
    </PublicLayout>
  );
}

export function ProjectsPage() {
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [filter, setFilter] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/public/bootstrap')
      .then((r) => r.json())
      .then((d) => setProjects(d.projects || []))
      .finally(() => setLoading(false));
  }, []);

  const categories = ['All', ...Array.from(new Set(projects.map((p) => p.category)))];
  const filtered = filter === 'All' ? projects : projects.filter((p) => p.category === filter);

  return (
    <PublicLayout>
      <SeoHead title="Selected Projects — NovaByte Technologies" description="Explore software engineering, Python automation, and cybersecurity case studies." />
      <section className="py-16 lg:py-20 bg-white dark:bg-[#071426]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <p className="font-mono text-xs text-[#2563EB] dark:text-[#60A5FA]">Portfolio</p>
              <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#0B1D33] dark:text-white">
                Selected Work. Real Engineering.
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#F5F8FC] dark:bg-[#0B1D33] border border-slate-200 dark:border-blue-500/15">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFilter(cat)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                    filter === cat
                      ? 'bg-[#2563EB] text-white'
                      : 'text-[#526477] dark:text-[#A8B8CC] hover:text-[#0B1D33] dark:hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[1, 2].map((n) => (
                <div key={n} className="h-80 rounded-2xl bg-slate-200/60 dark:bg-[#0B1D33] animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {filtered.map((proj) => (
                <Link
                  key={proj.id}
                  to={`/projects/${proj.slug}`}
                  className="group rounded-2xl overflow-hidden border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#0B1D33] flex flex-col"
                >
                  <div className="aspect-[16/9] overflow-hidden border-b border-slate-200 dark:border-blue-500/15">
                    <SafeMediaImage
                      src={proj.cover_image}
                      alt={proj.title}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                      fallbackTitle={proj.title}
                    />
                  </div>
                  <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#526477] dark:text-[#A8B8CC]">
                        <span className="font-medium text-[#2563EB] dark:text-[#60A5FA]">{proj.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{proj.status}</span>
                        {proj.is_demo && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>Demo Showcase</span>
                          </>
                        )}
                      </div>
                      <h2 className="font-display text-xl font-bold text-[#0B1D33] dark:text-white group-hover:text-[#2563EB] dark:group-hover:text-[#60A5FA]">
                        {proj.title}
                      </h2>
                      <p className="text-sm text-[#526477] dark:text-[#A8B8CC] line-clamp-2">
                        {proj.short_description}
                      </p>
                    </div>
                    <p className="font-mono text-xs text-[#526477] dark:text-[#A8B8CC]">
                      {proj.technologies.join(' · ')}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </PublicLayout>
  );
}

export function ProjectDetailPage() {
  const { slug } = useParams();
  const [payload, setPayload] = useState<{
    project: ProjectItem;
    milestones: MilestoneItem[];
    contributors: { username: string; full_name: string; title: string; avatar_url: string; contribution_role: string }[];
    related: ProjectItem[];
  } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/public/projects/${slug}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setPayload(d))
      .finally(() => setLoading(false));
  }, [slug]);

  const project = payload?.project;

  return (
    <PublicLayout>
      <SeoHead
        title={project ? `${project.seo_title || project.title} — NovaByte` : 'Project Case Study'}
        description={project?.seo_description || project?.short_description}
      />
      <section className="py-16 lg:py-20 bg-white dark:bg-[#071426]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link to="/projects" className="inline-flex items-center gap-1.5 text-sm font-medium text-[#2563EB] dark:text-[#60A5FA] mb-8 hover:underline">
            <ArrowLeft className="w-4 h-4" />
            All Projects
          </Link>

          {loading ? (
            <div className="h-72 rounded-2xl bg-slate-200/50 dark:bg-[#0B1D33] animate-pulse" />
          ) : !project ? (
            <div className="p-10 rounded-2xl border border-slate-200 dark:border-blue-500/20 text-center">
              <h1 className="font-display text-2xl font-bold mb-2">Project Not Found</h1>
              <Link to="/projects" className="text-sm text-[#2563EB]">Return to Portfolio</Link>
            </div>
          ) : (
            <div className="space-y-12">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#526477] dark:text-[#A8B8CC]">
                  <span className="font-medium text-[#2563EB] dark:text-[#60A5FA]">{project.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{project.status}</span>
                  <span aria-hidden="true">·</span>
                  <span>{project.stage}</span>
                  {project.is_demo && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>Demonstration Case Study</span>
                    </>
                  )}
                </div>
                <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#0B1D33] dark:text-white">
                  {project.title}
                </h1>
                <p className="text-lg text-[#526477] dark:text-[#A8B8CC] leading-relaxed">
                  {project.overview || project.short_description}
                </p>
                {project.live_url && (
                  <a
                    href={project.live_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#2563EB] text-white text-xs font-semibold"
                  >
                    Visit Live Platform
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>

              <div className="aspect-[16/9] rounded-2xl overflow-hidden border border-slate-200 dark:border-blue-500/20">
                <SafeMediaImage src={project.cover_image} alt={project.title} className="w-full h-full object-cover" fallbackTitle={project.title} />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-6 rounded-2xl border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#0B1D33] space-y-2">
                  <h2 className="font-display text-lg font-bold">Problem Statement</h2>
                  <p className="text-sm text-[#526477] dark:text-[#A8B8CC] leading-relaxed">
                    {project.problem_statement || project.short_description}
                  </p>
                </div>
                <div className="p-6 rounded-2xl border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#0B1D33] space-y-2">
                  <h2 className="font-display text-lg font-bold">Proposed Solution</h2>
                  <p className="text-sm text-[#526477] dark:text-[#A8B8CC] leading-relaxed">
                    {project.proposed_solution || project.overview}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-6 rounded-2xl border border-slate-200 dark:border-blue-500/20 bg-white dark:bg-[#0B1D33] space-y-2">
                  <h2 className="font-display text-lg font-bold">Implementation &amp; Stack</h2>
                  <p className="text-sm text-[#526477] dark:text-[#A8B8CC] leading-relaxed mb-3">
                    {project.implementation_details}
                  </p>
                  <p className="font-mono text-xs text-[#2563EB] dark:text-[#60A5FA]">
                    {project.technologies.join(' · ')}
                  </p>
                </div>
                <div className="p-6 rounded-2xl border border-slate-200 dark:border-blue-500/20 bg-white dark:bg-[#0B1D33] space-y-2">
                  <h2 className="font-display text-lg font-bold">Outcomes</h2>
                  <p className="text-sm text-[#526477] dark:text-[#A8B8CC] leading-relaxed">
                    {project.results_outcomes}
                  </p>
                </div>
              </div>

              {payload && payload.milestones.length > 0 && (
                <div>
                  <h2 className="font-display text-2xl font-bold mb-4">Verified Delivery Milestones</h2>
                  <div className="space-y-3">
                    {payload.milestones.map((m) => (
                      <div key={m.id} className="p-4 rounded-xl border border-slate-200 dark:border-blue-500/15 bg-[#F5F8FC] dark:bg-[#0B1D33] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                          <p className="font-display text-sm font-bold">{m.title}</p>
                          <p className="text-xs text-[#526477] dark:text-[#A8B8CC]">{m.description}</p>
                        </div>
                        <span className="font-mono text-xs text-[#14532D] dark:text-emerald-400 whitespace-nowrap">
                          {m.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {payload && payload.contributors.length > 0 && (
                <div>
                  <h2 className="font-display text-2xl font-bold mb-4">Approved Engineering Contributors</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {payload.contributors.map((c) => (
                      <Link
                        key={c.username}
                        to={`/developers/${c.username}`}
                        className="p-4 rounded-xl border border-slate-200 dark:border-blue-500/15 bg-[#F5F8FC] dark:bg-[#0B1D33] flex items-center gap-3 hover:border-[#2563EB]"
                      >
                        <div className="w-11 h-11 rounded-lg overflow-hidden shrink-0">
                          <SafeMediaImage src={c.avatar_url} alt={c.full_name} className="w-full h-full object-cover" fallbackTitle={c.full_name} />
                        </div>
                        <div>
                          <p className="font-display text-sm font-bold">{c.full_name}</p>
                          <p className="text-xs text-[#526477] dark:text-[#A8B8CC]">{c.contribution_role}</p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {payload && payload.related.length > 0 && (
                <div className="pt-8 border-t border-slate-200 dark:border-blue-500/15">
                  <h2 className="font-display text-xl font-bold mb-4">Related Case Studies</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {payload.related.map((rel) => (
                      <Link key={rel.id} to={`/projects/${rel.slug}`} className="p-5 rounded-xl border border-slate-200 dark:border-blue-500/15 hover:border-[#2563EB]">
                        <p className="text-xs text-[#2563EB] dark:text-[#60A5FA] mb-1">{rel.category}</p>
                        <p className="font-display text-base font-bold">{rel.title}</p>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </PublicLayout>
  );
}

export function ContactPage() {
  return (
    <PublicLayout>
      <SeoHead title="Contact NovaByte Technologies" description="Start a web development, Python automation, cybersecurity, or training engagement." />
      <section className="py-16 lg:py-20 bg-[#F5F8FC] dark:bg-[#071426]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-5 space-y-6">
            <p className="font-mono text-xs text-[#2563EB] dark:text-[#60A5FA]">Contact Us</p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0B1D33] dark:text-white">
              Have an Idea? Let&apos;s Engineer It.
            </h1>
            <p className="text-sm text-[#526477] dark:text-[#A8B8CC] leading-relaxed">
              Submit your project brief below or reach us directly on WhatsApp or email.
            </p>
            <div className="space-y-3 text-sm pt-4 border-t border-slate-200 dark:border-blue-500/15">
              <p>
                <span className="text-[#526477] dark:text-[#A8B8CC] block text-xs">Email</span>
                <a href="mailto:contact.novabytetechinc@gmail.com" className="font-medium hover:text-[#2563EB]">
                  contact.novabytetechinc@gmail.com
                </a>
              </p>
              <p>
                <span className="text-[#526477] dark:text-[#A8B8CC] block text-xs">WhatsApp</span>
                <a
                  href="https://wa.me/2347044653542"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 font-medium text-[#14532D] dark:text-emerald-400 hover:underline"
                >
                  <MessageCircle className="w-4 h-4" />
                  +2347044653542
                </a>
              </p>
            </div>
          </div>
          <div className="lg:col-span-7">
            <ContactInquiryForm />
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}

export function LegalPage({ type }: { type: 'privacy' | 'terms' }) {
  const isPrivacy = type === 'privacy';
  return (
    <PublicLayout>
      <SeoHead title={`${isPrivacy ? 'Privacy Policy' : 'Terms of Service'} — NovaByte Technologies`} />
      <section className="py-16 lg:py-20 bg-white dark:bg-[#071426]">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <h1 className="font-display text-3xl font-bold">
            {isPrivacy ? 'Privacy Policy' : 'Terms of Service'}
          </h1>
          <p className="text-sm text-[#526477] dark:text-[#A8B8CC] leading-relaxed">
            {isPrivacy
              ? 'NovaByte Technologies collects contact inquiry details solely to evaluate and respond to prospective engineering, cybersecurity, and training engagements. Authenticated portal sessions use encrypted tokens and strict server-side role isolation.'
              : 'Access to the NovaByte Technologies Investor and Developer Portals is governed by explicit administrator authorization, confidentiality obligations, and role-based access rules. Demonstration showcase entries on public pages are clearly labeled as illustrative content.'}
          </p>
          <Link to="/" className="inline-flex items-center gap-1.5 text-sm font-medium text-[#2563EB] hover:underline">
            <ArrowRight className="w-4 h-4 rotate-180" />
            Return Home
          </Link>
        </div>
      </section>
    </PublicLayout>
  );
}
