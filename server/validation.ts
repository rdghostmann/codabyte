import { z } from 'zod';

export const bootstrapAdminSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(180),
  password: z.string().min(8).max(128),
  bootstrapSecret: z.string().optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

export const registerSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(180),
  password: z.string().min(8).max(128),
  role: z.enum(['investor', 'developer']),
  organization: z.string().trim().max(160).optional().default(''),
  title: z.string().trim().max(160).optional().default(''),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8).max(128),
});

export const acceptInviteSchema = z.object({
  token: z.string().trim().min(6),
  fullName: z.string().trim().min(2).max(120),
  password: z.string().min(8).max(128),
});

export const inquirySchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(180),
  phone: z.string().trim().max(40).optional().default(''),
  serviceInterest: z.string().trim().min(2).max(120),
  budget: z.string().trim().max(80).optional().default(''),
  message: z.string().trim().min(10).max(4000),
  website: z.string().optional().default(''), // honeypot field
});

export const projectSchema = z.object({
  title: z.string().trim().min(2).max(180),
  slug: z.string().trim().min(2).max(180).optional(),
  short_description: z.string().trim().min(5).max(500),
  overview: z.string().optional().default(''),
  vision_objectives: z.string().optional().default(''),
  problem_statement: z.string().optional().default(''),
  proposed_solution: z.string().optional().default(''),
  implementation_details: z.string().optional().default(''),
  results_outcomes: z.string().optional().default(''),
  category: z.string().trim().min(2).max(100),
  status: z.enum(['Proposed', 'Planning', 'In Progress', 'Under Review', 'Completed', 'On Hold', 'Cancelled', 'Archived']),
  stage: z.string().optional().default('Architecture'),
  technologies: z.array(z.string()).optional().default([]),
  cover_image: z.string().optional().default(''),
  gallery: z.array(z.string()).optional().default([]),
  live_url: z.string().optional().default(''),
  repo_url: z.string().optional().default(''),
  is_featured: z.boolean().optional().default(false),
  is_published: z.boolean().optional().default(true),
  is_demo: z.boolean().optional().default(false),
  display_order: z.number().int().optional().default(0),
  start_date: z.string().optional().default(''),
  target_end_date: z.string().optional().default(''),
  actual_end_date: z.string().optional().default(''),
  seo_title: z.string().optional().default(''),
  seo_description: z.string().optional().default(''),
});

export const milestoneSchema = z.object({
  title: z.string().trim().min(2).max(180),
  description: z.string().optional().default(''),
  target_date: z.string().optional().default(''),
  actual_date: z.string().optional().default(''),
  status: z.enum(['Not Started', 'In Progress', 'Awaiting Review', 'Completed', 'Delayed']),
  completion_notes: z.string().optional().default(''),
  approval_status: z.enum(['pending', 'approved', 'rejected']).optional().default('pending'),
  display_order: z.number().int().optional().default(0),
});

export const projectUpdateSchema = z.object({
  title: z.string().trim().min(2).max(180),
  summary: z.string().trim().min(5).max(5000),
  challenges_blockers: z.string().optional().default(''),
  screenshots: z.array(z.string()).optional().default([]),
  investor_visible: z.boolean().optional().default(false),
});

export const deliverableSchema = z.object({
  milestone_id: z.string().optional().nullable(),
  title: z.string().trim().min(2).max(180),
  description: z.string().optional().default(''),
  file_url: z.string().optional().default(''),
  doc_type: z.string().optional().default('Technical Report'),
  investor_visible: z.boolean().optional().default(false),
});

export const discussionSchema = z.object({
  channel: z.enum(['investor', 'internal']).default('investor'),
  message: z.string().trim().min(1).max(3000),
});

export const developerProfileSchema = z.object({
  full_name: z.string().trim().min(2).max(120),
  username: z.string().trim().min(2).max(60).regex(/^[a-z0-9-]+$/i, 'Username can only contain letters, numbers, and hyphens'),
  title: z.string().trim().max(160).optional().default(''),
  short_bio: z.string().max(400).optional().default(''),
  extended_bio: z.string().max(4000).optional().default(''),
  location: z.string().max(120).optional().default(''),
  email: z.string().max(180).optional().default(''),
  phone: z.string().max(40).optional().default(''),
  avatar_url: z.string().optional().default(''),
  cover_url: z.string().optional().default(''),
  availability_status: z.string().max(100).optional().default('Available'),
  specialization: z.string().max(160).optional().default(''),
  skills: z.array(z.string()).optional().default([]),
  languages: z.array(z.string()).optional().default([]),
  frameworks: z.array(z.string()).optional().default([]),
  tools: z.array(z.string()).optional().default([]),
  years_experience: z.number().int().min(0).max(60).optional().default(0),
  interests: z.array(z.string()).optional().default([]),
  hobbies: z.array(z.string()).optional().default([]),
  social_links: z.record(z.string(), z.string()).optional().default({}),
  website_links: z.record(z.string(), z.string()).optional().default({}),
  public_visible: z.boolean().optional().default(true),
});

export const developerPortfolioSchema = z.object({
  official_project_id: z.string().optional().nullable(),
  title: z.string().trim().min(2).max(180),
  slug: z.string().trim().min(2).max(180).optional(),
  short_description: z.string().trim().min(5).max(500),
  detailed_description: z.string().optional().default(''),
  cover_image: z.string().optional().default(''),
  screenshots: z.array(z.string()).optional().default([]),
  category: z.string().trim().min(2).max(100),
  tech_tags: z.array(z.string()).optional().default([]),
  languages: z.array(z.string()).optional().default([]),
  frameworks: z.array(z.string()).optional().default([]),
  role_contribution: z.string().optional().default(''),
  start_date: z.string().optional().default(''),
  completion_date: z.string().optional().default(''),
  status: z.string().optional().default('Completed'),
  live_url: z.string().optional().default(''),
  github_url: z.string().optional().default(''),
  is_featured: z.boolean().optional().default(false),
  visibility: z.enum(['private', 'pending_review', 'public']).optional().default('private'),
});

export const blogPostSchema = z.object({
  title: z.string().trim().min(2).max(200),
  slug: z.string().trim().min(2).max(200).optional(),
  excerpt: z.string().trim().min(5).max(600),
  content: z.string().trim().min(10),
  cover_image: z.string().optional().default(''),
  category_slug: z.string().trim().min(2),
  tags: z.array(z.string()).optional().default([]),
  author_name: z.string().trim().min(2).max(120),
  status: z.enum(['Draft', 'Scheduled', 'Published', 'Archived']),
  reading_time: z.string().optional().default('5 min read'),
  seo_title: z.string().optional().default(''),
  seo_description: z.string().optional().default(''),
  published_at: z.string().optional(),
});

export const serviceSchema = z.object({
  title: z.string().trim().min(2).max(160),
  slug: z.string().trim().min(2).max(160).optional(),
  short_description: z.string().trim().min(5).max(500),
  overview: z.string().optional().default(''),
  problems_solved: z.array(z.string()).optional().default([]),
  capabilities: z.array(z.string()).optional().default([]),
  benefits: z.array(z.string()).optional().default([]),
  process_steps: z.array(z.object({ step: z.string(), title: z.string(), detail: z.string() })).optional().default([]),
  faqs: z.array(z.object({ q: z.string(), a: z.string() })).optional().default([]),
  icon_name: z.string().optional().default('Code2'),
  cover_image: z.string().optional().default(''),
  is_published: z.boolean().optional().default(true),
  display_order: z.number().int().optional().default(0),
});

export const testimonialSchema = z.object({
  client_name: z.string().trim().min(2).max(120),
  client_role: z.string().trim().min(2).max(160),
  company: z.string().trim().min(2).max(160),
  avatar_url: z.string().optional().default(''),
  content: z.string().trim().min(10).max(1500),
  project_id: z.string().optional().nullable(),
  is_demo: z.boolean().optional().default(false),
  status: z.enum(['pending', 'approved', 'rejected']).optional().default('approved'),
  is_featured: z.boolean().optional().default(true),
  display_order: z.number().int().optional().default(0),
});

export const siteSettingsSchema = z.object({
  company_name: z.string().trim().min(2).max(160),
  tagline: z.string().trim().min(2).max(200),
  positioning: z.string().trim().min(5).max(500),
  description: z.string().trim().min(5).max(1000),
  email: z.string().trim().email(),
  whatsapp: z.string().trim().min(6).max(40),
  address: z.string().max(240).optional().default(''),
  social_links: z.record(z.string(), z.string()).optional().default({}),
  seo_title: z.string().max(200).optional().default(''),
  seo_description: z.string().max(400).optional().default(''),
  hero_headline: z.string().min(5).max(300),
  hero_subtext: z.string().min(5).max(600),
});

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || `item-${Date.now()}`;
}
