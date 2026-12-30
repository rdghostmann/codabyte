import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { Request, Response, NextFunction } from 'express';
import { db, uid } from './db.ts';

// Ephemeral fallback avoids hardcoding secrets while preserving server-side signing.
const JWT_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
export const SESSION_COOKIE_NAME = 'CodaByte_session';

export type UserRole = 'super_admin' | 'admin' | 'investor' | 'developer' | 'team_member';

export interface AuthUser {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  status: string;
  avatar_url: string;
}

export interface AuthedRequest extends Request {
  user?: AuthUser;
}

export function hashPassword(password: string): string {
  return bcrypt.hashSync(password, 10);
}

export function verifyPassword(password: string, hash: string): boolean {
  return bcrypt.compareSync(password, hash);
}

export function signSessionToken(user: AuthUser): string {
  return jwt.sign(
    { sub: user.id, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

export function verifySessionToken(token: string): { sub: string; email: string; role: UserRole } | null {
  try {
    return jwt.verify(token, JWT_SECRET) as { sub: string; email: string; role: UserRole };
  } catch {
    return null;
  }
}

export function setSessionCookie(res: Response, token: string): void {
  res.cookie(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: true,
    sameSite: 'none',
    partitioned: true,
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  });
}

export function clearSessionCookie(res: Response): void {
  res.clearCookie(SESSION_COOKIE_NAME, {
    httpOnly: true,
    secure: true,
    sameSite: 'none',
    partitioned: true,
    path: '/',
  });
}

function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  if (!cookieHeader) return {};
  const result: Record<string, string> = {};
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx > 0) {
      const k = part.slice(0, idx).trim();
      const v = part.slice(idx + 1).trim();
      result[k] = decodeURIComponent(v);
    }
  }
  return result;
}

function verifyMutationCsrf(req: Request): boolean {
  const method = req.method.toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') return true;
  if (req.headers.authorization?.startsWith('Bearer ')) return true;
  if (req.headers['x-requested-with'] === 'XMLHttpRequest') return true;
  const origin = req.headers.origin;
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  if (origin && host) {
    try {
      const originHost = new URL(origin).host;
      if (originHost === host) return true;
    } catch {
      return false;
    }
  }
  return false;
}

export function requireAuth(req: AuthedRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  let token = '';
  let usedCookie = false;

  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.slice(7).trim();
  } else {
    const cookies = parseCookies(req.headers.cookie);
    if (cookies[SESSION_COOKIE_NAME]) {
      token = cookies[SESSION_COOKIE_NAME];
      usedCookie = true;
    }
  }

  if (!token) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }

  if (usedCookie && !verifyMutationCsrf(req)) {
    res.status(403).json({ error: 'Cross-site request verification failed' });
    return;
  }

  const payload = verifySessionToken(token);
  if (!payload) {
    res.status(401).json({ error: 'Invalid or expired session' });
    return;
  }

  const user = db.prepare(
    'SELECT id, email, full_name, role, status, avatar_url FROM users WHERE id = ?'
  ).get(payload.sub) as AuthUser | undefined;

  if (!user || user.status !== 'active') {
    res.status(403).json({ error: 'Account is inactive or pending approval' });
    return;
  }

  req.user = user;
  next();
}

export function requireRole(...roles: UserRole[]) {
  return (req: AuthedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }
    if (!roles.includes(req.user.role)) {
      res.status(403).json({ error: 'Insufficient permissions for this resource' });
      return;
    }
    next();
  };
}

export function logActivity(params: {
  actorUserId?: string;
  actorName: string;
  action: string;
  resourceType: string;
  resourceId?: string;
  details?: string;
  ipAddress?: string;
}): void {
  db.prepare(`
    INSERT INTO activity_logs (id, actor_user_id, actor_name, action, resource_type, resource_id, details, ip_address)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    uid('log'),
    params.actorUserId || null,
    params.actorName,
    params.action,
    params.resourceType,
    params.resourceId || '',
    params.details || '',
    params.ipAddress || ''
  );
}

export function createNotification(params: {
  userId: string;
  title: string;
  message: string;
  type?: string;
  link?: string;
}): void {
  db.prepare(`
    INSERT INTO notifications (id, user_id, title, message, type, link)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(uid('ntf'), params.userId, params.title, params.message, params.type || 'info', params.link || '');
}

const rateBuckets = new Map<string, { count: number; resetAt: number }>();

export function rateLimit(maxRequests: number, windowMs: number) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const key = `${req.ip || 'unknown'}:${req.path}`;
    const now = Date.now();
    const bucket = rateBuckets.get(key);
    if (!bucket || bucket.resetAt <= now) {
      rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
      next();
      return;
    }
    if (bucket.count >= maxRequests) {
      res.status(429).json({ error: 'Too many requests. Please wait a moment and try again.' });
      return;
    }
    bucket.count += 1;
    next();
  };
}

export function canAccessProjectAsInvestor(userId: string, projectId: string): {
  allowed: boolean;
  accessLevel?: 'read_only' | 'download';
} {
  const row = db.prepare(`
    SELECT access_level, expires_at, status
    FROM project_investor_access
    WHERE project_id = ? AND investor_user_id = ? AND status = 'active'
  `).get(projectId, userId) as { access_level: 'read_only' | 'download'; expires_at: string; status: string } | undefined;

  if (!row) return { allowed: false };
  if (row.expires_at) {
    const exp = new Date(row.expires_at).getTime();
    if (!Number.isNaN(exp) && exp < Date.now()) {
      return { allowed: false };
    }
  }
  return { allowed: true, accessLevel: row.access_level };
}

export function canAccessProjectAsDeveloper(userId: string, projectId: string): {
  allowed: boolean;
  accessLevel?: string;
} {
  const row = db.prepare(`
    SELECT access_level, status
    FROM project_assignments
    WHERE project_id = ? AND developer_user_id = ? AND status != 'removed'
  `).get(projectId, userId) as { access_level: string; status: string } | undefined;

  if (!row) return { allowed: false };
  return { allowed: true, accessLevel: row.access_level };
}
