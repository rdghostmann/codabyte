import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Code2,
  Cpu,
  Database,
  Globe,
  Layers,
  Lock,
  MessageCircle,
  ShieldCheck,
  Terminal,
  Wrench,
} from 'lucide-react';
import { motion } from 'motion/react';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { SafeMediaImage, SeoHead, ServiceIcon } from '../../components/shared/Common';
import { ContactInquiryForm } from '../../components/shared/ContactInquiryForm';
import type {
  BlogPostItem,
  DeveloperProfileItem,
  ProjectItem,
  ServiceItem,
  SiteSettings,
  TestimonialItem,
} from '../../types';

interface BootstrapData {
  settings: SiteSettings;
  services: ServiceItem[];
  projects: ProjectItem[];
  team: DeveloperProfileItem[];
  testimonials: TestimonialItem[];
  posts: BlogPostItem[];
}

export function HomePage() {
  const [data, setData] = useState<BootstrapData | null>(null);
  const [loading, setLoading] = useState(true);
  const [testimonialIdx, setTestimonialIdx] = useState(0);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    fetch('/api/public/bootstrap')
      .then((r) => r.json())
      .then((json) => setData(json))
      .finally(() => setLoading(false));
  }, []);

  const settings = data?.settings;
  const services = data?.services || [];
  const projects = data?.projects || [];
  const team = data?.team || [];
  const testimonials = data?.testimonials || [];
  const posts = data?.posts || [];

  const whatsappNumber = (settings?.whatsapp || '+2347044653542').replace(/[^0-9]/g, '');
  const whatsappUrl = `https://wa.me/${whatsappNumber}`;

  const differentiators = [
    {
      num: '01.',
      title: 'Practical Engineering',
      desc: 'We focus on reliable, maintainable software that solves concrete business problems rather than unnecessary technical complexity.',
    },
    {
      num: '02.',
      title: 'Security-First Development',
      desc: 'Authentication boundaries, input validation, and role-based access control are designed directly into the architecture.',
    },
    {
      num: '03.',
      title: 'Scalable Architecture',
      desc: 'Clean modular services, indexed data models, and documented APIs ready to evolve as your operations grow.',
    },
    {
      num: '04.',
      title: 'Modern Technology Stack',
      desc: 'Battle-tested frameworks including TypeScript, React, Next.js, Node.js, Python, PostgreSQL, and MongoDB.',
    },
    {
      num: '05.',
      title: 'Transparent Communication',
      desc: 'Milestone-tracked delivery with verifiable updates, clear timelines, and direct collaboration.',
    },
    {
      num: '06.',
      title: 'Continuous Technical Support',
      desc: 'Structured handover documentation, security reviews, and post-launch engineering maintenance.',
    },
  ];

  const processStages = [
    { step: '01', title: 'Discovery & Strategy', detail: 'Align business goals, constraints, target users, and measurable outcomes.' },
    { step: '02', title: 'Planning & Architecture', detail: 'Design database schemas, API contracts, security boundaries, and milestone schedules.' },
    { step: '03', title: 'Design & Development', detail: 'Build responsive interfaces, resilient server logic, and automated workflows.' },
    { step: '04', title: 'Testing & Security', detail: 'Verify validation rules, role-based access checks, and cross-device quality.' },
    { step: '05', title: 'Deployment & Support', detail: 'Release cleanly to production with monitoring, documentation, and team guidance.' },
  ];

  const stackItems = [
    { name: 'TypeScript', group: 'Language' },
    { name: 'JavaScript', group: 'Language' },
    { name: 'Python', group: 'Backend & Automation' },
    { name: 'React', group: 'Frontend' },
    { name: 'Next.js', group: 'Full-Stack' },
    { name: 'Node.js', group: 'Runtime' },
    { name: 'Tailwind CSS', group: 'Design System' },
    { name: 'PostgreSQL', group: 'Relational DB' },
    { name: 'MongoDB', group: 'Document DB' },
    { name: 'Docker', group: 'Containers' },
    { name: 'Git', group: 'Version Control' },
    { name: 'Cloud Infrastructure', group: 'Deployment' },
  ];

  const faqs = [
    {
      q: 'What services does NovaByte Technologies provide?',
      a: 'We specialize in four core areas: full-stack Web Development, Python Development & Workflow Automation, Cybersecurity Solutions, and practical Technology Training & Mentorship.',
    },
    {
      q: 'How long does a typical software or website project take?',
      a: 'Focused corporate websites typically launch within 3–5 weeks. Custom web applications, operational dashboards, and Python automation platforms generally take 6–12 weeks depending on scope and third-party integrations.',
    },
    {
      q: 'How are pricing and project quotations structured?',
      a: 'Every engagement starts with a discovery review so we can scope deliverables accurately. We provide clear fixed-milestone proposals or monthly technical retainer options with no hidden fees.',
    },
    {
      q: 'Do you provide ongoing website maintenance and security checks?',
      a: 'Yes. We offer ongoing maintenance plans covering dependency updates, security reviews, performance monitoring, and feature iterations.',
    },
    {
      q: 'What does your cybersecurity service cover?',
      a: 'We conduct web application and API security assessments, identify injection or authorization weaknesses, harden authentication and RBAC flows, and coach teams on secure coding practices.',
    },
    {
      q: 'Who is your Python and web development training designed for?',
      a: 'Our mentorship and structured training programs serve motivated beginners building foundational skills, aspiring software engineers shipping portfolio projects, and growing business teams.',
    },
  ];

  const activeTestimonial = testimonials[testimonialIdx] || null;

  return (
    <PublicLayout settings={settings}>
      <SeoHead
        title={settings?.seo_title || 'NovaByte Technologies — Build. Secure. Innovate. Empower.'}
        description={settings?.seo_description || settings?.positioning}
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'Organization',
          name: 'NovaByte Technologies',
          description: settings?.positioning,
          email: settings?.email || 'contact.novabytetechinc@gmail.com',
        }}
      />

      {/* B. HERO SECTION */}
      <section className="relative overflow-hidden border-b border-slate-200/80 dark:border-blue-500/15 bg-white dark:bg-[#071426]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(37,99,235,0.14),transparent_55%)] dark:bg-[radial-gradient(ellipse_at_top_right,rgba(59,130,246,0.22),transparent_60%)]"
        />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 relative">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="lg:col-span-6 flex flex-col justify-center space-y-6"
            >
              <p className="font-mono text-xs font-medium tracking-wide text-[#2563EB] dark:text-[#60A5FA]">
                Engineering solutions. Protecting systems. Empowering people.
              </p>

              <h1
                className="font-display font-bold tracking-tight text-[#0B1D33] dark:text-white leading-[1.12]"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.6rem)', textWrap: 'balance' }}
              >
                {settings?.hero_headline || 'Engineering Digital Solutions That Move Businesses Forward.'}
              </h1>

              <p className="text-base sm:text-lg text-[#526477] dark:text-[#A8B8CC] leading-relaxed max-w-xl">
                {settings?.hero_subtext ||
                  'From intelligent software and high-performing websites to cybersecurity and technology education, we help individuals and businesses turn ambitious ideas into powerful digital solutions.'}
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <a
                  href="#services"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold whitespace-nowrap shrink-0 transition-colors"
                >
                  Explore Our Services
                  <ArrowRight className="w-4 h-4" />
                </a>
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-slate-300 dark:border-blue-500/30 text-[#0B1D33] dark:text-white hover:bg-slate-50 dark:hover:bg-[#0B1D33] text-sm font-semibold whitespace-nowrap shrink-0 transition-colors"
                >
                  Start a Project
                </Link>
              </div>

              <div className="pt-4 border-t border-slate-200 dark:border-blue-500/15 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#526477] dark:text-[#A8B8CC]">
                <span>Web Engineering</span>
                <span aria-hidden="true">·</span>
                <span>Python Automation</span>
                <span aria-hidden="true">·</span>
                <span>Cybersecurity</span>
                <span aria-hidden="true">·</span>
                <span>Technical Mentorship</span>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="lg:col-span-6 flex"
            >
              <div className="w-full rounded-2xl overflow-hidden border border-slate-200 dark:border-blue-500/20 bg-[#0B1D33] relative min-h-[340px] lg:min-h-[440px]">
                <SafeMediaImage
                  src="/src/assets/images/hero_architecture_1795685835340.jpg"
                  alt="NovaByte Technologies software engineering and cybersecurity architecture"
                  className="w-full h-full object-cover"
                  fallbackTitle="NovaByte Architecture"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#071426]/85 via-transparent to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-center justify-between gap-3 text-xs text-white/90">
                  <span className="font-mono">{settings?.tagline || 'BUILD. SECURE. INNOVATE. EMPOWER.'}</span>
                  <Link
                    to="/projects"
                    className="inline-flex items-center gap-1 font-medium text-[#93C5FD] hover:text-white"
                  >
                    View Selected Work
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* C. COMPANY INTRODUCTION */}
      <section className="py-20 lg:py-24 border-b border-slate-200/80 dark:border-blue-500/15 bg-[#F5F8FC] dark:bg-[#0B1D33]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
            <div className="lg:col-span-5">
              <div className="h-full min-h-[300px] rounded-2xl overflow-hidden border border-slate-200 dark:border-blue-500/20">
                <SafeMediaImage
                  src="/src/assets/images/about_engineering_1795685836444.jpg"
                  alt="NovaByte engineering collaboration workspace"
                  className="w-full h-full object-cover"
                  fallbackTitle="NovaByte Engineering Studio"
                />
              </div>
            </div>

            <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
              <div>
                <p className="font-mono text-xs text-[#2563EB] dark:text-[#60A5FA] mb-2">
                  About NovaByte Technologies
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0B1D33] dark:text-white" style={{ textWrap: 'balance' }}>
                  Technology Built Around Your Ambition.
                </h2>
              </div>

              <p className="text-base text-[#526477] dark:text-[#A8B8CC] leading-relaxed">
                {settings?.description ||
                  'NovaByte Technologies partners with individuals, startups, and growing businesses to design dependable digital products, automate manual workflows, strengthen security posture, and equip emerging engineers with real-world capability.'}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-4 border-t border-slate-200 dark:border-blue-500/15">
                <div>
                  <h3 className="font-display text-base font-semibold text-[#0B1D33] dark:text-white mb-1.5">
                    01. Innovation
                  </h3>
                  <p className="text-sm text-[#526477] dark:text-[#A8B8CC] leading-relaxed">
                    Thoughtful software and automation crafted around operational clarity and speed.
                  </p>
                </div>
                <div>
                  <h3 className="font-display text-base font-semibold text-[#0B1D33] dark:text-white mb-1.5">
                    02. Security
                  </h3>
                  <p className="text-sm text-[#526477] dark:text-[#A8B8CC] leading-relaxed">
                    Strict access governance, validated inputs, and resilience built into every layer.
                  </p>
                </div>
                <div>
                  <h3 className="font-display text-base font-semibold text-[#0B1D33] dark:text-white mb-1.5">
                    03. Excellence
                  </h3>
                  <p className="text-sm text-[#526477] dark:text-[#A8B8CC] leading-relaxed">
                    Clean engineering standards, transparent delivery, and long-term maintainability.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* D. SERVICES SECTION */}
      <section id="services" className="py-20 lg:py-24 border-b border-slate-200/80 dark:border-blue-500/15 bg-white dark:bg-[#071426]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <p className="font-mono text-xs text-[#2563EB] dark:text-[#60A5FA] mb-2">Core Capabilities</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0B1D33] dark:text-white" style={{ textWrap: 'balance' }}>
              Technology Solutions for a Smarter Future.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {services.map((srv, idx) => (
              <motion.article
                key={srv.id}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.35, delay: idx * 0.05 }}
                className="group p-7 rounded-2xl border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#0B1D33] hover:border-[#2563EB]/50 transition-colors flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-4 mb-5">
                    <div className="w-11 h-11 rounded-xl bg-[#2563EB]/10 dark:bg-[#2563EB]/20 text-[#2563EB] dark:text-[#60A5FA] flex items-center justify-center">
                      <ServiceIcon name={srv.icon_name} className="w-5 h-5" />
                    </div>
                    <span className="font-mono text-xs text-[#526477] dark:text-[#A8B8CC]">
                      0{idx + 1}
                    </span>
                  </div>

                  <h3 className="font-display text-xl font-bold text-[#0B1D33] dark:text-white mb-2.5">
                    {srv.title}
                  </h3>
                  <p className="text-sm text-[#526477] dark:text-[#A8B8CC] leading-relaxed mb-5">
                    {srv.short_description}
                  </p>

                  <ul className="space-y-2 mb-6">
                    {srv.capabilities.slice(0, 3).map((cap, i) => (
                      <li key={i} className="text-xs text-[#0B1D33] dark:text-slate-200 flex items-start gap-2">
                        <span className="text-[#2563EB] dark:text-[#60A5FA] font-mono mt-0.5">—</span>
                        <span>{cap}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  to={`/services/${srv.slug}`}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2563EB] dark:text-[#60A5FA] group-hover:gap-2.5 transition-all"
                >
                  Learn More
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* E. WHY CHOOSE NOVABYTE */}
      <section className="py-20 lg:py-24 border-b border-slate-200/80 dark:border-blue-500/15 bg-[#F5F8FC] dark:bg-[#0B1D33]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <p className="font-mono text-xs text-[#2563EB] dark:text-[#60A5FA] mb-2">Engineering Standards</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0B1D33] dark:text-white" style={{ textWrap: 'balance' }}>
              Why Businesses Choose NovaByte.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {differentiators.map((item) => (
              <div
                key={item.num}
                className="p-6 rounded-xl border border-slate-200 dark:border-blue-500/15 bg-white dark:bg-[#071426]"
              >
                <span className="font-mono text-xs font-medium text-[#2563EB] dark:text-[#60A5FA]">
                  {item.num}
                </span>
                <h3 className="font-display text-lg font-semibold text-[#0B1D33] dark:text-white mt-2 mb-2">
                  {item.title}
                </h3>
                <p className="text-sm text-[#526477] dark:text-[#A8B8CC] leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* F. OUR DEVELOPMENT PROCESS */}
      <section className="py-20 lg:py-24 border-b border-slate-200/80 dark:border-blue-500/15 bg-white dark:bg-[#071426]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <p className="font-mono text-xs text-[#2563EB] dark:text-[#60A5FA] mb-2">Delivery Workflow</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0B1D33] dark:text-white" style={{ textWrap: 'balance' }}>
              Five Disciplined Stages From Brief to Production.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
            {processStages.map((stage, idx) => (
              <motion.div
                key={stage.step}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.3, delay: idx * 0.06 }}
                className="relative pt-6 border-t-2 border-[#2563EB]/30 dark:border-[#3B82F6]/30"
              >
                <span className="font-mono text-xs font-semibold text-[#2563EB] dark:text-[#60A5FA]">
                  {stage.step}
                </span>
                <h3 className="font-display text-base font-bold text-[#0B1D33] dark:text-white mt-2 mb-2">
                  {stage.title}
                </h3>
                <p className="text-xs text-[#526477] dark:text-[#A8B8CC] leading-relaxed">
                  {stage.detail}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* G. SELECTED PROJECTS / FEATURED PORTFOLIO */}
      <section className="py-20 lg:py-24 border-b border-slate-200/80 dark:border-blue-500/15 bg-[#F5F8FC] dark:bg-[#0B1D33]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <p className="font-mono text-xs text-[#2563EB] dark:text-[#60A5FA] mb-2">Engineering Portfolio</p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0B1D33] dark:text-white">
                Selected Work. Real Engineering.
              </h2>
            </div>
            <Link
              to="/projects"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2563EB] dark:text-[#60A5FA] hover:underline whitespace-nowrap"
            >
              Browse All Projects
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {loading ? (
            <div className="h-64 rounded-2xl bg-slate-200/60 dark:bg-[#071426] animate-pulse" />
          ) : (
            <div className="space-y-10">
              {projects.slice(0, 3).map((proj, idx) => (
                <article
                  key={proj.id}
                  className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch rounded-2xl overflow-hidden border border-slate-200 dark:border-blue-500/20 bg-white dark:bg-[#071426] p-6 sm:p-8"
                >
                  <div className={`lg:col-span-6 ${idx % 2 === 1 ? 'lg:order-2' : ''}`}>
                    <div className="h-full min-h-[260px] rounded-xl overflow-hidden border border-slate-200 dark:border-blue-500/15">
                      <SafeMediaImage
                        src={proj.cover_image}
                        alt={proj.title}
                        className="w-full h-full object-cover hover:scale-[1.02] transition-transform duration-300"
                        fallbackTitle={proj.title}
                      />
                    </div>
                  </div>

                  <div className={`lg:col-span-6 flex flex-col justify-between space-y-5 ${idx % 2 === 1 ? 'lg:order-1' : ''}`}>
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#526477] dark:text-[#A8B8CC]">
                        <span className="font-medium text-[#2563EB] dark:text-[#60A5FA]">{proj.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{proj.status}</span>
                        {proj.is_demo && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>Demonstration Case Study</span>
                          </>
                        )}
                      </div>

                      <h3 className="font-display text-2xl font-bold text-[#0B1D33] dark:text-white">
                        {proj.title}
                      </h3>

                      <p className="text-sm text-[#526477] dark:text-[#A8B8CC] leading-relaxed">
                        {proj.short_description}
                      </p>

                      <p className="font-mono text-xs text-[#526477] dark:text-[#A8B8CC] pt-2">
                        {proj.technologies.join(' · ')}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 pt-4 border-t border-slate-100 dark:border-blue-500/10">
                      <Link
                        to={`/projects/${proj.slug}`}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold transition-colors"
                      >
                        View Case Study
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                      {proj.live_url && (
                        <a
                          href={proj.live_url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-medium text-[#526477] dark:text-[#A8B8CC] hover:text-[#2563EB]"
                        >
                          Live Project
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* H. TEAM SECTION */}
      <section className="py-20 lg:py-24 border-b border-slate-200/80 dark:border-blue-500/15 bg-white dark:bg-[#071426]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <p className="font-mono text-xs text-[#2563EB] dark:text-[#60A5FA] mb-2">Engineering Leadership</p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0B1D33] dark:text-white">
                The Minds Behind the Technology.
              </h2>
            </div>
            <Link
              to="/team"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2563EB] dark:text-[#60A5FA] hover:underline whitespace-nowrap"
            >
              View All Engineers
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {team.slice(0, 3).map((member) => (
              <Link
                key={member.id}
                to={`/developers/${member.username}`}
                className="group rounded-2xl border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#0B1D33] p-6 hover:border-[#2563EB]/50 transition-colors flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-16 h-16 rounded-xl overflow-hidden border border-slate-200 dark:border-blue-500/20 shrink-0">
                      <SafeMediaImage
                        src={member.avatar_url}
                        alt={member.full_name}
                        className="w-full h-full object-cover"
                        fallbackTitle={member.full_name}
                      />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-display text-lg font-bold text-[#0B1D33] dark:text-white truncate">
                        {member.full_name}
                      </h3>
                      <p className="text-xs font-medium text-[#2563EB] dark:text-[#60A5FA] truncate">
                        {member.title}
                      </p>
                    </div>
                  </div>
                  <p className="text-sm text-[#526477] dark:text-[#A8B8CC] leading-relaxed line-clamp-3 mb-4">
                    {member.short_bio}
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-200/80 dark:border-blue-500/15 flex items-center justify-between text-xs">
                  <span className="font-mono text-[#526477] dark:text-[#A8B8CC] truncate max-w-[200px]">
                    {member.skills.slice(0, 3).join(' · ')}
                  </span>
                  <span className="font-semibold text-[#2563EB] dark:text-[#60A5FA] group-hover:translate-x-0.5 transition-transform whitespace-nowrap">
                    Profile &rarr;
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* I. TESTIMONIAL CAROUSEL */}
      {activeTestimonial && (
        <section className="py-20 lg:py-24 border-b border-slate-200/80 dark:border-blue-500/15 bg-[#F5F8FC] dark:bg-[#0B1D33]">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <p className="font-mono text-xs text-[#2563EB] dark:text-[#60A5FA] mb-2">
                  Client Perspectives
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0B1D33] dark:text-white">
                  Trusted Partnerships. Meaningful Results.
                </h2>
              </div>

              {testimonials.length > 1 && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Previous testimonial"
                    onClick={() => setTestimonialIdx((i) => (i - 1 + testimonials.length) % testimonials.length)}
                    className="w-10 h-10 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-white dark:bg-[#071426] flex items-center justify-center hover:border-[#2563EB]"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next testimonial"
                    onClick={() => setTestimonialIdx((i) => (i + 1) % testimonials.length)}
                    className="w-10 h-10 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-white dark:bg-[#071426] flex items-center justify-center hover:border-[#2563EB]"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

            <div className="p-8 sm:p-10 rounded-2xl border border-slate-200 dark:border-blue-500/20 bg-white dark:bg-[#071426] space-y-6">
              {activeTestimonial.is_demo && (
                <p className="font-mono text-xs text-[#526477] dark:text-[#A8B8CC]">
                  Sample Demonstration Content — Managed in Admin Dashboard
                </p>
              )}
              <blockquote className="text-lg sm:text-xl font-medium text-[#0B1D33] dark:text-white leading-relaxed">
                &ldquo;{activeTestimonial.content}&rdquo;
              </blockquote>
              <div className="flex items-center gap-4 pt-4 border-t border-slate-100 dark:border-blue-500/15">
                <div className="w-12 h-12 rounded-xl overflow-hidden border border-slate-200 dark:border-blue-500/20 shrink-0">
                  <SafeMediaImage
                    src={activeTestimonial.avatar_url}
                    alt={activeTestimonial.client_name}
                    className="w-full h-full object-cover"
                    fallbackTitle={activeTestimonial.client_name}
                  />
                </div>
                <div>
                  <p className="font-display text-sm font-bold text-[#0B1D33] dark:text-white">
                    {activeTestimonial.client_name}
                  </p>
                  <p className="text-xs text-[#526477] dark:text-[#A8B8CC]">
                    {activeTestimonial.client_role} · {activeTestimonial.company}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* J. TECHNOLOGY STACK */}
      <section className="py-20 lg:py-24 border-b border-slate-200/80 dark:border-blue-500/15 bg-white dark:bg-[#071426]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <p className="font-mono text-xs text-[#2563EB] dark:text-[#60A5FA] mb-2">Core Tooling</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0B1D33] dark:text-white">
              Powered by Modern Technology.
            </h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {stackItems.map((tech, idx) => {
              const icons = [Code2, Terminal, Cpu, Globe, Layers, Database, Lock, Wrench];
              const Icon = icons[idx % icons.length];
              return (
                <div
                  key={tech.name}
                  className="p-4 rounded-xl border border-slate-200 dark:border-blue-500/15 bg-[#F5F8FC] dark:bg-[#0B1D33] flex flex-col justify-between gap-3"
                >
                  <Icon className="w-4 h-4 text-[#2563EB] dark:text-[#60A5FA]" />
                  <div>
                    <p className="font-display text-sm font-semibold text-[#0B1D33] dark:text-white">{tech.name}</p>
                    <p className="text-[11px] text-[#526477] dark:text-[#A8B8CC]">{tech.group}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* K. INSIGHTS / BLOG */}
      <section className="py-20 lg:py-24 border-b border-slate-200/80 dark:border-blue-500/15 bg-[#F5F8FC] dark:bg-[#0B1D33]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <p className="font-mono text-xs text-[#2563EB] dark:text-[#60A5FA] mb-2">Technical Journal</p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0B1D33] dark:text-white">
                Insights, Ideas &amp; Technical Knowledge.
              </h2>
            </div>
            <Link
              to="/insights"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2563EB] dark:text-[#60A5FA] hover:underline whitespace-nowrap"
            >
              Read All Articles
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {posts.slice(0, 3).map((post) => (
              <Link
                key={post.id}
                to={`/insights/${post.slug}`}
                className="group rounded-2xl overflow-hidden border border-slate-200 dark:border-blue-500/20 bg-white dark:bg-[#071426] flex flex-col"
              >
                <div className="aspect-[4/3] overflow-hidden border-b border-slate-100 dark:border-blue-500/15">
                  <SafeMediaImage
                    src={post.cover_image}
                    alt={post.title}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    fallbackTitle={post.title}
                  />
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-2 text-xs text-[#526477] dark:text-[#A8B8CC]">
                      <span className="font-medium text-[#2563EB] dark:text-[#60A5FA]">{post.category_slug}</span>
                      <span aria-hidden="true">·</span>
                      <span>{post.reading_time}</span>
                    </div>
                    <h3 className="font-display text-lg font-bold text-[#0B1D33] dark:text-white group-hover:text-[#2563EB] dark:group-hover:text-[#60A5FA] transition-colors">
                      {post.title}
                    </h3>
                    <p className="text-sm text-[#526477] dark:text-[#A8B8CC] line-clamp-2">
                      {post.excerpt}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-slate-100 dark:border-blue-500/10 flex items-center justify-between text-xs text-[#526477] dark:text-[#A8B8CC]">
                    <span>{post.author_name}</span>
                    <span className="font-mono tabular-nums">{post.published_at.slice(0, 10)}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* L. CALL TO ACTION */}
      <section className="py-20 border-b border-slate-200/80 dark:border-blue-500/15 bg-[#071426] text-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight" style={{ textWrap: 'balance' }}>
            Have an Idea? Let&apos;s Engineer It.
          </h2>
          <p className="text-base text-[#A8B8CC] max-w-2xl mx-auto leading-relaxed">
            Whether you need a powerful digital platform, intelligent automation, professional training, or stronger cybersecurity, NovaByte is ready to help.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <a
              href="#contact"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold transition-colors"
            >
              Start a Project
              <ArrowRight className="w-4 h-4" />
            </a>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-blue-500/30 bg-[#0B1D33] hover:bg-[#102946] text-white text-sm font-semibold transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-emerald-400" />
              Chat on WhatsApp
            </a>
          </div>
        </div>
      </section>

      {/* M. FAQ SECTION */}
      <section className="py-20 lg:py-24 border-b border-slate-200/80 dark:border-blue-500/15 bg-white dark:bg-[#071426]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-10">
            <p className="font-mono text-xs text-[#2563EB] dark:text-[#60A5FA] mb-2">Common Questions</p>
            <h2 className="font-display text-3xl font-bold tracking-tight text-[#0B1D33] dark:text-white">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="divide-y divide-slate-200 dark:divide-blue-500/15 border-y border-slate-200 dark:border-blue-500/15">
            {faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={idx}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full py-5 flex items-center justify-between gap-4 text-left"
                  >
                    <span className="font-display text-base font-semibold text-[#0B1D33] dark:text-white">
                      {faq.q}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 shrink-0 text-[#526477] dark:text-[#A8B8CC] transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="pb-5 text-sm text-[#526477] dark:text-[#A8B8CC] leading-relaxed">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* N. CONTACT SECTION */}
      <section id="contact" className="py-20 lg:py-24 bg-[#F5F8FC] dark:bg-[#0B1D33]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-5 space-y-6">
              <div>
                <p className="font-mono text-xs text-[#2563EB] dark:text-[#60A5FA] mb-2">Start a Conversation</p>
                <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0B1D33] dark:text-white" style={{ textWrap: 'balance' }}>
                  Let&apos;s Discuss Your Next Engineering Initiative.
                </h2>
              </div>
              <p className="text-sm sm:text-base text-[#526477] dark:text-[#A8B8CC] leading-relaxed">
                Share your goals, technical requirements, or training needs. Inquiries are stored securely and reviewed directly by the NovaByte engineering team.
              </p>

              <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-blue-500/15 text-sm">
                <div>
                  <p className="text-xs text-[#526477] dark:text-[#A8B8CC]">Email</p>
                  <a
                    href={`mailto:${settings?.email || 'contact.novabytetechinc@gmail.com'}`}
                    className="font-medium text-[#0B1D33] dark:text-white hover:text-[#2563EB]"
                  >
                    {settings?.email || 'contact.novabytetechinc@gmail.com'}
                  </a>
                </div>
                <div>
                  <p className="text-xs text-[#526477] dark:text-[#A8B8CC]">WhatsApp Direct</p>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 font-medium text-[#14532D] dark:text-emerald-400 hover:underline"
                  >
                    {settings?.whatsapp || '+2347044653542'}
                    <ArrowUpRight className="w-4 h-4" />
                  </a>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <ContactInquiryForm />
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
