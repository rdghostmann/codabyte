import Database from 'better-sqlite3';
import path from 'path';
import crypto from 'crypto';

const dbPath = path.resolve(process.cwd(), 'CodaByte.db');
export const db = new Database(dbPath);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

export function uid(prefix = ''): string {
  const id = crypto.randomUUID().replace(/-/g, '').slice(0, 16);
  return prefix ? `${prefix}_${id}` : id;
}

export function safeJsonParse<T>(value: string | null | undefined, fallback: T): T {
  if (!value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

export function initializeDatabase(): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      full_name TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('super_admin', 'admin', 'investor', 'developer', 'team_member')),
      status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active', 'pending', 'suspended', 'deactivated')),
      avatar_url TEXT DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS invitations (
      id TEXT PRIMARY KEY,
      token TEXT NOT NULL UNIQUE,
      email TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('admin', 'investor', 'developer', 'team_member')),
      organization TEXT DEFAULT '',
      invited_by TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      accepted_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS investor_profiles (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
      organization TEXT NOT NULL DEFAULT '',
      contact_phone TEXT DEFAULT '',
      logo_url TEXT DEFAULT '',
      interests TEXT DEFAULT '',
      verification_status TEXT NOT NULL DEFAULT 'pending' CHECK(verification_status IN ('verified', 'pending')),
      bio TEXT DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS developer_profiles (
      id TEXT PRIMARY KEY,
      user_id TEXT UNIQUE REFERENCES users(id) ON DELETE SET NULL,
      username TEXT NOT NULL UNIQUE,
      full_name TEXT NOT NULL,
      title TEXT NOT NULL DEFAULT '',
      short_bio TEXT DEFAULT '',
      extended_bio TEXT DEFAULT '',
      location TEXT DEFAULT '',
      email TEXT DEFAULT '',
      phone TEXT DEFAULT '',
      avatar_url TEXT DEFAULT '',
      cover_url TEXT DEFAULT '',
      availability_status TEXT DEFAULT 'Available for Projects',
      specialization TEXT DEFAULT '',
      skills_json TEXT DEFAULT '[]',
      languages_json TEXT DEFAULT '[]',
      frameworks_json TEXT DEFAULT '[]',
      tools_json TEXT DEFAULT '[]',
      years_experience INTEGER DEFAULT 0,
      interests_json TEXT DEFAULT '[]',
      hobbies_json TEXT DEFAULT '[]',
      experience_json TEXT DEFAULT '[]',
      certifications_json TEXT DEFAULT '[]',
      education_json TEXT DEFAULT '[]',
      social_links_json TEXT DEFAULT '{}',
      website_links_json TEXT DEFAULT '{}',
      public_visible INTEGER NOT NULL DEFAULT 1,
      featured INTEGER NOT NULL DEFAULT 0,
      is_demo INTEGER NOT NULL DEFAULT 0,
      display_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS projects (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      short_description TEXT NOT NULL,
      overview TEXT DEFAULT '',
      vision_objectives TEXT DEFAULT '',
      problem_statement TEXT DEFAULT '',
      proposed_solution TEXT DEFAULT '',
      implementation_details TEXT DEFAULT '',
      results_outcomes TEXT DEFAULT '',
      category TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Planning' CHECK(status IN ('Proposed', 'Planning', 'In Progress', 'Under Review', 'Completed', 'On Hold', 'Cancelled', 'Archived')),
      stage TEXT DEFAULT 'Architecture',
      technologies_json TEXT DEFAULT '[]',
      cover_image TEXT DEFAULT '',
      gallery_json TEXT DEFAULT '[]',
      live_url TEXT DEFAULT '',
      repo_url TEXT DEFAULT '',
      is_featured INTEGER NOT NULL DEFAULT 0,
      is_published INTEGER NOT NULL DEFAULT 1,
      is_demo INTEGER NOT NULL DEFAULT 0,
      display_order INTEGER NOT NULL DEFAULT 0,
      start_date TEXT DEFAULT '',
      target_end_date TEXT DEFAULT '',
      actual_end_date TEXT DEFAULT '',
      seo_title TEXT DEFAULT '',
      seo_description TEXT DEFAULT '',
      created_by TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS project_assignments (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
      developer_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      contribution_role TEXT NOT NULL DEFAULT 'Software Engineer',
      access_level TEXT NOT NULL DEFAULT 'contributor' CHECK(access_level IN ('lead', 'contributor', 'viewer')),
      status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active', 'completed', 'removed')),
      assigned_by TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(project_id, developer_user_id)
    );

    CREATE TABLE IF NOT EXISTS project_investor_access (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
      investor_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      access_level TEXT NOT NULL DEFAULT 'read_only' CHECK(access_level IN ('read_only', 'download')),
      status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active', 'revoked')),
      expires_at TEXT DEFAULT '',
      approved_by TEXT,
      notes TEXT DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(project_id, investor_user_id)
    );

    CREATE TABLE IF NOT EXISTS project_milestones (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      description TEXT DEFAULT '',
      target_date TEXT DEFAULT '',
      actual_date TEXT DEFAULT '',
      status TEXT NOT NULL DEFAULT 'Not Started' CHECK(status IN ('Not Started', 'In Progress', 'Awaiting Review', 'Completed', 'Delayed')),
      assigned_developer_ids_json TEXT DEFAULT '[]',
      completion_notes TEXT DEFAULT '',
      proof_urls_json TEXT DEFAULT '[]',
      approval_status TEXT NOT NULL DEFAULT 'pending' CHECK(approval_status IN ('pending', 'approved', 'rejected')),
      approved_by TEXT DEFAULT '',
      display_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS project_updates (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
      author_id TEXT REFERENCES users(id) ON DELETE SET NULL,
      author_name TEXT NOT NULL DEFAULT 'CodaByte Engineering',
      title TEXT NOT NULL,
      summary TEXT NOT NULL,
      challenges_blockers TEXT DEFAULT '',
      screenshots_json TEXT DEFAULT '[]',
      investor_visible INTEGER NOT NULL DEFAULT 0,
      approval_status TEXT NOT NULL DEFAULT 'pending' CHECK(approval_status IN ('pending', 'approved')),
      approved_by TEXT DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS project_deliverables (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
      milestone_id TEXT REFERENCES project_milestones(id) ON DELETE SET NULL,
      submitted_by TEXT REFERENCES users(id) ON DELETE SET NULL,
      submitter_name TEXT DEFAULT '',
      title TEXT NOT NULL,
      description TEXT DEFAULT '',
      file_url TEXT DEFAULT '',
      doc_type TEXT DEFAULT 'Technical Report',
      investor_visible INTEGER NOT NULL DEFAULT 0,
      approval_status TEXT NOT NULL DEFAULT 'pending' CHECK(approval_status IN ('pending', 'approved', 'changes_requested')),
      reviewed_by TEXT DEFAULT '',
      review_notes TEXT DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS project_discussions (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
      author_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      author_name TEXT NOT NULL,
      author_role TEXT NOT NULL,
      channel TEXT NOT NULL DEFAULT 'investor' CHECK(channel IN ('investor', 'internal')),
      message TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS developer_portfolios (
      id TEXT PRIMARY KEY,
      developer_profile_id TEXT NOT NULL REFERENCES developer_profiles(id) ON DELETE CASCADE,
      official_project_id TEXT REFERENCES projects(id) ON DELETE SET NULL,
      title TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      short_description TEXT NOT NULL,
      detailed_description TEXT DEFAULT '',
      cover_image TEXT DEFAULT '',
      screenshots_json TEXT DEFAULT '[]',
      category TEXT NOT NULL DEFAULT 'Web Application',
      tech_tags_json TEXT DEFAULT '[]',
      languages_json TEXT DEFAULT '[]',
      frameworks_json TEXT DEFAULT '[]',
      role_contribution TEXT DEFAULT '',
      start_date TEXT DEFAULT '',
      completion_date TEXT DEFAULT '',
      status TEXT NOT NULL DEFAULT 'Completed',
      live_url TEXT DEFAULT '',
      github_url TEXT DEFAULT '',
      extra_links_json TEXT DEFAULT '[]',
      is_featured INTEGER NOT NULL DEFAULT 0,
      visibility TEXT NOT NULL DEFAULT 'private' CHECK(visibility IN ('private', 'pending_review', 'public')),
      moderation_notes TEXT DEFAULT '',
      moderated_by TEXT DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS services (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      short_description TEXT NOT NULL,
      overview TEXT DEFAULT '',
      problems_solved_json TEXT DEFAULT '[]',
      capabilities_json TEXT DEFAULT '[]',
      benefits_json TEXT DEFAULT '[]',
      process_steps_json TEXT DEFAULT '[]',
      faqs_json TEXT DEFAULT '[]',
      icon_name TEXT NOT NULL DEFAULT 'Code2',
      cover_image TEXT DEFAULT '',
      is_published INTEGER NOT NULL DEFAULT 1,
      display_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS blog_categories (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      description TEXT DEFAULT ''
    );

    CREATE TABLE IF NOT EXISTS blog_posts (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      excerpt TEXT NOT NULL,
      content TEXT NOT NULL,
      cover_image TEXT DEFAULT '',
      category_slug TEXT NOT NULL,
      tags_json TEXT DEFAULT '[]',
      author_name TEXT NOT NULL,
      author_user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
      status TEXT NOT NULL DEFAULT 'Published' CHECK(status IN ('Draft', 'Scheduled', 'Published', 'Archived')),
      reading_time TEXT DEFAULT '5 min read',
      seo_title TEXT DEFAULT '',
      seo_description TEXT DEFAULT '',
      published_at TEXT DEFAULT (datetime('now')),
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS testimonials (
      id TEXT PRIMARY KEY,
      client_name TEXT NOT NULL,
      client_role TEXT NOT NULL,
      company TEXT NOT NULL,
      avatar_url TEXT DEFAULT '',
      content TEXT NOT NULL,
      project_id TEXT REFERENCES projects(id) ON DELETE SET NULL,
      is_demo INTEGER NOT NULL DEFAULT 1,
      status TEXT NOT NULL DEFAULT 'approved' CHECK(status IN ('pending', 'approved', 'rejected')),
      is_featured INTEGER NOT NULL DEFAULT 1,
      display_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS inquiries (
      id TEXT PRIMARY KEY,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT DEFAULT '',
      service_interest TEXT NOT NULL,
      budget TEXT DEFAULT '',
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'New' CHECK(status IN ('New', 'Contacted', 'In Discussion', 'Converted', 'Closed')),
      internal_notes TEXT DEFAULT '',
      is_read INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS site_settings (
      id INTEGER PRIMARY KEY CHECK(id = 1),
      company_name TEXT NOT NULL DEFAULT 'CodaByte Technologies',
      tagline TEXT NOT NULL DEFAULT 'BUILD. SECURE. INNOVATE. EMPOWER.',
      positioning TEXT NOT NULL DEFAULT 'We build, secure, and teach powerful digital solutions for individuals, startups, and growing businesses.',
      description TEXT NOT NULL DEFAULT 'CodaByte Technologies engineers production web platforms, Python automation systems, cybersecurity resilience, and practical software education.',
      email TEXT NOT NULL DEFAULT 'contact.CodaBytetechinc@gmail.com',
      whatsapp TEXT NOT NULL DEFAULT '+2347044653542',
      address TEXT DEFAULT 'Lagos & Remote Engineering Hub',
      social_links_json TEXT DEFAULT '{}',
      seo_title TEXT NOT NULL DEFAULT 'CodaByte Technologies — Build. Secure. Innovate. Empower.',
      seo_description TEXT NOT NULL DEFAULT 'Web development, Python automation, cybersecurity solutions, and technology training.',
      hero_headline TEXT NOT NULL DEFAULT 'Engineering Digital Solutions That Move Businesses Forward.',
      hero_subtext TEXT NOT NULL DEFAULT 'From intelligent software and high-performing websites to cybersecurity and technology education, we help individuals and businesses turn ambitious ideas into powerful digital solutions.',
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      type TEXT NOT NULL DEFAULT 'info',
      link TEXT DEFAULT '',
      is_read INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS activity_logs (
      id TEXT PRIMARY KEY,
      actor_user_id TEXT,
      actor_name TEXT NOT NULL,
      action TEXT NOT NULL,
      resource_type TEXT NOT NULL,
      resource_id TEXT DEFAULT '',
      details TEXT DEFAULT '',
      ip_address TEXT DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_projects_slug ON projects(slug);
    CREATE INDEX IF NOT EXISTS idx_projects_published ON projects(is_published, is_featured);
    CREATE INDEX IF NOT EXISTS idx_blog_slug ON blog_posts(slug);
    CREATE INDEX IF NOT EXISTS idx_blog_status ON blog_posts(status);
    CREATE INDEX IF NOT EXISTS idx_dev_username ON developer_profiles(username);
    CREATE INDEX IF NOT EXISTS idx_milestones_project ON project_milestones(project_id);
    CREATE INDEX IF NOT EXISTS idx_updates_project ON project_updates(project_id);
    CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id, is_read);
    CREATE INDEX IF NOT EXISTS idx_activity_created ON activity_logs(created_at DESC);
  `);

  seedInitialData();
}

function seedInitialData(): void {
  const settingsExists = db.prepare('SELECT id FROM site_settings WHERE id = 1').get();
  if (!settingsExists) {
    db.prepare(`
      INSERT INTO site_settings (id, social_links_json) VALUES (1, ?)
    `).run(JSON.stringify({
      github: 'https://github.com/CodaBytetech',
      linkedin: 'https://linkedin.com/company/CodaBytetech',
      twitter: 'https://x.com/CodaBytetech',
    }));
  }

  const serviceCount = (db.prepare('SELECT COUNT(*) as c FROM services').get() as { c: number }).c;
  if (serviceCount === 0) {
    const insertService = db.prepare(`
      INSERT INTO services (id, slug, title, short_description, overview, problems_solved_json, capabilities_json, benefits_json, process_steps_json, faqs_json, icon_name, cover_image, is_published, display_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
    `);

    insertService.run(
      'srv_web_dev',
      'web-development',
      'Web Development',
      'Business websites, e-commerce platforms, custom SaaS applications, executive dashboards, and resilient API integrations engineered for scale.',
      'We architect and deliver full-stack web systems designed for reliability, sub-second responsiveness, and long-term maintainability. From public brand experiences to multi-tenant SaaS backends, every interface is paired with validated data pipelines.',
      JSON.stringify([
        'Slow, brittle legacy websites that lose prospective buyers before conversion',
        'Fragmented operational spreadsheets that need unified internal dashboards',
        'Disconnected third-party payment, CRM, and ERP APIs requiring reliable orchestration'
      ]),
      JSON.stringify([
        'High-converting corporate websites & landing platforms',
        'Custom e-commerce & checkout integrations',
        'Multi-tenant SaaS architectures & operational dashboards',
        'REST & GraphQL API design and integration'
      ]),
      JSON.stringify([
        'Clean, maintainable TypeScript & React/Next.js codebase',
        'WCAG-compliant accessibility and mobile-first responsiveness',
        'Built-in technical SEO, structured schema, and Core Web Vitals optimization'
      ]),
      JSON.stringify([
        { step: '01', title: 'Discovery & Scope', detail: 'Align business outcomes, user flows, and integration boundaries.' },
        { step: '02', title: 'System Architecture', detail: 'Define data models, API contracts, and security controls.' },
        { step: '03', title: 'Iterative Engineering', detail: 'Build modular UI and server routes with automated validation.' },
        { step: '04', title: 'QA & Launch', detail: 'Conduct security checks, load verification, and production rollout.' }
      ]),
      JSON.stringify([
        { q: 'How long does a typical custom web platform take?', a: 'Marketing platforms typically ship in 3–5 weeks; custom SaaS or dashboard applications range from 6–12 weeks depending on integrations.' },
        { q: 'Do you provide ongoing maintenance after launch?', a: 'Yes. Every project includes structured handover documentation and optional ongoing engineering support.' }
      ]),
      'Globe',
      '/src/assets/images/project_fintech_1795685836599.jpg',
      1
    );

    insertService.run(
      'srv_python_auto',
      'python-automation',
      'Python Development & Automation',
      'Custom Python applications, business process automation, scheduled data pipelines, document processing, and backend integrations.',
      'Eliminate repetitive manual bottlenecks with deterministic Python services, ETL workflows, and automated operational scripts that connect your internal tools cleanly.',
      JSON.stringify([
        'Hours lost each week copying data between spreadsheets, invoices, and CRMs',
        'Error-prone manual reporting and inconsistent data formatting',
        'Lack of reliable scheduled synchronization across business tools'
      ]),
      JSON.stringify([
        'Custom Python backend APIs (FastAPI / Django)',
        'Automated data ingestion, cleaning, and reporting pipelines',
        'Workflow orchestration & scheduled background workers',
        'Document parsing, webhook bridges, and third-party SDK integrations'
      ]),
      JSON.stringify([
        'Measurable reduction in manual operational overhead',
        'Deterministic logging, retry handling, and alerting on failures',
        'Clean modular scripts your internal team can inspect and extend'
      ]),
      JSON.stringify([
        { step: '01', title: 'Workflow Audit', detail: 'Map manual bottlenecks, data sources, and edge cases.' },
        { step: '02', title: 'Pipeline Design', detail: 'Specify idempotency, retries, and schema validation.' },
        { step: '03', title: 'Python Implementation', detail: 'Write tested services with structured audit logging.' },
        { step: '04', title: 'Deployment & Monitoring', detail: 'Containerize and schedule with clear failure notifications.' }
      ]),
      JSON.stringify([
        { q: 'Can you automate workflows across our existing tools?', a: 'Yes, we build secure Python bridges for REST APIs, databases, email systems, spreadsheets, and cloud storage.' }
      ]),
      'Terminal',
      '/src/assets/images/project_automation_1795685839125.jpg',
      2
    );

    insertService.run(
      'srv_cybersec',
      'cybersecurity-solutions',
      'Cybersecurity Solutions',
      'Website hardening, security assessments, vulnerability identification, access-control architecture, and team security awareness.',
      'Security is engineered from day one, not bolted on after an incident. We help organizations audit web applications, tighten authentication and permissions, and eliminate common attack surfaces.',
      JSON.stringify([
        'Exposed API endpoints, weak authentication flows, or missing role checks',
        'Unpatched web applications vulnerable to injection or XSS attacks',
        'Lack of visibility into administrative actions and access logs'
      ]),
      JSON.stringify([
        'Web application & API security assessments',
        'Vulnerability identification & remediation guidance',
        'Role-Based Access Control (RBAC) & session hardening',
        'Security awareness workshops & engineering best-practice consulting'
      ]),
      JSON.stringify([
        'Actionable remediation reports prioritized by real business risk',
        'Hardened server-side validation, headers, and audit trails',
        'Stronger confidence for stakeholders, clients, and partners'
      ]),
      JSON.stringify([
        { step: '01', title: 'Threat Modeling', detail: 'Identify critical assets, trust boundaries, and entry points.' },
        { step: '02', title: 'Assessment & Testing', detail: 'Review authentication, authorization, inputs, and configuration.' },
        { step: '03', title: 'Remediation Engineering', detail: 'Patch vulnerabilities and implement server-side safeguards.' },
        { step: '04', title: 'Verification & Training', detail: 'Re-test fixes and brief your team on secure operations.' }
      ]),
      JSON.stringify([
        { q: 'Do you audit applications built by other teams?', a: 'Yes. We review existing codebases and deployed web apps and deliver clear, prioritized remediation steps.' }
      ]),
      'ShieldCheck',
      '/src/assets/images/insight_security_1795685839322.jpg',
      3
    );

    insertService.run(
      'srv_tech_edu',
      'technology-education',
      'Technology Training & Mentorship',
      'Practical Python training, web development mentorship, hands-on software engineering cohorts, and digital skills development.',
      'We bridge the gap between syntax tutorials and production engineering. Our mentorship and structured training programs equip individuals and teams to write clean, secure, real-world software.',
      JSON.stringify([
        'Learners stuck in tutorial loops without shipping production projects',
        'Teams needing practical upskilling in Python, TypeScript, or web security',
        'Aspiring engineers lacking structured code reviews and architecture guidance'
      ]),
      JSON.stringify([
        'Foundational to applied Python programming tracks',
        'Full-stack web development mentorship (React, TypeScript, APIs)',
        'Project-based code reviews & engineering portfolio coaching',
        'Practical digital literacy & cybersecurity hygiene training'
      ]),
      JSON.stringify([
        'Real portfolio artifacts built with industry workflows (Git, testing, APIs)',
        'Direct mentorship from practicing engineers',
        'Clear learning milestones tailored to individual or corporate goals'
      ]),
      JSON.stringify([
        { step: '01', title: 'Skill Baseline', detail: 'Assess current technical comfort and career or team objectives.' },
        { step: '02', title: 'Curriculum Plan', detail: 'Map weekly hands-on modules and real engineering tasks.' },
        { step: '03', title: 'Guided Building', detail: 'Pair programming, code reviews, and debugging practice.' },
        { step: '04', title: 'Portfolio Capstone', detail: 'Ship and present a complete, documented software project.' }
      ]),
      JSON.stringify([
        { q: 'Is training available for both beginners and working teams?', a: 'Yes. We run structured beginner foundations as well as applied engineering tracks for startups and professionals.' }
      ]),
      'GraduationCap',
      '/src/assets/images/about_engineering_1795685836444.jpg',
      4
    );
  }

  const devCount = (db.prepare('SELECT COUNT(*) as c FROM developer_profiles').get() as { c: number }).c;
  if (devCount === 0) {
    const insertDev = db.prepare(`
      INSERT INTO developer_profiles (
        id, username, full_name, title, short_bio, extended_bio, location, email,
        avatar_url, cover_url, availability_status, specialization,
        skills_json, languages_json, frameworks_json, tools_json, years_experience,
        interests_json, hobbies_json, social_links_json, website_links_json,
        public_visible, featured, is_demo, display_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 1, 1, ?)
    `);

    insertDev.run(
      'dev_demo_1',
      'chinedu-okafor',
      'Chinedu Okafor (Demo Profile)',
      'Principal Systems & Web Architect',
      'Demonstration profile: Leads full-stack platform architecture, TypeScript APIs, and distributed cloud deployments.',
      'Illustrative engineering profile showing how CodaByte team members present their technical expertise, project history, and open-source work.',
      'Lagos, Nigeria',
      'contact.CodaBytetechinc@gmail.com',
      '/src/assets/images/team_portrait_1_1795685850490.jpg',
      '/src/assets/images/hero_architecture_1795685835340.jpg',
      'Available for Architecture Reviews',
      'Full-Stack Web & Cloud Systems',
      JSON.stringify(['System Architecture', 'API Design', 'Database Modeling', 'Technical Mentorship']),
      JSON.stringify(['TypeScript', 'Python', 'SQL']),
      JSON.stringify(['Next.js', 'React', 'Node.js', 'FastAPI']),
      JSON.stringify(['Docker', 'PostgreSQL', 'MongoDB', 'Git']),
      6,
      JSON.stringify(['Distributed Systems', 'Developer Tooling', 'EdTech']),
      JSON.stringify(['Technical Writing', 'Chess', 'Open Source']),
      JSON.stringify({ github: 'https://github.com', linkedin: 'https://linkedin.com' }),
      JSON.stringify({ portfolio: 'https://CodaBytetech.example' }),
      1
    );

    insertDev.run(
      'dev_demo_2',
      'amara-nwosu',
      'Amara Nwosu (Demo Profile)',
      'Lead Cybersecurity & Python Engineer',
      'Demonstration profile: Specializes in application security assessments, Python automation pipelines, and RBAC governance.',
      'Illustrative engineering profile demonstrating security leadership, threat modeling, and automated compliance tooling inside the CodaByte ecosystem.',
      'Abuja / Remote',
      'contact.CodaBytetechinc@gmail.com',
      '/src/assets/images/team_portrait_2_1795685850600.jpg',
      '/src/assets/images/insight_security_1795685839322.jpg',
      'Leading Security Audits',
      'Cybersecurity & Python Automation',
      JSON.stringify(['AppSec Audits', 'Threat Modeling', 'RBAC Architecture', 'ETL Automation']),
      JSON.stringify(['Python', 'Bash', 'TypeScript']),
      JSON.stringify(['Django', 'FastAPI', 'Pytest']),
      JSON.stringify(['OWASP ZAP', 'Docker', 'Linux', 'GitHub Actions']),
      5,
      JSON.stringify(['Zero-Trust Architecture', 'Security Education', 'Data Privacy']),
      JSON.stringify(['CTF Challenges', 'Mentoring', 'Photography']),
      JSON.stringify({ github: 'https://github.com', linkedin: 'https://linkedin.com' }),
      JSON.stringify({}),
      2
    );
  }

  const projectCount = (db.prepare('SELECT COUNT(*) as c FROM projects').get() as { c: number }).c;
  if (projectCount === 0) {
    const insertProj = db.prepare(`
      INSERT INTO projects (
        id, slug, title, short_description, overview, vision_objectives, problem_statement,
        proposed_solution, implementation_details, results_outcomes, category, status, stage,
        technologies_json, cover_image, gallery_json, live_url, repo_url,
        is_featured, is_published, is_demo, display_order, start_date, target_end_date, actual_end_date
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 1, ?, ?, ?, ?)
    `);

    insertProj.run(
      'proj_demo_1',
      'aegis-security-operations-portal',
      'Aegis Enterprise Security Portal (Demo Showcase)',
      'Demonstration case study: Unified cloud posture monitoring, role-based audit reporting, and automated vulnerability triage dashboard.',
      'An illustrative enterprise cybersecurity operations platform demonstrating CodaByte’s capability in building high-density analytical interfaces backed by strict server-side access controls.',
      'Provide security teams and executive stakeholders with verifiable compliance posture, alert triage workflows, and immutable audit trails.',
      'Organizations managing multi-cloud environments struggled with fragmented spreadsheets and delayed visibility into critical configuration drift.',
      'Engineered a centralized web console with automated Python ingestion workers, normalized asset inventories, and role-scoped stakeholder views.',
      'Built with React, TypeScript, Tailwind CSS, Python FastAPI workers, and PostgreSQL row-level isolation with scheduled security checks.',
      'Demonstration showcase illustrating structured milestone delivery, RBAC isolation, and real-time posture reporting.',
      'Cybersecurity Solutions',
      'Completed',
      'Production Release',
      JSON.stringify(['TypeScript', 'React', 'Python', 'FastAPI', 'PostgreSQL', 'Docker']),
      '/src/assets/images/project_fintech_1795685836599.jpg',
      JSON.stringify(['/src/assets/images/project_fintech_1795685836599.jpg', '/src/assets/images/insight_security_1795685839322.jpg']),
      '',
      '',
      1,
      1,
      '2026-01-15',
      '2026-04-30',
      '2026-04-28'
    );

    insertProj.run(
      'proj_demo_2',
      'pyflow-enterprise-automation-engine',
      'PyFlow Data & Workflow Engine (Demo Showcase)',
      'Demonstration case study: Deterministic Python workflow orchestration and automated invoice reconciliation platform for growing operations.',
      'An illustrative business process automation platform showcasing how CodaByte eliminates repetitive manual data entry with resilient Python pipelines.',
      'Standardize cross-system ingestion, schema validation, and exception alerting across finance and operations teams.',
      'Manual CSV exports and human reconciliation across ERP and billing tools introduced delays and recurring formatting discrepancies.',
      'Designed an event-driven Python pipeline with visual DAG monitoring, idempotent job retries, and clear human-in-the-loop exception queues.',
      'Implemented modular Python task runners, Zod-validated webhook endpoints, and an interactive React operational dashboard.',
      'Demonstration showcase highlighting deterministic pipeline engineering and clean operational UX.',
      'Python Automation',
      'In Progress',
      'Milestone 3 — Pipeline QA',
      JSON.stringify(['Python', 'Next.js', 'TypeScript', 'MongoDB', 'Docker', 'Tailwind CSS']),
      '/src/assets/images/project_automation_1795685839125.jpg',
      JSON.stringify(['/src/assets/images/project_automation_1795685839125.jpg']),
      '',
      '',
      1,
      2,
      '2026-07-01',
      '2026-12-15',
      ''
    );

    insertProj.run(
      'proj_demo_3',
      'CodaByte-engineering-fellowship-lms',
      'Applied Engineering Mentorship Portal (Demo Showcase)',
      'Demonstration case study: Cohort-based Python and full-stack web learning platform with project rubric tracking and code review workflows.',
      'An illustrative technology education platform demonstrating structured cohort progression, mentor feedback loops, and portfolio publishing.',
      'Enable technical mentors to guide learners from foundational syntax to verified capstone software releases.',
      'Self-paced video learners lacked structured accountability, milestone reviews, and real engineering feedback.',
      'Built a milestone-driven cohort portal connecting curriculum checkpoints with mentor review queues and public graduate portfolios.',
      'Architected with TypeScript, Node.js, React, and structured rubric evaluation workflows.',
      'Demonstration showcase illustrating CodaByte’s commitment to practical software education.',
      'Technology Education',
      'Completed',
      'Cohort Active',
      JSON.stringify(['React', 'TypeScript', 'Node.js', 'Python', 'Tailwind CSS']),
      '/src/assets/images/about_engineering_1795685836444.jpg',
      JSON.stringify(['/src/assets/images/about_engineering_1795685836444.jpg']),
      '',
      '',
      0,
      3,
      '2026-02-01',
      '2026-05-15',
      '2026-05-12'
    );

    const insertMilestone = db.prepare(`
      INSERT INTO project_milestones (id, project_id, title, description, target_date, actual_date, status, approval_status, display_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insertMilestone.run('ms_1', 'proj_demo_1', '01. Threat Model & Access Matrix', 'Define RBAC roles, data boundaries, and audit schema.', '2026-02-01', '2026-01-30', 'Completed', 'approved', 1);
    insertMilestone.run('ms_2', 'proj_demo_1', '02. Core Telemetry API & Workers', 'Implement Python ingestion services and encrypted storage.', '2026-03-15', '2026-03-14', 'Completed', 'approved', 2);
    insertMilestone.run('ms_3', 'proj_demo_1', '03. Executive Security Dashboard', 'Ship analytics UI, exportable compliance reports, and QA verification.', '2026-04-30', '2026-04-28', 'Completed', 'approved', 3);

    insertMilestone.run('ms_4', 'proj_demo_2', '01. Workflow Discovery & Schema Spec', 'Map source connectors and validation rules.', '2026-08-01', '2026-07-29', 'Completed', 'approved', 1);
    insertMilestone.run('ms_5', 'proj_demo_2', '02. Python Worker Orchestrator', 'Build retryable ingestion workers and dead-letter queue.', '2026-10-15', '2026-10-18', 'Completed', 'approved', 2);
    insertMilestone.run('ms_6', 'proj_demo_2', '03. Exception Review Console', 'Interactive operator dashboard and security hardening.', '2026-12-15', '', 'In Progress', 'pending', 3);
  }

  const portfolioCount = (db.prepare('SELECT COUNT(*) as c FROM developer_portfolios').get() as { c: number }).c;
  if (portfolioCount === 0) {
    const insertPort = db.prepare(`
      INSERT INTO developer_portfolios (
        id, developer_profile_id, official_project_id, title, slug, short_description,
        detailed_description, cover_image, screenshots_json, category, tech_tags_json,
        languages_json, frameworks_json, role_contribution, completion_date, status,
        is_featured, visibility
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Completed', 1, 'public')
    `);

    insertPort.run(
      'port_demo_1',
      'dev_demo_1',
      'proj_demo_1',
      'Zero-Trust RBAC Gateway Architecture (Demo Entry)',
      'zero-trust-rbac-gateway',
      'Server-side authorization middleware and audit-logging architecture built for multi-tenant enterprise consoles.',
      'A demonstration personal engineering portfolio entry showcasing clean middleware composition, parameterized SQL queries, and deterministic session verification.',
      '/src/assets/images/project_fintech_1795685836599.jpg',
      JSON.stringify(['/src/assets/images/project_fintech_1795685836599.jpg']),
      'Security Architecture',
      JSON.stringify(['TypeScript', 'Node.js', 'PostgreSQL', 'JWT']),
      JSON.stringify(['TypeScript', 'SQL']),
      JSON.stringify(['Express', 'React']),
      'Lead Systems Architect',
      '2026-04-20'
    );

    insertPort.run(
      'port_demo_2',
      'dev_demo_2',
      'proj_demo_2',
      'Automated Vulnerability & Dependency Auditor (Demo Entry)',
      'automated-vulnerability-auditor',
      'Python CLI and webhook service that continuously inspects container images and dependency manifests.',
      'A demonstration portfolio entry highlighting Python automation for continuous application security hygiene.',
      '/src/assets/images/insight_security_1795685839322.jpg',
      JSON.stringify(['/src/assets/images/insight_security_1795685839322.jpg']),
      'Python Automation',
      JSON.stringify(['Python', 'FastAPI', 'Docker', 'GitHub Actions']),
      JSON.stringify(['Python']),
      JSON.stringify(['FastAPI', 'Pytest']),
      'Security Automation Engineer',
      '2026-09-10'
    );
  }

  const catCount = (db.prepare('SELECT COUNT(*) as c FROM blog_categories').get() as { c: number }).c;
  if (catCount === 0) {
    const insertCat = db.prepare('INSERT INTO blog_categories (id, name, slug, description) VALUES (?, ?, ?, ?)');
    insertCat.run('cat_1', 'Software Architecture', 'software-architecture', 'Designing resilient web systems and clean APIs.');
    insertCat.run('cat_2', 'Cybersecurity', 'cybersecurity', 'Practical application security, RBAC, and defense.');
    insertCat.run('cat_3', 'Python & Automation', 'python-automation', 'Workflow automation and engineering productivity.');
    insertCat.run('cat_4', 'Engineering Education', 'engineering-education', 'Practical learning paths and software mentorship.');
  }

  const blogCount = (db.prepare('SELECT COUNT(*) as c FROM blog_posts').get() as { c: number }).c;
  if (blogCount === 0) {
    const insertPost = db.prepare(`
      INSERT INTO blog_posts (id, slug, title, excerpt, content, cover_image, category_slug, tags_json, author_name, status, reading_time, seo_title, seo_description, published_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Published', ?, ?, ?, ?)
    `);

    insertPost.run(
      'post_1',
      'designing-server-side-rbac-for-multi-role-platforms',
      'Designing Server-Side RBAC for Multi-Role Web Platforms',
      'Why hiding UI buttons is never authorization—and how to enforce clean resource-level permissions across admins, developers, and external stakeholders.',
      `## Beyond Frontend Route Guards\n\nOne of the most common architectural flaws in modern web applications is treating client-side navigation checks as security boundaries. Hiding an administrative tab in React improves user experience, but it does nothing to protect the underlying API.\n\n## Resource-Level Isolation\n\nAt CodaByte Technologies, every multi-role platform separates authentication (who you are) from authorization (which specific project records, milestones, or deliverables you are permitted to access).\n\n\`\`\`typescript\n// Always verify resource ownership on the server\nconst access = db.prepare(\n  'SELECT id, access_level FROM project_investor_access WHERE project_id = ? AND investor_user_id = ? AND status = ?'\n).get(projectId, user.id, 'active');\n\`\`\`\n\n## Key Takeaways\n\n- Enforce role and ownership verification inside every API handler.\n- Maintain immutable audit logs for permission grants and revocations.\n- Keep internal developer notes strictly isolated from external stakeholder views.`,
      '/src/assets/images/insight_security_1795685839322.jpg',
      'cybersecurity',
      JSON.stringify(['RBAC', 'Security', 'Architecture']),
      'CodaByte Engineering',
      '6 min read',
      'Designing Server-Side RBAC for Multi-Role Web Platforms | CodaByte',
      'Practical architectural guide to server-side role-based access control and resource isolation.',
      '2026-10-12'
    );

    insertPost.run(
      'post_2',
      'eliminating-manual-ops-with-deterministic-python-pipelines',
      'Eliminating Manual Operations with Deterministic Python Pipelines',
      'How structured Python scripts, schema validation, and idempotent retries replace fragile manual spreadsheet workflows.',
      `## The Hidden Cost of Manual Reconciliation\n\nGrowing businesses rarely fail from a lack of ideas; they slow down when operational teams spend hours copying records between disconnected platforms.\n\n## Idempotency and Schema Validation\n\nBefore automating any business workflow, define strict input contracts and make every task safe to retry. Using validation libraries and structured logging turns opaque background scripts into trustworthy infrastructure.\n\n- Validate every external payload before writing to persistent storage.\n- Log every state transition with clear timestamps.\n- Alert operators only on actionable exceptions.`,
      '/src/assets/images/project_automation_1795685839125.jpg',
      'python-automation',
      JSON.stringify(['Python', 'Automation', 'Data Pipelines']),
      'CodaByte Engineering',
      '5 min read',
      'Deterministic Python Pipelines for Business Automation | CodaByte',
      'How to build reliable Python automation workflows with validation and auditability.',
      '2026-11-02'
    );

    insertPost.run(
      'post_3',
      'bridging-the-gap-between-coding-tutorials-and-production-systems',
      'Bridging the Gap Between Coding Tutorials and Production Systems',
      'What practical software mentorship focuses on: data modeling, error handling, security basics, and shipping maintainable code.',
      `## Why Syntax Alone Is Not Engineering\n\nMany aspiring developers master loops and components quickly, yet feel unprepared when asked to architect a real multi-user application.\n\n## The CodaByte Mentorship Approach\n\nPractical technology education requires building complete systems end-to-end: designing schemas, handling edge cases, writing clear documentation, and reviewing code with experienced engineers.`,
      '/src/assets/images/about_engineering_1795685836444.jpg',
      'engineering-education',
      JSON.stringify(['Mentorship', 'Software Engineering', 'Career']),
      'CodaByte Engineering',
      '4 min read',
      'Bridging Tutorials and Production Engineering | CodaByte',
      'Practical software engineering mentorship principles at CodaByte Technologies.',
      '2026-11-18'
    );
  }

  const testCount = (db.prepare('SELECT COUNT(*) as c FROM testimonials').get() as { c: number }).c;
  if (testCount === 0) {
    const insertTest = db.prepare(`
      INSERT INTO testimonials (id, client_name, client_role, company, avatar_url, content, project_id, is_demo, status, is_featured, display_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, 1, 'approved', 1, ?)
    `);

    insertTest.run(
      'test_demo_1',
      'Sample Partner Name',
      'Operations Director (Sample Demonstration)',
      'Example Logistics Group',
      '/src/assets/images/team_portrait_1_1795685850490.jpg',
      'Demonstration placeholder: Replacing manual spreadsheet tracking with an automated Python reporting pipeline reduced weekly reconciliation overhead and gave leadership clear operational visibility.',
      'proj_demo_2',
      1
    );

    insertTest.run(
      'test_demo_2',
      'Sample Founder Name',
      'Product Lead (Sample Demonstration)',
      'Example FinTech Startup',
      '/src/assets/images/team_portrait_2_1795685850600.jpg',
      'Demonstration placeholder: CodaByte approached our web architecture with security-first discipline, delivering clear milestone updates and thoroughly documented APIs.',
      'proj_demo_1',
      2
    );
  }
}
