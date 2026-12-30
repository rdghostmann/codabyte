import { Router, Request, Response } from 'express';
import crypto from 'crypto';
import { db, uid, safeJsonParse } from './db.ts';
import {
  AuthedRequest,
  canAccessProjectAsDeveloper,
  canAccessProjectAsInvestor,
  clearSessionCookie,
  createNotification,
  hashPassword,
  logActivity,
  rateLimit,
  requireAuth,
  requireRole,
  setSessionCookie,
  signSessionToken,
  verifyPassword,
} from './auth.ts';
import {
  acceptInviteSchema,
  blogPostSchema,
  bootstrapAdminSchema,
  changePasswordSchema,
  deliverableSchema,
  developerPortfolioSchema,
  developerProfileSchema,
  discussionSchema,
  inquirySchema,
  loginSchema,
  milestoneSchema,
  projectSchema,
  projectUpdateSchema,
  registerSchema,
  serviceSchema,
  siteSettingsSchema,
  slugify,
  testimonialSchema,
} from './validation.ts';

export const apiRouter = Router();

function formatProject(row: any) {
  if (!row) return null;
  const milestones = db.prepare('SELECT * FROM project_milestones WHERE project_id = ? ORDER BY display_order ASC, created_at ASC').all(row.id) as any[];
  const approvedMilestones = milestones.filter((m) => m.approval_status === 'approved');
  const completedApproved = approvedMilestones.filter((m) => m.status === 'Completed').length;
  const verifiedProgress = approvedMilestones.length > 0 ? Math.round((completedApproved / approvedMilestones.length) * 100) : 0;

  return {
    ...row,
    technologies: safeJsonParse<string[]>(row.technologies_json, []),
    gallery: safeJsonParse<string[]>(row.gallery_json, []),
    is_featured: Boolean(row.is_featured),
    is_published: Boolean(row.is_published),
    is_demo: Boolean(row.is_demo),
    verified_progress: verifiedProgress,
    milestone_total: milestones.length,
    milestone_completed: milestones.filter((m) => m.status === 'Completed').length,
  };
}

function formatDeveloperProfile(row: any) {
  if (!row) return null;
  const fields = [
    row.full_name,
    row.title,
    row.short_bio,
    row.specialization,
    row.avatar_url,
    row.location,
  ];
  const skills = safeJsonParse<string[]>(row.skills_json, []);
  const langs = safeJsonParse<string[]>(row.languages_json, []);
  let filled = fields.filter((f) => f && String(f).trim().length > 0).length;
  if (skills.length > 0) filled += 1;
  if (langs.length > 0) filled += 1;
  const completionPct = Math.round((filled / 8) * 100);

  return {
    ...row,
    skills,
    languages: langs,
    frameworks: safeJsonParse<string[]>(row.frameworks_json, []),
    tools: safeJsonParse<string[]>(row.tools_json, []),
    interests: safeJsonParse<string[]>(row.interests_json, []),
    hobbies: safeJsonParse<string[]>(row.hobbies_json, []),
    experience: safeJsonParse<any[]>(row.experience_json, []),
    certifications: safeJsonParse<any[]>(row.certifications_json, []),
    education: safeJsonParse<any[]>(row.education_json, []),
    social_links: safeJsonParse<Record<string, string>>(row.social_links_json, {}),
    website_links: safeJsonParse<Record<string, string>>(row.website_links_json, {}),
    public_visible: Boolean(row.public_visible),
    featured: Boolean(row.featured),
    is_demo: Boolean(row.is_demo),
    completion_pct: completionPct,
  };
}

function formatPortfolio(row: any) {
  if (!row) return null;
  return {
    ...row,
    screenshots: safeJsonParse<string[]>(row.screenshots_json, []),
    tech_tags: safeJsonParse<string[]>(row.tech_tags_json, []),
    languages: safeJsonParse<string[]>(row.languages_json, []),
    frameworks: safeJsonParse<string[]>(row.frameworks_json, []),
    extra_links: safeJsonParse<any[]>(row.extra_links_json, []),
    is_featured: Boolean(row.is_featured),
  };
}

function formatService(row: any) {
  if (!row) return null;
  return {
    ...row,
    problems_solved: safeJsonParse<string[]>(row.problems_solved_json, []),
    capabilities: safeJsonParse<string[]>(row.capabilities_json, []),
    benefits: safeJsonParse<string[]>(row.benefits_json, []),
    process_steps: safeJsonParse<any[]>(row.process_steps_json, []),
    faqs: safeJsonParse<any[]>(row.faqs_json, []),
    is_published: Boolean(row.is_published),
  };
}

function formatBlogPost(row: any) {
  if (!row) return null;
  return {
    ...row,
    tags: safeJsonParse<string[]>(row.tags_json, []),
  };
}

function sanitizeUrl(url: string | undefined): string {
  if (!url) return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return trimmed;
    }
    return '';
  } catch {
    return '';
  }
}

// ==========================================
// PUBLIC ROUTES
// ==========================================

apiRouter.get('/public/bootstrap', (_req: Request, res: Response) => {
  const settingsRow = db.prepare('SELECT * FROM site_settings WHERE id = 1').get() as any;
  const settings = settingsRow
    ? { ...settingsRow, social_links: safeJsonParse<Record<string, string>>(settingsRow.social_links_json, {}) }
    : null;

  const services = (db.prepare('SELECT * FROM services WHERE is_published = 1 ORDER BY display_order ASC').all() as any[]).map(formatService);
  const projects = (db.prepare('SELECT * FROM projects WHERE is_published = 1 ORDER BY is_featured DESC, display_order ASC, created_at DESC').all() as any[]).map(formatProject);
  const team = (db.prepare('SELECT * FROM developer_profiles WHERE public_visible = 1 ORDER BY featured DESC, display_order ASC').all() as any[]).map(formatDeveloperProfile);
  const testimonials = (db.prepare("SELECT * FROM testimonials WHERE status = 'approved' ORDER BY is_featured DESC, display_order ASC").all() as any[]).map((t) => ({
    ...t,
    is_demo: Boolean(t.is_demo),
    is_featured: Boolean(t.is_featured),
  }));
  const categories = db.prepare('SELECT * FROM blog_categories ORDER BY name ASC').all();
  const posts = (db.prepare("SELECT * FROM blog_posts WHERE status = 'Published' ORDER BY published_at DESC").all() as any[]).map(formatBlogPost);

  res.json({ settings, services, projects, team, testimonials, categories, posts });
});

apiRouter.get('/public/services/:slug', (req: Request, res: Response) => {
  const row = db.prepare('SELECT * FROM services WHERE slug = ? AND is_published = 1').get(req.params.slug) as any;
  if (!row) {
    res.status(404).json({ error: 'Service not found' });
    return;
  }
  res.json({ service: formatService(row) });
});

apiRouter.get('/public/projects/:slug', (req: Request, res: Response) => {
  const row = db.prepare('SELECT * FROM projects WHERE slug = ? AND is_published = 1').get(req.params.slug) as any;
  if (!row) {
    res.status(404).json({ error: 'Project not found' });
    return;
  }
  const project = formatProject(row);
  const milestones = db.prepare(
    "SELECT id, title, description, target_date, actual_date, status FROM project_milestones WHERE project_id = ? AND approval_status = 'approved' ORDER BY display_order ASC"
  ).all(row.id);

  const contributors = (db.prepare(`
    SELECT dp.username, dp.full_name, dp.title, dp.avatar_url, pa.contribution_role
    FROM project_assignments pa
    JOIN developer_profiles dp ON dp.user_id = pa.developer_user_id
    WHERE pa.project_id = ? AND pa.status != 'removed' AND dp.public_visible = 1
  `).all(row.id) as any[]);

  const related = (db.prepare(
    'SELECT * FROM projects WHERE is_published = 1 AND id != ? ORDER BY is_featured DESC LIMIT 2'
  ).all(row.id) as any[]).map(formatProject);

  res.json({ project, milestones, contributors, related });
});

apiRouter.get('/public/blogs', (req: Request, res: Response) => {
  const category = String(req.query.category || '').trim();
  const q = String(req.query.q || '').trim().toLowerCase();
  const categories = db.prepare('SELECT * FROM blog_categories ORDER BY name ASC').all();

  let posts = (db.prepare("SELECT * FROM blog_posts WHERE status = 'Published' ORDER BY published_at DESC").all() as any[]).map(formatBlogPost);
  if (category && category !== 'all') {
    posts = posts.filter((p) => p.category_slug === category);
  }
  if (q) {
    posts = posts.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.excerpt.toLowerCase().includes(q) ||
        p.tags.some((t: string) => t.toLowerCase().includes(q))
    );
  }
  res.json({ posts, categories });
});

apiRouter.get('/public/blogs/:slug', (req: Request, res: Response) => {
  const row = db.prepare("SELECT * FROM blog_posts WHERE slug = ? AND status = 'Published'").get(req.params.slug) as any;
  if (!row) {
    res.status(404).json({ error: 'Article not found' });
    return;
  }
  const post = formatBlogPost(row);
  const related = (db.prepare(
    "SELECT * FROM blog_posts WHERE status = 'Published' AND id != ? ORDER BY published_at DESC LIMIT 3"
  ).all(row.id) as any[]).map(formatBlogPost);

  res.json({ post, related });
});

apiRouter.get('/public/developers/:username', (req: Request, res: Response) => {
  const row = db.prepare('SELECT * FROM developer_profiles WHERE username = ? AND public_visible = 1').get(req.params.username) as any;
  if (!row) {
    res.status(404).json({ error: 'Developer profile not found' });
    return;
  }
  const profile = formatDeveloperProfile(row);
  const portfolios = (db.prepare(
    "SELECT * FROM developer_portfolios WHERE developer_profile_id = ? AND visibility = 'public' ORDER BY is_featured DESC, created_at DESC"
  ).all(row.id) as any[]).map(formatPortfolio);

  let officialProjects: any[] = [];
  if (row.user_id) {
    officialProjects = (db.prepare(`
      SELECT p.*, pa.contribution_role
      FROM project_assignments pa
      JOIN projects p ON p.id = pa.project_id
      WHERE pa.developer_user_id = ? AND pa.status != 'removed' AND p.is_published = 1
    `).all(row.user_id) as any[]).map((p) => ({
      ...formatProject(p),
      contribution_role: p.contribution_role,
    }));
  }

  res.json({ profile, portfolios, officialProjects });
});

apiRouter.post('/public/inquiries', rateLimit(10, 60_000), (req: Request, res: Response) => {
  const parsed = inquirySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid inquiry submission' });
    return;
  }
  const data = parsed.data;
  if (data.website && data.website.trim().length > 0) {
    // Honeypot triggered — pretend success silently
    res.status(201).json({ message: 'Thank you. Your inquiry has been received.' });
    return;
  }

  const id = uid('inq');
  db.prepare(`
    INSERT INTO inquiries (id, full_name, email, phone, service_interest, budget, message)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(id, data.fullName, data.email, data.phone, data.serviceInterest, data.budget, data.message);

  const admins = db.prepare("SELECT id FROM users WHERE role IN ('super_admin', 'admin') AND status = 'active'").all() as { id: string }[];
  for (const admin of admins) {
    createNotification({
      userId: admin.id,
      title: 'New Project Inquiry',
      message: `${data.fullName} submitted an inquiry regarding ${data.serviceInterest}.`,
      type: 'inquiry',
      link: '/dashboard/inquiries',
    });
  }

  logActivity({
    actorName: data.fullName,
    action: 'INQUIRY_SUBMITTED',
    resourceType: 'inquiry',
    resourceId: id,
    details: `Service: ${data.serviceInterest}`,
    ipAddress: req.ip,
  });

  res.status(201).json({ id, message: 'Thank you. Our engineering team will review your inquiry shortly.' });
});

// ==========================================
// AUTHENTICATION ROUTES
// ==========================================

apiRouter.get('/auth/bootstrap-status', (_req: Request, res: Response) => {
  const admin = db.prepare("SELECT id FROM users WHERE role = 'super_admin'").get();
  res.json({
    needsBootstrap: !admin,
    requiresSecret: Boolean(process.env.ADMIN_BOOTSTRAP_SECRET && process.env.ADMIN_BOOTSTRAP_SECRET.trim().length > 0),
  });
});

apiRouter.post('/auth/bootstrap', rateLimit(10, 60_000), (req: Request, res: Response) => {
  const existingAdmin = db.prepare("SELECT id FROM users WHERE role = 'super_admin'").get();
  if (existingAdmin) {
    res.status(409).json({ error: 'Super Admin account has already been initialized.' });
    return;
  }

  const parsed = bootstrapAdminSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid setup fields' });
    return;
  }

  const configuredSecret = process.env.ADMIN_BOOTSTRAP_SECRET?.trim();
  if (configuredSecret && parsed.data.bootstrapSecret !== configuredSecret) {
    res.status(403).json({ error: 'Invalid bootstrap secret.' });
    return;
  }

  const { fullName, email, password } = parsed.data;
  const emailLower = email.toLowerCase();
  const duplicate = db.prepare('SELECT id FROM users WHERE email = ?').get(emailLower);
  if (duplicate) {
    res.status(409).json({ error: 'Email is already registered.' });
    return;
  }

  const userId = uid('usr');
  const passwordHash = hashPassword(password);

  db.prepare(`
    INSERT INTO users (id, email, password_hash, full_name, role, status)
    VALUES (?, ?, ?, ?, 'super_admin', 'active')
  `).run(userId, emailLower, passwordHash, fullName);

  // Create associated developer profile so admin can also manage public bio if desired
  const username = `${slugify(fullName)}-${userId.slice(-4)}`;
  db.prepare(`
    INSERT INTO developer_profiles (id, user_id, username, full_name, title, email, public_visible, is_demo)
    VALUES (?, ?, ?, ?, 'Principal Administrator & Architect', ?, 0, 0)
  `).run(uid('dev'), userId, username, fullName, emailLower);

  const user = db.prepare('SELECT id, email, full_name, role, status, avatar_url FROM users WHERE id = ?').get(userId) as any;
  const token = signSessionToken(user);
  setSessionCookie(res, token);

  logActivity({
    actorUserId: user.id,
    actorName: user.full_name,
    action: 'SUPER_ADMIN_INITIALIZED',
    resourceType: 'user',
    resourceId: user.id,
    ipAddress: req.ip,
  });

  res.status(201).json({ user, token });
});

apiRouter.post('/auth/login', rateLimit(15, 60_000), (req: Request, res: Response) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Valid email and password are required.' });
    return;
  }

  const emailLower = parsed.data.email.toLowerCase();
  const row = db.prepare('SELECT * FROM users WHERE email = ?').get(emailLower) as any;
  if (!row || !verifyPassword(parsed.data.password, row.password_hash)) {
    res.status(401).json({ error: 'Invalid email or password.' });
    return;
  }

  if (row.status === 'pending') {
    res.status(403).json({ error: 'Your account is awaiting administrator approval.' });
    return;
  }
  if (row.status !== 'active') {
    res.status(403).json({ error: `Your account is currently ${row.status}. Contact an administrator.` });
    return;
  }

  const user = {
    id: row.id,
    email: row.email,
    full_name: row.full_name,
    role: row.role,
    status: row.status,
    avatar_url: row.avatar_url || '',
  };

  const token = signSessionToken(user);
  setSessionCookie(res, token);

  logActivity({
    actorUserId: user.id,
    actorName: user.full_name,
    action: 'USER_LOGIN',
    resourceType: 'session',
    resourceId: user.id,
    ipAddress: req.ip,
  });

  res.json({ user, token });
});

apiRouter.post('/auth/register', rateLimit(10, 60_000), (req: Request, res: Response) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid registration data' });
    return;
  }

  const { fullName, email, password, role, organization, title } = parsed.data;
  const emailLower = email.toLowerCase();
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(emailLower);
  if (existing) {
    res.status(409).json({ error: 'An account with this email already exists.' });
    return;
  }

  const userId = uid('usr');
  db.prepare(`
    INSERT INTO users (id, email, password_hash, full_name, role, status)
    VALUES (?, ?, ?, ?, ?, 'pending')
  `).run(userId, emailLower, hashPassword(password), fullName, role);

  if (role === 'investor') {
    db.prepare(`
      INSERT INTO investor_profiles (id, user_id, organization, verification_status)
      VALUES (?, ?, ?, 'pending')
    `).run(uid('inv'), userId, organization || 'Independent Partner');
  } else {
    const username = `${slugify(fullName)}-${userId.slice(-4)}`;
    db.prepare(`
      INSERT INTO developer_profiles (id, user_id, username, full_name, title, email, public_visible, is_demo)
      VALUES (?, ?, ?, ?, ?, ?, 0, 0)
    `).run(uid('dev'), userId, username, fullName, title || 'Software Engineer', emailLower);
  }

  const admins = db.prepare("SELECT id FROM users WHERE role IN ('super_admin', 'admin') AND status = 'active'").all() as { id: string }[];
  for (const admin of admins) {
    createNotification({
      userId: admin.id,
      title: 'New Portal Application',
      message: `${fullName} applied for a ${role} account (${emailLower}).`,
      type: 'registration',
      link: '/dashboard/users',
    });
  }

  logActivity({
    actorUserId: userId,
    actorName: fullName,
    action: 'ACCOUNT_REGISTERED_PENDING',
    resourceType: 'user',
    resourceId: userId,
    details: `Role requested: ${role}`,
    ipAddress: req.ip,
  });

  res.status(201).json({
    message: 'Application submitted. An administrator will review and activate your account.',
  });
});

apiRouter.get('/auth/invite-info', (req: Request, res: Response) => {
  const token = String(req.query.token || '').trim();
  if (!token) {
    res.status(400).json({ error: 'Invitation token is required' });
    return;
  }
  const invite = db.prepare('SELECT id, email, role, organization, expires_at, accepted_at FROM invitations WHERE token = ?').get(token) as any;
  if (!invite) {
    res.status(404).json({ error: 'Invitation not found' });
    return;
  }
  if (invite.accepted_at) {
    res.status(410).json({ error: 'This invitation has already been accepted' });
    return;
  }
  if (new Date(invite.expires_at).getTime() < Date.now()) {
    res.status(410).json({ error: 'This invitation link has expired' });
    return;
  }
  res.json({ invite });
});

apiRouter.post('/auth/accept-invite', rateLimit(10, 60_000), (req: Request, res: Response) => {
  const parsed = acceptInviteSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid invitation fields' });
    return;
  }

  const { token, fullName, password } = parsed.data;
  const invite = db.prepare('SELECT * FROM invitations WHERE token = ?').get(token) as any;
  if (!invite || invite.accepted_at || new Date(invite.expires_at).getTime() < Date.now()) {
    res.status(400).json({ error: 'Invitation is invalid or expired' });
    return;
  }

  const emailLower = invite.email.toLowerCase();
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(emailLower);
  if (existing) {
    res.status(409).json({ error: 'An account with this email already exists' });
    return;
  }

  const userId = uid('usr');
  db.prepare(`
    INSERT INTO users (id, email, password_hash, full_name, role, status)
    VALUES (?, ?, ?, ?, ?, 'active')
  `).run(userId, emailLower, hashPassword(password), fullName, invite.role);

  if (invite.role === 'investor') {
    db.prepare(`
      INSERT INTO investor_profiles (id, user_id, organization, verification_status)
      VALUES (?, ?, ?, 'verified')
    `).run(uid('inv'), userId, invite.organization || 'Strategic Partner');
  } else {
    const username = `${slugify(fullName)}-${userId.slice(-4)}`;
    db.prepare(`
      INSERT INTO developer_profiles (id, user_id, username, full_name, title, email, public_visible, is_demo)
      VALUES (?, ?, ?, ?, ?, ?, 1, 0)
    `).run(uid('dev'), userId, username, fullName, invite.role === 'admin' ? 'Platform Administrator' : 'Software Engineer', emailLower);
  }

  db.prepare("UPDATE invitations SET accepted_at = datetime('now') WHERE id = ?").run(invite.id);

  const user = db.prepare('SELECT id, email, full_name, role, status, avatar_url FROM users WHERE id = ?').get(userId) as any;
  const jwtToken = signSessionToken(user);
  setSessionCookie(res, jwtToken);

  logActivity({
    actorUserId: user.id,
    actorName: user.full_name,
    action: 'INVITATION_ACCEPTED',
    resourceType: 'user',
    resourceId: user.id,
    details: `Role: ${invite.role}`,
    ipAddress: req.ip,
  });

  res.status(201).json({ user, token: jwtToken });
});

apiRouter.post('/auth/logout', (req: Request, res: Response) => {
  clearSessionCookie(res);
  res.json({ ok: true });
});

apiRouter.get('/auth/me', requireAuth, (req: AuthedRequest, res: Response) => {
  const user = req.user!;
  const unreadNotifications = (db.prepare('SELECT COUNT(*) as c FROM notifications WHERE user_id = ? AND is_read = 0').get(user.id) as { c: number }).c;
  res.json({ user, unreadNotifications });
});

apiRouter.post('/auth/change-password', requireAuth, (req: AuthedRequest, res: Response) => {
  const parsed = changePasswordSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid password format' });
    return;
  }

  const row = db.prepare('SELECT password_hash FROM users WHERE id = ?').get(req.user!.id) as { password_hash: string };
  if (!verifyPassword(parsed.data.currentPassword, row.password_hash)) {
    res.status(400).json({ error: 'Current password is incorrect' });
    return;
  }

  db.prepare("UPDATE users SET password_hash = ?, updated_at = datetime('now') WHERE id = ?").run(
    hashPassword(parsed.data.newPassword),
    req.user!.id
  );

  logActivity({
    actorUserId: req.user!.id,
    actorName: req.user!.full_name,
    action: 'PASSWORD_UPDATED',
    resourceType: 'security',
    resourceId: req.user!.id,
    ipAddress: req.ip,
  });

  res.json({ message: 'Password updated successfully.' });
});

// ==========================================
// NOTIFICATIONS
// ==========================================

apiRouter.get('/notifications', requireAuth, (req: AuthedRequest, res: Response) => {
  const notifications = db.prepare(
    'SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 40'
  ).all(req.user!.id);
  res.json({ notifications });
});

apiRouter.patch('/notifications/:id/read', requireAuth, (req: AuthedRequest, res: Response) => {
  db.prepare('UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?').run(req.params.id, req.user!.id);
  res.json({ ok: true });
});

apiRouter.post('/notifications/read-all', requireAuth, (req: AuthedRequest, res: Response) => {
  db.prepare('UPDATE notifications SET is_read = 1 WHERE user_id = ?').run(req.user!.id);
  res.json({ ok: true });
});

// ==========================================
// ADMIN ROUTES
// ==========================================

const adminGuard = [requireAuth, requireRole('super_admin', 'admin')];

apiRouter.get('/admin/overview', ...adminGuard, (_req: AuthedRequest, res: Response) => {
  const totalProjects = (db.prepare('SELECT COUNT(*) as c FROM projects').get() as { c: number }).c;
  const featuredProjects = (db.prepare('SELECT COUNT(*) as c FROM projects WHERE is_featured = 1').get() as { c: number }).c;
  const publishedPosts = (db.prepare("SELECT COUNT(*) as c FROM blog_posts WHERE status = 'Published'").get() as { c: number }).c;
  const draftPosts = (db.prepare("SELECT COUNT(*) as c FROM blog_posts WHERE status != 'Published'").get() as { c: number }).c;
  const teamMembers = (db.prepare('SELECT COUNT(*) as c FROM developer_profiles').get() as { c: number }).c;
  const testimonials = (db.prepare('SELECT COUNT(*) as c FROM testimonials').get() as { c: number }).c;
  const newInquiries = (db.prepare("SELECT COUNT(*) as c FROM inquiries WHERE status = 'New'").get() as { c: number }).c;
  const pendingUsers = (db.prepare("SELECT COUNT(*) as c FROM users WHERE status = 'pending'").get() as { c: number }).c;
  const pendingPortfolios = (db.prepare("SELECT COUNT(*) as c FROM developer_portfolios WHERE visibility = 'pending_review'").get() as { c: number }).c;

  const projectsByStatus = db.prepare('SELECT status, COUNT(*) as count FROM projects GROUP BY status').all();
  const milestonesByStatus = db.prepare('SELECT status, COUNT(*) as count FROM project_milestones GROUP BY status').all();
  const recentActivity = db.prepare('SELECT * FROM activity_logs ORDER BY created_at DESC LIMIT 15').all();

  res.json({
    metrics: {
      totalProjects,
      featuredProjects,
      publishedPosts,
      draftPosts,
      teamMembers,
      testimonials,
      newInquiries,
      pendingUsers,
      pendingPortfolios,
    },
    projectsByStatus,
    milestonesByStatus,
    recentActivity,
  });
});

// Users & Invitations
apiRouter.get('/admin/users', ...adminGuard, (_req: AuthedRequest, res: Response) => {
  const users = db.prepare(`
    SELECT u.id, u.email, u.full_name, u.role, u.status, u.avatar_url, u.created_at,
           ip.organization as investor_org, ip.verification_status as investor_verification,
           dp.username as dev_username, dp.title as dev_title
    FROM users u
    LEFT JOIN investor_profiles ip ON ip.user_id = u.id
    LEFT JOIN developer_profiles dp ON dp.user_id = u.id
    ORDER BY u.created_at DESC
  `).all();
  const invitations = db.prepare('SELECT * FROM invitations ORDER BY created_at DESC LIMIT 30').all();
  res.json({ users, invitations });
});

apiRouter.post('/admin/invitations', ...adminGuard, (req: AuthedRequest, res: Response) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const role = String(req.body.role || '').trim();
  const organization = String(req.body.organization || '').trim();

  if (!email || !['admin', 'investor', 'developer', 'team_member'].includes(role)) {
    res.status(400).json({ error: 'Valid email and role are required' });
    return;
  }

  const token = crypto.randomBytes(18).toString('hex');
  const id = uid('invt');
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

  db.prepare(`
    INSERT INTO invitations (id, token, email, role, organization, invited_by, expires_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(id, token, email, role, organization, req.user!.id, expiresAt);

  logActivity({
    actorUserId: req.user!.id,
    actorName: req.user!.full_name,
    action: 'INVITATION_CREATED',
    resourceType: 'invitation',
    resourceId: id,
    details: `${email} (${role})`,
    ipAddress: req.ip,
  });

  res.status(201).json({
    invitation: { id, token, email, role, organization, expires_at: expiresAt },
  });
});

apiRouter.post('/admin/users', ...adminGuard, (req: AuthedRequest, res: Response) => {
  const fullName = String(req.body.fullName || '').trim();
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  const role = String(req.body.role || 'developer');
  const organization = String(req.body.organization || '').trim();

  if (fullName.length < 2 || !email.includes('@') || password.length < 8) {
    res.status(400).json({ error: 'Name, valid email, and password (8+ chars) are required' });
    return;
  }
  if (!['admin', 'investor', 'developer', 'team_member'].includes(role)) {
    res.status(400).json({ error: 'Invalid role' });
    return;
  }
  if (db.prepare('SELECT id FROM users WHERE email = ?').get(email)) {
    res.status(409).json({ error: 'Email already exists' });
    return;
  }

  const userId = uid('usr');
  db.prepare(`
    INSERT INTO users (id, email, password_hash, full_name, role, status)
    VALUES (?, ?, ?, ?, ?, 'active')
  `).run(userId, email, hashPassword(password), fullName, role);

  if (role === 'investor') {
    db.prepare(`
      INSERT INTO investor_profiles (id, user_id, organization, verification_status)
      VALUES (?, ?, ?, 'verified')
    `).run(uid('inv'), userId, organization || 'Partner Organization');
  } else {
    const username = `${slugify(fullName)}-${userId.slice(-4)}`;
    db.prepare(`
      INSERT INTO developer_profiles (id, user_id, username, full_name, title, email, public_visible, is_demo)
      VALUES (?, ?, ?, ?, ?, ?, 1, 0)
    `).run(uid('dev'), userId, username, fullName, role === 'admin' ? 'Administrator' : 'Software Engineer', email);
  }

  logActivity({
    actorUserId: req.user!.id,
    actorName: req.user!.full_name,
    action: 'USER_CREATED_BY_ADMIN',
    resourceType: 'user',
    resourceId: userId,
    details: `${email} (${role})`,
    ipAddress: req.ip,
  });

  res.status(201).json({ id: userId });
});

apiRouter.patch('/admin/users/:id', ...adminGuard, (req: AuthedRequest, res: Response) => {
  const target = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id) as any;
  if (!target) {
    res.status(404).json({ error: 'User not found' });
    return;
  }
  if (target.role === 'super_admin' && req.user!.role !== 'super_admin') {
    res.status(403).json({ error: 'Only Super Admin can modify a Super Admin account' });
    return;
  }

  const status = req.body.status && ['active', 'pending', 'suspended', 'deactivated'].includes(req.body.status) ? req.body.status : target.status;
  const role = req.body.role && ['admin', 'investor', 'developer', 'team_member'].includes(req.body.role) && target.role !== 'super_admin' ? req.body.role : target.role;

  db.prepare("UPDATE users SET status = ?, role = ?, updated_at = datetime('now') WHERE id = ?").run(status, role, target.id);
  if (role === 'investor' && status === 'active') {
    db.prepare("UPDATE investor_profiles SET verification_status = 'verified' WHERE user_id = ?").run(target.id);
  }

  createNotification({
    userId: target.id,
    title: 'Account Status Updated',
    message: `Your account status is now "${status}" with role "${role}".`,
    type: 'account',
  });

  logActivity({
    actorUserId: req.user!.id,
    actorName: req.user!.full_name,
    action: 'USER_UPDATED',
    resourceType: 'user',
    resourceId: target.id,
    details: `status=${status}, role=${role}`,
    ipAddress: req.ip,
  });

  res.json({ ok: true });
});

// Projects & Central Project Engine
apiRouter.get('/admin/projects', ...adminGuard, (_req: AuthedRequest, res: Response) => {
  const projects = (db.prepare('SELECT * FROM projects ORDER BY display_order ASC, created_at DESC').all() as any[]).map(formatProject);
  res.json({ projects });
});

apiRouter.post('/admin/projects', ...adminGuard, (req: AuthedRequest, res: Response) => {
  const parsed = projectSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid project data' });
    return;
  }
  const d = parsed.data;
  const id = uid('proj');
  let slug = d.slug ? slugify(d.slug) : slugify(d.title);
  if (db.prepare('SELECT id FROM projects WHERE slug = ?').get(slug)) {
    slug = `${slug}-${id.slice(-4)}`;
  }

  db.prepare(`
    INSERT INTO projects (
      id, slug, title, short_description, overview, vision_objectives, problem_statement,
      proposed_solution, implementation_details, results_outcomes, category, status, stage,
      technologies_json, cover_image, gallery_json, live_url, repo_url, is_featured,
      is_published, is_demo, display_order, start_date, target_end_date, actual_end_date,
      seo_title, seo_description, created_by
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id, slug, d.title, d.short_description, d.overview, d.vision_objectives, d.problem_statement,
    d.proposed_solution, d.implementation_details, d.results_outcomes, d.category, d.status, d.stage,
    JSON.stringify(d.technologies), sanitizeUrl(d.cover_image), JSON.stringify(d.gallery.map(sanitizeUrl).filter(Boolean)),
    sanitizeUrl(d.live_url), sanitizeUrl(d.repo_url), d.is_featured ? 1 : 0, d.is_published ? 1 : 0,
    d.is_demo ? 1 : 0, d.display_order, d.start_date, d.target_end_date, d.actual_end_date,
    d.seo_title, d.seo_description, req.user!.id
  );

  logActivity({
    actorUserId: req.user!.id,
    actorName: req.user!.full_name,
    action: 'PROJECT_CREATED',
    resourceType: 'project',
    resourceId: id,
    details: d.title,
    ipAddress: req.ip,
  });

  res.status(201).json({ project: formatProject(db.prepare('SELECT * FROM projects WHERE id = ?').get(id)) });
});

apiRouter.put('/admin/projects/:id', ...adminGuard, (req: AuthedRequest, res: Response) => {
  const existing = db.prepare('SELECT * FROM projects WHERE id = ?').get(req.params.id) as any;
  if (!existing) {
    res.status(404).json({ error: 'Project not found' });
    return;
  }
  const parsed = projectSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid project fields' });
    return;
  }
  const d = parsed.data;
  db.prepare(`
    UPDATE projects SET
      title = ?, short_description = ?, overview = ?, vision_objectives = ?, problem_statement = ?,
      proposed_solution = ?, implementation_details = ?, results_outcomes = ?, category = ?,
      status = ?, stage = ?, technologies_json = ?, cover_image = ?, gallery_json = ?,
      live_url = ?, repo_url = ?, is_featured = ?, is_published = ?, is_demo = ?,
      display_order = ?, start_date = ?, target_end_date = ?, actual_end_date = ?,
      seo_title = ?, seo_description = ?, updated_at = datetime('now')
    WHERE id = ?
  `).run(
    d.title, d.short_description, d.overview, d.vision_objectives, d.problem_statement,
    d.proposed_solution, d.implementation_details, d.results_outcomes, d.category,
    d.status, d.stage, JSON.stringify(d.technologies), sanitizeUrl(d.cover_image),
    JSON.stringify(d.gallery.map(sanitizeUrl).filter(Boolean)), sanitizeUrl(d.live_url), sanitizeUrl(d.repo_url),
    d.is_featured ? 1 : 0, d.is_published ? 1 : 0, d.is_demo ? 1 : 0, d.display_order,
    d.start_date, d.target_end_date, d.actual_end_date, d.seo_title, d.seo_description, existing.id
  );

  logActivity({
    actorUserId: req.user!.id,
    actorName: req.user!.full_name,
    action: 'PROJECT_UPDATED',
    resourceType: 'project',
    resourceId: existing.id,
    details: `${d.title} (${d.status})`,
    ipAddress: req.ip,
  });

  res.json({ project: formatProject(db.prepare('SELECT * FROM projects WHERE id = ?').get(existing.id)) });
});

apiRouter.delete('/admin/projects/:id', ...adminGuard, (req: AuthedRequest, res: Response) => {
  db.prepare('DELETE FROM projects WHERE id = ?').run(req.params.id);
  logActivity({
    actorUserId: req.user!.id,
    actorName: req.user!.full_name,
    action: 'PROJECT_DELETED',
    resourceType: 'project',
    resourceId: req.params.id,
    ipAddress: req.ip,
  });
  res.json({ ok: true });
});

apiRouter.get('/admin/projects/:id', ...adminGuard, (req: AuthedRequest, res: Response) => {
  const row = db.prepare('SELECT * FROM projects WHERE id = ?').get(req.params.id) as any;
  if (!row) {
    res.status(404).json({ error: 'Project not found' });
    return;
  }
  const project = formatProject(row);
  const assignments = db.prepare(`
    SELECT pa.*, u.full_name, u.email, dp.username, dp.title as dev_title
    FROM project_assignments pa
    JOIN users u ON u.id = pa.developer_user_id
    LEFT JOIN developer_profiles dp ON dp.user_id = u.id
    WHERE pa.project_id = ?
  `).all(row.id);

  const investorAccess = db.prepare(`
    SELECT pia.*, u.full_name, u.email, ip.organization
    FROM project_investor_access pia
    JOIN users u ON u.id = pia.investor_user_id
    LEFT JOIN investor_profiles ip ON ip.user_id = u.id
    WHERE pia.project_id = ?
  `).all(row.id);

  const milestones = db.prepare('SELECT * FROM project_milestones WHERE project_id = ? ORDER BY display_order ASC, created_at ASC').all(row.id);
  const updates = (db.prepare('SELECT * FROM project_updates WHERE project_id = ? ORDER BY created_at DESC').all(row.id) as any[]).map((u) => ({
    ...u,
    screenshots: safeJsonParse<string[]>(u.screenshots_json, []),
    investor_visible: Boolean(u.investor_visible),
  }));
  const deliverables = db.prepare('SELECT * FROM project_deliverables WHERE project_id = ? ORDER BY created_at DESC').all(row.id);
  const discussions = db.prepare('SELECT * FROM project_discussions WHERE project_id = ? ORDER BY created_at ASC').all(row.id);

  res.json({ project, assignments, investorAccess, milestones, updates, deliverables, discussions });
});

apiRouter.post('/admin/projects/:id/assignments', ...adminGuard, (req: AuthedRequest, res: Response) => {
  const projectId = req.params.id;
  const developerUserId = String(req.body.developer_user_id || '');
  const contributionRole = String(req.body.contribution_role || 'Software Engineer');
  const accessLevel = ['lead', 'contributor', 'viewer'].includes(req.body.access_level) ? req.body.access_level : 'contributor';

  const devUser = db.prepare('SELECT id, full_name FROM users WHERE id = ?').get(developerUserId) as any;
  const project = db.prepare('SELECT id, title FROM projects WHERE id = ?').get(projectId) as any;
  if (!devUser || !project) {
    res.status(404).json({ error: 'Project or developer not found' });
    return;
  }

  db.prepare(`
    INSERT INTO project_assignments (id, project_id, developer_user_id, contribution_role, access_level, status, assigned_by)
    VALUES (?, ?, ?, ?, ?, 'active', ?)
    ON CONFLICT(project_id, developer_user_id) DO UPDATE SET
      contribution_role = excluded.contribution_role,
      access_level = excluded.access_level,
      status = 'active'
  `).run(uid('asg'), projectId, developerUserId, contributionRole, accessLevel, req.user!.id);

  createNotification({
    userId: developerUserId,
    title: 'Project Assignment',
    message: `You were assigned to "${project.title}" as ${contributionRole}.`,
    type: 'project',
    link: `/developer/projects/${projectId}`,
  });

  logActivity({
    actorUserId: req.user!.id,
    actorName: req.user!.full_name,
    action: 'DEVELOPER_ASSIGNED',
    resourceType: 'project',
    resourceId: projectId,
    details: `${devUser.full_name} (${contributionRole})`,
    ipAddress: req.ip,
  });

  res.status(201).json({ ok: true });
});

apiRouter.delete('/admin/projects/:id/assignments/:assignmentId', ...adminGuard, (req: AuthedRequest, res: Response) => {
  db.prepare('DELETE FROM project_assignments WHERE id = ? AND project_id = ?').run(req.params.assignmentId, req.params.id);
  res.json({ ok: true });
});

apiRouter.post('/admin/projects/:id/investor-access', ...adminGuard, (req: AuthedRequest, res: Response) => {
  const projectId = req.params.id;
  const investorUserId = String(req.body.investor_user_id || '');
  const accessLevel = req.body.access_level === 'download' ? 'download' : 'read_only';
  const expiresAt = String(req.body.expires_at || '');
  const notes = String(req.body.notes || '');

  const investor = db.prepare("SELECT id, full_name FROM users WHERE id = ? AND role = 'investor'").get(investorUserId) as any;
  const project = db.prepare('SELECT id, title FROM projects WHERE id = ?').get(projectId) as any;
  if (!investor || !project) {
    res.status(404).json({ error: 'Project or investor not found' });
    return;
  }

  db.prepare(`
    INSERT INTO project_investor_access (id, project_id, investor_user_id, access_level, status, expires_at, approved_by, notes)
    VALUES (?, ?, ?, ?, 'active', ?, ?, ?)
    ON CONFLICT(project_id, investor_user_id) DO UPDATE SET
      access_level = excluded.access_level,
      status = 'active',
      expires_at = excluded.expires_at,
      notes = excluded.notes
  `).run(uid('pia'), projectId, investorUserId, accessLevel, expiresAt, req.user!.id, notes);

  createNotification({
    userId: investorUserId,
    title: 'Project Visibility Granted',
    message: `You now have ${accessLevel === 'download' ? 'download & viewing' : 'read-only'} access to "${project.title}".`,
    type: 'access',
    link: `/investor/projects/${projectId}`,
  });

  logActivity({
    actorUserId: req.user!.id,
    actorName: req.user!.full_name,
    action: 'INVESTOR_ACCESS_GRANTED',
    resourceType: 'project',
    resourceId: projectId,
    details: `${investor.full_name} (${accessLevel})`,
    ipAddress: req.ip,
  });

  res.status(201).json({ ok: true });
});

apiRouter.delete('/admin/projects/:id/investor-access/:accessId', ...adminGuard, (req: AuthedRequest, res: Response) => {
  db.prepare("UPDATE project_investor_access SET status = 'revoked' WHERE id = ? AND project_id = ?").run(req.params.accessId, req.params.id);
  logActivity({
    actorUserId: req.user!.id,
    actorName: req.user!.full_name,
    action: 'INVESTOR_ACCESS_REVOKED',
    resourceType: 'project',
    resourceId: req.params.id,
    details: req.params.accessId,
    ipAddress: req.ip,
  });
  res.json({ ok: true });
});

apiRouter.post('/admin/projects/:id/milestones', ...adminGuard, (req: AuthedRequest, res: Response) => {
  const parsed = milestoneSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid milestone fields' });
    return;
  }
  const d = parsed.data;
  const id = uid('ms');
  db.prepare(`
    INSERT INTO project_milestones (id, project_id, title, description, target_date, actual_date, status, completion_notes, approval_status, approved_by, display_order)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id, req.params.id, d.title, d.description, d.target_date, d.actual_date, d.status,
    d.completion_notes, d.approval_status, d.approval_status === 'approved' ? req.user!.full_name : '', d.display_order
  );

  logActivity({
    actorUserId: req.user!.id,
    actorName: req.user!.full_name,
    action: 'MILESTONE_CREATED',
    resourceType: 'milestone',
    resourceId: id,
    details: d.title,
    ipAddress: req.ip,
  });

  res.status(201).json({ id });
});

apiRouter.put('/admin/projects/:id/milestones/:milestoneId', ...adminGuard, (req: AuthedRequest, res: Response) => {
  const parsed = milestoneSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid milestone fields' });
    return;
  }
  const d = parsed.data;
  db.prepare(`
    UPDATE project_milestones SET
      title = ?, description = ?, target_date = ?, actual_date = ?, status = ?,
      completion_notes = ?, approval_status = ?, approved_by = ?, display_order = ?, updated_at = datetime('now')
    WHERE id = ? AND project_id = ?
  `).run(
    d.title, d.description, d.target_date, d.actual_date, d.status,
    d.completion_notes, d.approval_status, d.approval_status === 'approved' ? req.user!.full_name : '',
    d.display_order, req.params.milestoneId, req.params.id
  );

  // Notify authorized investors when an approved milestone updates
  if (d.approval_status === 'approved') {
    const investors = db.prepare("SELECT investor_user_id FROM project_investor_access WHERE project_id = ? AND status = 'active'").all(req.params.id) as { investor_user_id: string }[];
    for (const inv of investors) {
      createNotification({
        userId: inv.investor_user_id,
        title: 'Milestone Verified',
        message: `Milestone "${d.title}" status: ${d.status}.`,
        type: 'milestone',
        link: `/investor/projects/${req.params.id}`,
      });
    }
  }

  res.json({ ok: true });
});

apiRouter.delete('/admin/projects/:id/milestones/:milestoneId', ...adminGuard, (req: AuthedRequest, res: Response) => {
  db.prepare('DELETE FROM project_milestones WHERE id = ? AND project_id = ?').run(req.params.milestoneId, req.params.id);
  res.json({ ok: true });
});

apiRouter.post('/admin/projects/:id/updates', ...adminGuard, (req: AuthedRequest, res: Response) => {
  const parsed = projectUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid update fields' });
    return;
  }
  const d = parsed.data;
  const id = uid('upd');
  db.prepare(`
    INSERT INTO project_updates (id, project_id, author_id, author_name, title, summary, challenges_blockers, screenshots_json, investor_visible, approval_status, approved_by)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'approved', ?)
  `).run(
    id, req.params.id, req.user!.id, req.user!.full_name, d.title, d.summary, d.challenges_blockers,
    JSON.stringify(d.screenshots.map(sanitizeUrl).filter(Boolean)), d.investor_visible ? 1 : 0, req.user!.full_name
  );

  if (d.investor_visible) {
    const investors = db.prepare("SELECT investor_user_id FROM project_investor_access WHERE project_id = ? AND status = 'active'").all(req.params.id) as { investor_user_id: string }[];
    for (const inv of investors) {
      createNotification({
        userId: inv.investor_user_id,
        title: 'New Project Progress Report',
        message: d.title,
        type: 'report',
        link: `/investor/projects/${req.params.id}`,
      });
    }
  }

  res.status(201).json({ id });
});

apiRouter.patch('/admin/projects/:id/updates/:updateId', ...adminGuard, (req: AuthedRequest, res: Response) => {
  const approvalStatus = req.body.approval_status === 'approved' ? 'approved' : 'pending';
  const investorVisible = req.body.investor_visible ? 1 : 0;
  db.prepare(
    'UPDATE project_updates SET approval_status = ?, investor_visible = ?, approved_by = ? WHERE id = ? AND project_id = ?'
  ).run(approvalStatus, investorVisible, req.user!.full_name, req.params.updateId, req.params.id);
  res.json({ ok: true });
});

apiRouter.patch('/admin/projects/:id/deliverables/:deliverableId', ...adminGuard, (req: AuthedRequest, res: Response) => {
  const approvalStatus = ['pending', 'approved', 'changes_requested'].includes(req.body.approval_status) ? req.body.approval_status : 'pending';
  const investorVisible = req.body.investor_visible ? 1 : 0;
  const reviewNotes = String(req.body.review_notes || '');

  db.prepare(`
    UPDATE project_deliverables
    SET approval_status = ?, investor_visible = ?, reviewed_by = ?, review_notes = ?
    WHERE id = ? AND project_id = ?
  `).run(approvalStatus, investorVisible, req.user!.full_name, reviewNotes, req.params.deliverableId, req.params.id);

  res.json({ ok: true });
});

apiRouter.post('/admin/projects/:id/discussions', ...adminGuard, (req: AuthedRequest, res: Response) => {
  const parsed = discussionSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Message is required' });
    return;
  }
  const id = uid('msg');
  db.prepare(`
    INSERT INTO project_discussions (id, project_id, author_id, author_name, author_role, channel, message)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(id, req.params.id, req.user!.id, req.user!.full_name, req.user!.role, parsed.data.channel, parsed.data.message);
  res.status(201).json({ id });
});

apiRouter.get('/admin/milestones', ...adminGuard, (_req: AuthedRequest, res: Response) => {
  const milestones = db.prepare(`
    SELECT m.*, p.title as project_title
    FROM project_milestones m
    JOIN projects p ON p.id = m.project_id
    ORDER BY m.target_date ASC, m.created_at DESC
  `).all();
  res.json({ milestones });
});

apiRouter.get('/admin/reports', ...adminGuard, (_req: AuthedRequest, res: Response) => {
  const updates = (db.prepare(`
    SELECT u.*, p.title as project_title
    FROM project_updates u
    JOIN projects p ON p.id = u.project_id
    ORDER BY u.created_at DESC
  `).all() as any[]).map((u) => ({ ...u, investor_visible: Boolean(u.investor_visible) }));

  const deliverables = (db.prepare(`
    SELECT d.*, p.title as project_title
    FROM project_deliverables d
    JOIN projects p ON p.id = d.project_id
    ORDER BY d.created_at DESC
  `).all() as any[]).map((d) => ({ ...d, investor_visible: Boolean(d.investor_visible) }));

  res.json({ updates, deliverables });
});

// Developers & Portfolio Moderation
apiRouter.get('/admin/developers', ...adminGuard, (_req: AuthedRequest, res: Response) => {
  const profiles = (db.prepare('SELECT * FROM developer_profiles ORDER BY display_order ASC, created_at DESC').all() as any[]).map(formatDeveloperProfile);
  const portfolios = (db.prepare(`
    SELECT dp.*, prof.full_name as developer_name, prof.username as developer_username, p.title as official_project_title
    FROM developer_portfolios dp
    JOIN developer_profiles prof ON prof.id = dp.developer_profile_id
    LEFT JOIN projects p ON p.id = dp.official_project_id
    ORDER BY dp.created_at DESC
  `).all() as any[]).map(formatPortfolio);
  res.json({ profiles, portfolios });
});

apiRouter.patch('/admin/developers/:id', ...adminGuard, (req: AuthedRequest, res: Response) => {
  const existing = db.prepare('SELECT * FROM developer_profiles WHERE id = ?').get(req.params.id) as any;
  if (!existing) {
    res.status(404).json({ error: 'Developer profile not found' });
    return;
  }
  const publicVisible = typeof req.body.public_visible === 'boolean' ? (req.body.public_visible ? 1 : 0) : existing.public_visible;
  const featured = typeof req.body.featured === 'boolean' ? (req.body.featured ? 1 : 0) : existing.featured;
  const displayOrder = typeof req.body.display_order === 'number' ? req.body.display_order : existing.display_order;

  db.prepare('UPDATE developer_profiles SET public_visible = ?, featured = ?, display_order = ? WHERE id = ?').run(
    publicVisible, featured, displayOrder, existing.id
  );
  res.json({ ok: true });
});

apiRouter.patch('/admin/portfolios/:id/moderate', ...adminGuard, (req: AuthedRequest, res: Response) => {
  const portfolio = db.prepare(`
    SELECT dp.*, prof.user_id as owner_user_id
    FROM developer_portfolios dp
    JOIN developer_profiles prof ON prof.id = dp.developer_profile_id
    WHERE dp.id = ?
  `).get(req.params.id) as any;
  if (!portfolio) {
    res.status(404).json({ error: 'Portfolio entry not found' });
    return;
  }
  const visibility = ['private', 'pending_review', 'public'].includes(req.body.visibility) ? req.body.visibility : portfolio.visibility;
  const notes = String(req.body.moderation_notes || '');

  db.prepare(`
    UPDATE developer_portfolios SET visibility = ?, moderation_notes = ?, moderated_by = ?, updated_at = datetime('now')
    WHERE id = ?
  `).run(visibility, notes, req.user!.full_name, portfolio.id);

  if (portfolio.owner_user_id) {
    createNotification({
      userId: portfolio.owner_user_id,
      title: 'Portfolio Moderation Update',
      message: `Your portfolio entry "${portfolio.title}" is now marked "${visibility}".`,
      type: 'portfolio',
      link: '/developer/portfolio',
    });
  }

  logActivity({
    actorUserId: req.user!.id,
    actorName: req.user!.full_name,
    action: 'PORTFOLIO_MODERATED',
    resourceType: 'developer_portfolio',
    resourceId: portfolio.id,
    details: `${portfolio.title} -> ${visibility}`,
    ipAddress: req.ip,
  });

  res.json({ ok: true });
});

// Services CMS
apiRouter.get('/admin/services', ...adminGuard, (_req: AuthedRequest, res: Response) => {
  const services = (db.prepare('SELECT * FROM services ORDER BY display_order ASC').all() as any[]).map(formatService);
  res.json({ services });
});

apiRouter.post('/admin/services', ...adminGuard, (req: AuthedRequest, res: Response) => {
  const parsed = serviceSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid service data' });
    return;
  }
  const d = parsed.data;
  const id = uid('srv');
  let slug = d.slug ? slugify(d.slug) : slugify(d.title);
  if (db.prepare('SELECT id FROM services WHERE slug = ?').get(slug)) slug = `${slug}-${id.slice(-4)}`;

  db.prepare(`
    INSERT INTO services (id, slug, title, short_description, overview, problems_solved_json, capabilities_json, benefits_json, process_steps_json, faqs_json, icon_name, cover_image, is_published, display_order)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id, slug, d.title, d.short_description, d.overview, JSON.stringify(d.problems_solved),
    JSON.stringify(d.capabilities), JSON.stringify(d.benefits), JSON.stringify(d.process_steps),
    JSON.stringify(d.faqs), d.icon_name, sanitizeUrl(d.cover_image), d.is_published ? 1 : 0, d.display_order
  );
  res.status(201).json({ id });
});

apiRouter.put('/admin/services/:id', ...adminGuard, (req: AuthedRequest, res: Response) => {
  const parsed = serviceSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid service data' });
    return;
  }
  const d = parsed.data;
  db.prepare(`
    UPDATE services SET
      title = ?, short_description = ?, overview = ?, problems_solved_json = ?, capabilities_json = ?,
      benefits_json = ?, process_steps_json = ?, faqs_json = ?, icon_name = ?, cover_image = ?,
      is_published = ?, display_order = ?, updated_at = datetime('now')
    WHERE id = ?
  `).run(
    d.title, d.short_description, d.overview, JSON.stringify(d.problems_solved),
    JSON.stringify(d.capabilities), JSON.stringify(d.benefits), JSON.stringify(d.process_steps),
    JSON.stringify(d.faqs), d.icon_name, sanitizeUrl(d.cover_image), d.is_published ? 1 : 0, d.display_order, req.params.id
  );
  res.json({ ok: true });
});

apiRouter.delete('/admin/services/:id', ...adminGuard, (req: AuthedRequest, res: Response) => {
  db.prepare('DELETE FROM services WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

// Blog CMS
apiRouter.get('/admin/blog', ...adminGuard, (_req: AuthedRequest, res: Response) => {
  const posts = (db.prepare('SELECT * FROM blog_posts ORDER BY created_at DESC').all() as any[]).map(formatBlogPost);
  const categories = db.prepare('SELECT * FROM blog_categories ORDER BY name ASC').all();
  res.json({ posts, categories });
});

apiRouter.post('/admin/blog', ...adminGuard, (req: AuthedRequest, res: Response) => {
  const parsed = blogPostSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid blog post data' });
    return;
  }
  const d = parsed.data;
  const id = uid('post');
  let slug = d.slug ? slugify(d.slug) : slugify(d.title);
  if (db.prepare('SELECT id FROM blog_posts WHERE slug = ?').get(slug)) slug = `${slug}-${id.slice(-4)}`;

  db.prepare(`
    INSERT INTO blog_posts (id, slug, title, excerpt, content, cover_image, category_slug, tags_json, author_name, author_user_id, status, reading_time, seo_title, seo_description, published_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id, slug, d.title, d.excerpt, d.content, sanitizeUrl(d.cover_image), d.category_slug,
    JSON.stringify(d.tags), d.author_name, req.user!.id, d.status, d.reading_time,
    d.seo_title, d.seo_description, d.published_at || new Date().toISOString().slice(0, 10)
  );
  res.status(201).json({ id, slug });
});

apiRouter.put('/admin/blog/:id', ...adminGuard, (req: AuthedRequest, res: Response) => {
  const parsed = blogPostSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid blog post data' });
    return;
  }
  const d = parsed.data;
  db.prepare(`
    UPDATE blog_posts SET
      title = ?, excerpt = ?, content = ?, cover_image = ?, category_slug = ?,
      tags_json = ?, author_name = ?, status = ?, reading_time = ?,
      seo_title = ?, seo_description = ?, published_at = ?, updated_at = datetime('now')
    WHERE id = ?
  `).run(
    d.title, d.excerpt, d.content, sanitizeUrl(d.cover_image), d.category_slug,
    JSON.stringify(d.tags), d.author_name, d.status, d.reading_time,
    d.seo_title, d.seo_description, d.published_at || new Date().toISOString().slice(0, 10), req.params.id
  );
  res.json({ ok: true });
});

apiRouter.delete('/admin/blog/:id', ...adminGuard, (req: AuthedRequest, res: Response) => {
  db.prepare('DELETE FROM blog_posts WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

apiRouter.post('/admin/blog/categories', ...adminGuard, (req: AuthedRequest, res: Response) => {
  const name = String(req.body.name || '').trim();
  const description = String(req.body.description || '').trim();
  if (name.length < 2) {
    res.status(400).json({ error: 'Category name is required' });
    return;
  }
  const id = uid('cat');
  const slug = slugify(name);
  db.prepare('INSERT OR IGNORE INTO blog_categories (id, name, slug, description) VALUES (?, ?, ?, ?)').run(id, name, slug, description);
  res.status(201).json({ id, name, slug });
});

// Testimonials CMS
apiRouter.get('/admin/testimonials', ...adminGuard, (_req: AuthedRequest, res: Response) => {
  const testimonials = (db.prepare('SELECT * FROM testimonials ORDER BY display_order ASC, created_at DESC').all() as any[]).map((t) => ({
    ...t,
    is_demo: Boolean(t.is_demo),
    is_featured: Boolean(t.is_featured),
  }));
  res.json({ testimonials });
});

apiRouter.post('/admin/testimonials', ...adminGuard, (req: AuthedRequest, res: Response) => {
  const parsed = testimonialSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid testimonial' });
    return;
  }
  const d = parsed.data;
  const id = uid('test');
  db.prepare(`
    INSERT INTO testimonials (id, client_name, client_role, company, avatar_url, content, project_id, is_demo, status, is_featured, display_order)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id, d.client_name, d.client_role, d.company, sanitizeUrl(d.avatar_url), d.content,
    d.project_id || null, d.is_demo ? 1 : 0, d.status, d.is_featured ? 1 : 0, d.display_order
  );
  res.status(201).json({ id });
});

apiRouter.put('/admin/testimonials/:id', ...adminGuard, (req: AuthedRequest, res: Response) => {
  const parsed = testimonialSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid testimonial' });
    return;
  }
  const d = parsed.data;
  db.prepare(`
    UPDATE testimonials SET
      client_name = ?, client_role = ?, company = ?, avatar_url = ?, content = ?,
      project_id = ?, is_demo = ?, status = ?, is_featured = ?, display_order = ?
    WHERE id = ?
  `).run(
    d.client_name, d.client_role, d.company, sanitizeUrl(d.avatar_url), d.content,
    d.project_id || null, d.is_demo ? 1 : 0, d.status, d.is_featured ? 1 : 0, d.display_order, req.params.id
  );
  res.json({ ok: true });
});

apiRouter.delete('/admin/testimonials/:id', ...adminGuard, (req: AuthedRequest, res: Response) => {
  db.prepare('DELETE FROM testimonials WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

// Inquiries CRM
apiRouter.get('/admin/inquiries', ...adminGuard, (_req: AuthedRequest, res: Response) => {
  const inquiries = (db.prepare('SELECT * FROM inquiries ORDER BY created_at DESC').all() as any[]).map((i) => ({
    ...i,
    is_read: Boolean(i.is_read),
  }));
  res.json({ inquiries });
});

apiRouter.patch('/admin/inquiries/:id', ...adminGuard, (req: AuthedRequest, res: Response) => {
  const existing = db.prepare('SELECT * FROM inquiries WHERE id = ?').get(req.params.id) as any;
  if (!existing) {
    res.status(404).json({ error: 'Inquiry not found' });
    return;
  }
  const status = ['New', 'Contacted', 'In Discussion', 'Converted', 'Closed'].includes(req.body.status) ? req.body.status : existing.status;
  const internalNotes = typeof req.body.internal_notes === 'string' ? req.body.internal_notes : existing.internal_notes;
  const isRead = typeof req.body.is_read === 'boolean' ? (req.body.is_read ? 1 : 0) : existing.is_read;

  db.prepare("UPDATE inquiries SET status = ?, internal_notes = ?, is_read = ?, updated_at = datetime('now') WHERE id = ?").run(
    status, internalNotes, isRead, existing.id
  );
  res.json({ ok: true });
});

apiRouter.delete('/admin/inquiries/:id', ...adminGuard, (req: AuthedRequest, res: Response) => {
  db.prepare('DELETE FROM inquiries WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

// Site Settings & Audit Logs
apiRouter.get('/admin/settings', ...adminGuard, (_req: AuthedRequest, res: Response) => {
  const row = db.prepare('SELECT * FROM site_settings WHERE id = 1').get() as any;
  res.json({
    settings: row ? { ...row, social_links: safeJsonParse<Record<string, string>>(row.social_links_json, {}) } : null,
  });
});

apiRouter.put('/admin/settings', ...adminGuard, (req: AuthedRequest, res: Response) => {
  const parsed = siteSettingsSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid settings' });
    return;
  }
  const d = parsed.data;
  db.prepare(`
    UPDATE site_settings SET
      company_name = ?, tagline = ?, positioning = ?, description = ?, email = ?, whatsapp = ?,
      address = ?, social_links_json = ?, seo_title = ?, seo_description = ?,
      hero_headline = ?, hero_subtext = ?, updated_at = datetime('now')
    WHERE id = 1
  `).run(
    d.company_name, d.tagline, d.positioning, d.description, d.email, d.whatsapp,
    d.address, JSON.stringify(d.social_links), d.seo_title, d.seo_description,
    d.hero_headline, d.hero_subtext
  );

  logActivity({
    actorUserId: req.user!.id,
    actorName: req.user!.full_name,
    action: 'SITE_SETTINGS_UPDATED',
    resourceType: 'site_settings',
    resourceId: '1',
    ipAddress: req.ip,
  });

  res.json({ ok: true });
});

apiRouter.get('/admin/logs', ...adminGuard, (_req: AuthedRequest, res: Response) => {
  const logs = db.prepare('SELECT * FROM activity_logs ORDER BY created_at DESC LIMIT 100').all();
  res.json({ logs });
});

// ==========================================
// INVESTOR PORTAL ROUTES
// ==========================================

const investorGuard = [requireAuth, requireRole('investor', 'super_admin', 'admin')];

apiRouter.get('/investor/overview', ...investorGuard, (req: AuthedRequest, res: Response) => {
  const user = req.user!;
  const isAdmin = user.role === 'super_admin' || user.role === 'admin';

  const projectRows = isAdmin
    ? (db.prepare('SELECT * FROM projects ORDER BY updated_at DESC').all() as any[])
    : (db.prepare(`
        SELECT p.*, pia.access_level, pia.expires_at
        FROM project_investor_access pia
        JOIN projects p ON p.id = pia.project_id
        WHERE pia.investor_user_id = ? AND pia.status = 'active'
          AND (pia.expires_at = '' OR datetime(pia.expires_at) > datetime('now'))
        ORDER BY p.updated_at DESC
      `).all(user.id) as any[]);

  const projects = projectRows.map(formatProject);
  const projectIds = projects.map((p) => p.id);

  let upcomingMilestones: any[] = [];
  let recentUpdates: any[] = [];

  if (projectIds.length > 0) {
    const placeholders = projectIds.map(() => '?').join(',');
    upcomingMilestones = db.prepare(`
      SELECT m.*, p.title as project_title
      FROM project_milestones m
      JOIN projects p ON p.id = m.project_id
      WHERE m.project_id IN (${placeholders}) AND m.approval_status = 'approved' AND m.status != 'Completed'
      ORDER BY m.target_date ASC LIMIT 8
    `).all(...projectIds);

    recentUpdates = (db.prepare(`
      SELECT u.*, p.title as project_title
      FROM project_updates u
      JOIN projects p ON p.id = u.project_id
      WHERE u.project_id IN (${placeholders}) AND u.investor_visible = 1 AND u.approval_status = 'approved'
      ORDER BY u.created_at DESC LIMIT 8
    `).all(...projectIds) as any[]).map((u) => ({
      ...u,
      screenshots: safeJsonParse<string[]>(u.screenshots_json, []),
    }));
  }

  const profile = db.prepare('SELECT * FROM investor_profiles WHERE user_id = ?').get(user.id);

  res.json({
    metrics: {
      totalAuthorized: projects.length,
      activeProjects: projects.filter((p) => p.status === 'In Progress' || p.status === 'Under Review').length,
      completedProjects: projects.filter((p) => p.status === 'Completed').length,
      planningProjects: projects.filter((p) => p.status === 'Planning' || p.status === 'Proposed').length,
    },
    projects,
    upcomingMilestones,
    recentUpdates,
    profile,
  });
});

apiRouter.get('/investor/projects', ...investorGuard, (req: AuthedRequest, res: Response) => {
  const user = req.user!;
  const isAdmin = user.role === 'super_admin' || user.role === 'admin';
  const rows = isAdmin
    ? (db.prepare('SELECT * FROM projects ORDER BY updated_at DESC').all() as any[])
    : (db.prepare(`
        SELECT p.*, pia.access_level, pia.expires_at
        FROM project_investor_access pia
        JOIN projects p ON p.id = pia.project_id
        WHERE pia.investor_user_id = ? AND pia.status = 'active'
          AND (pia.expires_at = '' OR datetime(pia.expires_at) > datetime('now'))
        ORDER BY p.updated_at DESC
      `).all(user.id) as any[]);

  res.json({ projects: rows.map(formatProject) });
});

apiRouter.get('/investor/projects/:id', ...investorGuard, (req: AuthedRequest, res: Response) => {
  const user = req.user!;
  const isAdmin = user.role === 'super_admin' || user.role === 'admin';
  let accessLevel: 'read_only' | 'download' = 'download';

  if (!isAdmin) {
    const check = canAccessProjectAsInvestor(user.id, req.params.id);
    if (!check.allowed) {
      res.status(403).json({ error: 'You do not have active authorization to view this project.' });
      return;
    }
    accessLevel = check.accessLevel || 'read_only';
  }

  const row = db.prepare('SELECT * FROM projects WHERE id = ?').get(req.params.id) as any;
  if (!row) {
    res.status(404).json({ error: 'Project not found' });
    return;
  }

  const project = formatProject(row);
  // Strictly expose ONLY approved milestones, investor-visible approved updates, investor-visible approved deliverables, and investor discussion channel!
  const milestones = db.prepare(`
    SELECT id, title, description, target_date, actual_date, status, completion_notes, approved_by, display_order
    FROM project_milestones
    WHERE project_id = ? AND approval_status = 'approved'
    ORDER BY display_order ASC
  `).all(row.id);

  const updates = (db.prepare(`
    SELECT id, title, summary, challenges_blockers, screenshots_json, approved_by, created_at
    FROM project_updates
    WHERE project_id = ? AND investor_visible = 1 AND approval_status = 'approved'
    ORDER BY created_at DESC
  `).all(row.id) as any[]).map((u) => ({
    ...u,
    screenshots: safeJsonParse<string[]>(u.screenshots_json, []),
  }));

  const deliverables = db.prepare(`
    SELECT id, milestone_id, title, description, file_url, doc_type, reviewed_by, created_at
    FROM project_deliverables
    WHERE project_id = ? AND investor_visible = 1 AND approval_status = 'approved'
    ORDER BY created_at DESC
  `).all(row.id);

  const team = db.prepare(`
    SELECT dp.username, dp.full_name, dp.title, dp.avatar_url, pa.contribution_role
    FROM project_assignments pa
    JOIN developer_profiles dp ON dp.user_id = pa.developer_user_id
    WHERE pa.project_id = ? AND pa.status != 'removed' AND dp.public_visible = 1
  `).all(row.id);

  const discussions = db.prepare(`
    SELECT id, author_name, author_role, message, created_at
    FROM project_discussions
    WHERE project_id = ? AND channel = 'investor'
    ORDER BY created_at ASC
  `).all(row.id);

  logActivity({
    actorUserId: user.id,
    actorName: user.full_name,
    action: 'INVESTOR_VIEWED_PROJECT',
    resourceType: 'project',
    resourceId: row.id,
    ipAddress: req.ip,
  });

  res.json({ project, accessLevel, milestones, updates, deliverables, team, discussions });
});

apiRouter.post('/investor/projects/:id/discussions', ...investorGuard, (req: AuthedRequest, res: Response) => {
  const user = req.user!;
  const isAdmin = user.role === 'super_admin' || user.role === 'admin';
  if (!isAdmin && !canAccessProjectAsInvestor(user.id, req.params.id).allowed) {
    res.status(403).json({ error: 'Access denied' });
    return;
  }

  const parsed = discussionSchema.safeParse({ ...req.body, channel: 'investor' });
  if (!parsed.success) {
    res.status(400).json({ error: 'Message cannot be empty' });
    return;
  }

  const id = uid('msg');
  db.prepare(`
    INSERT INTO project_discussions (id, project_id, author_id, author_name, author_role, channel, message)
    VALUES (?, ?, ?, ?, ?, 'investor', ?)
  `).run(id, req.params.id, user.id, user.full_name, user.role, parsed.data.message);

  const project = db.prepare('SELECT title FROM projects WHERE id = ?').get(req.params.id) as { title: string } | undefined;
  const admins = db.prepare("SELECT id FROM users WHERE role IN ('super_admin', 'admin') AND status = 'active'").all() as { id: string }[];
  for (const admin of admins) {
    createNotification({
      userId: admin.id,
      title: 'New Investor Question',
      message: `${user.full_name} posted on "${project?.title || 'Project'}".`,
      type: 'message',
      link: `/dashboard/projects/${req.params.id}`,
    });
  }

  res.status(201).json({ id });
});

apiRouter.get('/investor/reports', ...investorGuard, (req: AuthedRequest, res: Response) => {
  const user = req.user!;
  const isAdmin = user.role === 'super_admin' || user.role === 'admin';
  const rows = isAdmin
    ? (db.prepare(`
        SELECT d.*, p.title as project_title
        FROM project_deliverables d
        JOIN projects p ON p.id = d.project_id
        WHERE d.investor_visible = 1 AND d.approval_status = 'approved'
        ORDER BY d.created_at DESC
      `).all() as any[])
    : (db.prepare(`
        SELECT d.*, p.title as project_title, pia.access_level
        FROM project_deliverables d
        JOIN projects p ON p.id = d.project_id
        JOIN project_investor_access pia ON pia.project_id = p.id
        WHERE pia.investor_user_id = ? AND pia.status = 'active'
          AND (pia.expires_at = '' OR datetime(pia.expires_at) > datetime('now'))
          AND d.investor_visible = 1 AND d.approval_status = 'approved'
        ORDER BY d.created_at DESC
      `).all(user.id) as any[]);

  res.json({ deliverables: rows });
});

apiRouter.get('/investor/messages', ...investorGuard, (req: AuthedRequest, res: Response) => {
  const user = req.user!;
  const isAdmin = user.role === 'super_admin' || user.role === 'admin';
  const messages = isAdmin
    ? db.prepare(`
        SELECT d.*, p.title as project_title
        FROM project_discussions d
        JOIN projects p ON p.id = d.project_id
        WHERE d.channel = 'investor'
        ORDER BY d.created_at DESC LIMIT 50
      `).all()
    : db.prepare(`
        SELECT d.*, p.title as project_title
        FROM project_discussions d
        JOIN projects p ON p.id = d.project_id
        JOIN project_investor_access pia ON pia.project_id = p.id
        WHERE pia.investor_user_id = ? AND pia.status = 'active' AND d.channel = 'investor'
        ORDER BY d.created_at DESC LIMIT 50
      `).all(user.id);
  res.json({ messages });
});

apiRouter.get('/investor/profile', ...investorGuard, (req: AuthedRequest, res: Response) => {
  const profile = db.prepare('SELECT * FROM investor_profiles WHERE user_id = ?').get(req.user!.id);
  res.json({ user: req.user, profile });
});

apiRouter.put('/investor/profile', ...investorGuard, (req: AuthedRequest, res: Response) => {
  const fullName = String(req.body.full_name || '').trim();
  const organization = String(req.body.organization || '').trim();
  const contactPhone = String(req.body.contact_phone || '').trim();
  const interests = String(req.body.interests || '').trim();
  const bio = String(req.body.bio || '').trim();
  const logoUrl = sanitizeUrl(req.body.logo_url);

  if (fullName.length >= 2) {
    db.prepare("UPDATE users SET full_name = ?, updated_at = datetime('now') WHERE id = ?").run(fullName, req.user!.id);
  }
  db.prepare(`
    INSERT INTO investor_profiles (id, user_id, organization, contact_phone, logo_url, interests, bio, verification_status)
    VALUES (?, ?, ?, ?, ?, ?, ?, 'verified')
    ON CONFLICT(user_id) DO UPDATE SET
      organization = excluded.organization,
      contact_phone = excluded.contact_phone,
      logo_url = excluded.logo_url,
      interests = excluded.interests,
      bio = excluded.bio,
      updated_at = datetime('now')
  `).run(uid('inv'), req.user!.id, organization, contactPhone, logoUrl, interests, bio);

  res.json({ ok: true });
});

// ==========================================
// DEVELOPER PORTAL ROUTES
// ==========================================

const developerGuard = [requireAuth, requireRole('developer', 'team_member', 'super_admin', 'admin')];

function ensureDeveloperProfile(user: any) {
  let profile = db.prepare('SELECT * FROM developer_profiles WHERE user_id = ?').get(user.id) as any;
  if (!profile) {
    const id = uid('dev');
    const username = `${slugify(user.full_name)}-${user.id.slice(-4)}`;
    db.prepare(`
      INSERT INTO developer_profiles (id, user_id, username, full_name, title, email, public_visible, is_demo)
      VALUES (?, ?, ?, ?, 'Software Engineer', ?, 0, 0)
    `).run(id, user.id, username, user.full_name, user.email);
    profile = db.prepare('SELECT * FROM developer_profiles WHERE id = ?').get(id);
  }
  return formatDeveloperProfile(profile);
}

apiRouter.get('/developer/overview', ...developerGuard, (req: AuthedRequest, res: Response) => {
  const user = req.user!;
  const profile = ensureDeveloperProfile(user);
  const assignedRows = db.prepare(`
    SELECT p.*, pa.contribution_role, pa.access_level, pa.status as assignment_status
    FROM project_assignments pa
    JOIN projects p ON p.id = pa.project_id
    WHERE pa.developer_user_id = ? AND pa.status != 'removed'
    ORDER BY p.updated_at DESC
  `).all(user.id) as any[];

  const projects = assignedRows.map((r) => ({
    ...formatProject(r),
    contribution_role: r.contribution_role,
    access_level: r.access_level,
  }));

  const portfolios = (db.prepare('SELECT * FROM developer_portfolios WHERE developer_profile_id = ? ORDER BY updated_at DESC').all(profile.id) as any[]).map(formatPortfolio);
  const recentActivity = db.prepare('SELECT * FROM activity_logs WHERE actor_user_id = ? ORDER BY created_at DESC LIMIT 10').all(user.id);

  res.json({
    profile,
    metrics: {
      assignedProjects: projects.length,
      activeProjects: projects.filter((p) => p.status === 'In Progress').length,
      completedProjects: projects.filter((p) => p.status === 'Completed').length,
      awaitingReview: projects.filter((p) => p.status === 'Under Review').length,
      portfolioCount: portfolios.length,
      profileCompletion: profile.completion_pct,
    },
    projects,
    portfolios,
    recentActivity,
  });
});

apiRouter.get('/developer/projects', ...developerGuard, (req: AuthedRequest, res: Response) => {
  const user = req.user!;
  const isAdmin = user.role === 'super_admin' || user.role === 'admin';
  const rows = isAdmin
    ? (db.prepare('SELECT * FROM projects ORDER BY updated_at DESC').all() as any[])
    : (db.prepare(`
        SELECT p.*, pa.contribution_role, pa.access_level
        FROM project_assignments pa
        JOIN projects p ON p.id = pa.project_id
        WHERE pa.developer_user_id = ? AND pa.status != 'removed'
        ORDER BY p.updated_at DESC
      `).all(user.id) as any[]);

  res.json({
    projects: rows.map((r) => ({
      ...formatProject(r),
      contribution_role: r.contribution_role || 'Administrator',
      access_level: r.access_level || 'lead',
    })),
  });
});

apiRouter.get('/developer/projects/:id', ...developerGuard, (req: AuthedRequest, res: Response) => {
  const user = req.user!;
  const isAdmin = user.role === 'super_admin' || user.role === 'admin';
  if (!isAdmin && !canAccessProjectAsDeveloper(user.id, req.params.id).allowed) {
    res.status(403).json({ error: 'You are not assigned to this project.' });
    return;
  }

  const row = db.prepare('SELECT * FROM projects WHERE id = ?').get(req.params.id) as any;
  if (!row) {
    res.status(404).json({ error: 'Project not found' });
    return;
  }

  const milestones = db.prepare('SELECT * FROM project_milestones WHERE project_id = ? ORDER BY display_order ASC').all(row.id);
  const updates = (db.prepare('SELECT * FROM project_updates WHERE project_id = ? ORDER BY created_at DESC').all(row.id) as any[]).map((u) => ({
    ...u,
    screenshots: safeJsonParse<string[]>(u.screenshots_json, []),
    investor_visible: Boolean(u.investor_visible),
  }));
  const deliverables = db.prepare('SELECT * FROM project_deliverables WHERE project_id = ? ORDER BY created_at DESC').all(row.id);
  const discussions = db.prepare("SELECT * FROM project_discussions WHERE project_id = ? AND channel = 'internal' ORDER BY created_at ASC").all(row.id);

  res.json({ project: formatProject(row), milestones, updates, deliverables, discussions });
});

apiRouter.post('/developer/projects/:id/updates', ...developerGuard, (req: AuthedRequest, res: Response) => {
  const user = req.user!;
  const isAdmin = user.role === 'super_admin' || user.role === 'admin';
  if (!isAdmin && !canAccessProjectAsDeveloper(user.id, req.params.id).allowed) {
    res.status(403).json({ error: 'Access denied' });
    return;
  }

  const parsed = projectUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid update fields' });
    return;
  }

  const id = uid('upd');
  db.prepare(`
    INSERT INTO project_updates (id, project_id, author_id, author_name, title, summary, challenges_blockers, screenshots_json, investor_visible, approval_status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, 'pending')
  `).run(
    id, req.params.id, user.id, user.full_name, parsed.data.title, parsed.data.summary,
    parsed.data.challenges_blockers, JSON.stringify(parsed.data.screenshots.map(sanitizeUrl).filter(Boolean))
  );

  const admins = db.prepare("SELECT id FROM users WHERE role IN ('super_admin', 'admin') AND status = 'active'").all() as { id: string }[];
  for (const admin of admins) {
    createNotification({
      userId: admin.id,
      title: 'Developer Progress Update Submitted',
      message: `${user.full_name} submitted "${parsed.data.title}" for review.`,
      type: 'update',
      link: `/dashboard/projects/${req.params.id}`,
    });
  }

  res.status(201).json({ id });
});

apiRouter.post('/developer/projects/:id/deliverables', ...developerGuard, (req: AuthedRequest, res: Response) => {
  const user = req.user!;
  const isAdmin = user.role === 'super_admin' || user.role === 'admin';
  if (!isAdmin && !canAccessProjectAsDeveloper(user.id, req.params.id).allowed) {
    res.status(403).json({ error: 'Access denied' });
    return;
  }

  const parsed = deliverableSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid deliverable' });
    return;
  }
  const d = parsed.data;
  const id = uid('del');
  db.prepare(`
    INSERT INTO project_deliverables (id, project_id, milestone_id, submitted_by, submitter_name, title, description, file_url, doc_type, investor_visible, approval_status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 'pending')
  `).run(id, req.params.id, d.milestone_id || null, user.id, user.full_name, d.title, d.description, sanitizeUrl(d.file_url), d.doc_type);

  res.status(201).json({ id });
});

apiRouter.post('/developer/projects/:id/discussions', ...developerGuard, (req: AuthedRequest, res: Response) => {
  const user = req.user!;
  const isAdmin = user.role === 'super_admin' || user.role === 'admin';
  if (!isAdmin && !canAccessProjectAsDeveloper(user.id, req.params.id).allowed) {
    res.status(403).json({ error: 'Access denied' });
    return;
  }

  const parsed = discussionSchema.safeParse({ ...req.body, channel: 'internal' });
  if (!parsed.success) {
    res.status(400).json({ error: 'Message is required' });
    return;
  }
  const id = uid('msg');
  db.prepare(`
    INSERT INTO project_discussions (id, project_id, author_id, author_name, author_role, channel, message)
    VALUES (?, ?, ?, ?, ?, 'internal', ?)
  `).run(id, req.params.id, user.id, user.full_name, user.role, parsed.data.message);
  res.status(201).json({ id });
});

// Developer Personal Portfolio CRUD
apiRouter.get('/developer/portfolio', ...developerGuard, (req: AuthedRequest, res: Response) => {
  const profile = ensureDeveloperProfile(req.user!);
  const portfolios = (db.prepare('SELECT * FROM developer_portfolios WHERE developer_profile_id = ? ORDER BY updated_at DESC').all(profile.id) as any[]).map(formatPortfolio);
  const officialProjects = db.prepare(`
    SELECT p.id, p.title
    FROM project_assignments pa
    JOIN projects p ON p.id = pa.project_id
    WHERE pa.developer_user_id = ? AND pa.status != 'removed'
  `).all(req.user!.id);
  res.json({ portfolios, officialProjects, profile });
});

apiRouter.get('/developer/portfolio/:id', ...developerGuard, (req: AuthedRequest, res: Response) => {
  const profile = ensureDeveloperProfile(req.user!);
  const row = db.prepare('SELECT * FROM developer_portfolios WHERE id = ? AND developer_profile_id = ?').get(req.params.id, profile.id) as any;
  if (!row) {
    res.status(404).json({ error: 'Portfolio entry not found' });
    return;
  }
  res.json({ portfolio: formatPortfolio(row) });
});

apiRouter.post('/developer/portfolio', ...developerGuard, (req: AuthedRequest, res: Response) => {
  const profile = ensureDeveloperProfile(req.user!);
  const parsed = developerPortfolioSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid portfolio fields' });
    return;
  }
  const d = parsed.data;
  const id = uid('port');
  let slug = d.slug ? slugify(d.slug) : slugify(d.title);
  if (db.prepare('SELECT id FROM developer_portfolios WHERE slug = ?').get(slug)) slug = `${slug}-${id.slice(-4)}`;

  // Official CodaByte-linked entries require admin moderation before public display
  const visibility = d.official_project_id && d.visibility === 'public' ? 'pending_review' : d.visibility;

  db.prepare(`
    INSERT INTO developer_portfolios (
      id, developer_profile_id, official_project_id, title, slug, short_description, detailed_description,
      cover_image, screenshots_json, category, tech_tags_json, languages_json, frameworks_json,
      role_contribution, start_date, completion_date, status, live_url, github_url, is_featured, visibility
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id, profile.id, d.official_project_id || null, d.title, slug, d.short_description, d.detailed_description,
    sanitizeUrl(d.cover_image), JSON.stringify(d.screenshots.map(sanitizeUrl).filter(Boolean)), d.category,
    JSON.stringify(d.tech_tags), JSON.stringify(d.languages), JSON.stringify(d.frameworks),
    d.role_contribution, d.start_date, d.completion_date, d.status, sanitizeUrl(d.live_url),
    sanitizeUrl(d.github_url), d.is_featured ? 1 : 0, visibility
  );

  if (visibility === 'pending_review') {
    const admins = db.prepare("SELECT id FROM users WHERE role IN ('super_admin', 'admin') AND status = 'active'").all() as { id: string }[];
    for (const admin of admins) {
      createNotification({
        userId: admin.id,
        title: 'Portfolio Entry Pending Review',
        message: `${req.user!.full_name} submitted "${d.title}" linked to an official project.`,
        type: 'moderation',
        link: '/dashboard/developers',
      });
    }
  }

  res.status(201).json({ id, visibility });
});

apiRouter.put('/developer/portfolio/:id', ...developerGuard, (req: AuthedRequest, res: Response) => {
  const profile = ensureDeveloperProfile(req.user!);
  const existing = db.prepare('SELECT * FROM developer_portfolios WHERE id = ? AND developer_profile_id = ?').get(req.params.id, profile.id) as any;
  if (!existing) {
    res.status(404).json({ error: 'Portfolio entry not found' });
    return;
  }

  const parsed = developerPortfolioSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid portfolio fields' });
    return;
  }
  const d = parsed.data;
  const visibility = d.official_project_id && d.visibility === 'public' && existing.visibility !== 'public' ? 'pending_review' : d.visibility;

  db.prepare(`
    UPDATE developer_portfolios SET
      official_project_id = ?, title = ?, short_description = ?, detailed_description = ?,
      cover_image = ?, screenshots_json = ?, category = ?, tech_tags_json = ?, languages_json = ?,
      frameworks_json = ?, role_contribution = ?, start_date = ?, completion_date = ?, status = ?,
      live_url = ?, github_url = ?, is_featured = ?, visibility = ?, updated_at = datetime('now')
    WHERE id = ? AND developer_profile_id = ?
  `).run(
    d.official_project_id || null, d.title, d.short_description, d.detailed_description,
    sanitizeUrl(d.cover_image), JSON.stringify(d.screenshots.map(sanitizeUrl).filter(Boolean)), d.category,
    JSON.stringify(d.tech_tags), JSON.stringify(d.languages), JSON.stringify(d.frameworks),
    d.role_contribution, d.start_date, d.completion_date, d.status, sanitizeUrl(d.live_url),
    sanitizeUrl(d.github_url), d.is_featured ? 1 : 0, visibility, existing.id, profile.id
  );

  res.json({ ok: true, visibility });
});

apiRouter.delete('/developer/portfolio/:id', ...developerGuard, (req: AuthedRequest, res: Response) => {
  const profile = ensureDeveloperProfile(req.user!);
  db.prepare('DELETE FROM developer_portfolios WHERE id = ? AND developer_profile_id = ?').run(req.params.id, profile.id);
  res.json({ ok: true });
});

// Developer Profile Editor
apiRouter.get('/developer/profile', ...developerGuard, (req: AuthedRequest, res: Response) => {
  const profile = ensureDeveloperProfile(req.user!);
  res.json({ profile });
});

apiRouter.put('/developer/profile', ...developerGuard, (req: AuthedRequest, res: Response) => {
  const profile = ensureDeveloperProfile(req.user!);
  const parsed = developerProfileSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid profile data' });
    return;
  }
  const d = parsed.data;
  const cleanUsername = slugify(d.username);
  const conflict = db.prepare('SELECT id FROM developer_profiles WHERE username = ? AND id != ?').get(cleanUsername, profile.id);
  if (conflict) {
    res.status(409).json({ error: 'That username is already taken' });
    return;
  }

  db.prepare("UPDATE users SET full_name = ?, avatar_url = ?, updated_at = datetime('now') WHERE id = ?").run(
    d.full_name, sanitizeUrl(d.avatar_url), req.user!.id
  );

  db.prepare(`
    UPDATE developer_profiles SET
      username = ?, full_name = ?, title = ?, short_bio = ?, extended_bio = ?, location = ?,
      email = ?, phone = ?, avatar_url = ?, cover_url = ?, availability_status = ?, specialization = ?,
      skills_json = ?, languages_json = ?, frameworks_json = ?, tools_json = ?, years_experience = ?,
      interests_json = ?, hobbies_json = ?, social_links_json = ?, website_links_json = ?,
      public_visible = ?, updated_at = datetime('now')
    WHERE id = ?
  `).run(
    cleanUsername, d.full_name, d.title, d.short_bio, d.extended_bio, d.location,
    d.email, d.phone, sanitizeUrl(d.avatar_url), sanitizeUrl(d.cover_url), d.availability_status,
    d.specialization, JSON.stringify(d.skills), JSON.stringify(d.languages), JSON.stringify(d.frameworks),
    JSON.stringify(d.tools), d.years_experience, JSON.stringify(d.interests), JSON.stringify(d.hobbies),
    JSON.stringify(d.social_links), JSON.stringify(d.website_links), d.public_visible ? 1 : 0, profile.id
  );

  res.json({ profile: formatDeveloperProfile(db.prepare('SELECT * FROM developer_profiles WHERE id = ?').get(profile.id)) });
});
