export type UserRole = 'super_admin' | 'admin' | 'investor' | 'developer' | 'team_member';

export interface AuthUser {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  status: 'active' | 'pending' | 'suspended' | 'deactivated';
  avatar_url: string;
}

export interface SiteSettings {
  company_name: string;
  tagline: string;
  positioning: string;
  description: string;
  email: string;
  whatsapp: string;
  address: string;
  social_links: Record<string, string>;
  seo_title: string;
  seo_description: string;
  hero_headline: string;
  hero_subtext: string;
}

export interface ServiceItem {
  id: string;
  slug: string;
  title: string;
  short_description: string;
  overview: string;
  problems_solved: string[];
  capabilities: string[];
  benefits: string[];
  process_steps: { step: string; title: string; detail: string }[];
  faqs: { q: string; a: string }[];
  icon_name: string;
  cover_image: string;
  is_published: boolean;
  display_order: number;
}

export interface ProjectItem {
  id: string;
  slug: string;
  title: string;
  short_description: string;
  overview: string;
  vision_objectives: string;
  problem_statement: string;
  proposed_solution: string;
  implementation_details: string;
  results_outcomes: string;
  category: string;
  status: string;
  stage: string;
  technologies: string[];
  cover_image: string;
  gallery: string[];
  live_url: string;
  repo_url: string;
  is_featured: boolean;
  is_published: boolean;
  is_demo: boolean;
  display_order: number;
  start_date: string;
  target_end_date: string;
  actual_end_date: string;
  seo_title: string;
  seo_description: string;
  verified_progress: number;
  milestone_total: number;
  milestone_completed: number;
  contribution_role?: string;
  access_level?: string;
  updated_at?: string;
}

export interface MilestoneItem {
  id: string;
  project_id: string;
  project_title?: string;
  title: string;
  description: string;
  target_date: string;
  actual_date: string;
  status: 'Not Started' | 'In Progress' | 'Awaiting Review' | 'Completed' | 'Delayed';
  completion_notes: string;
  approval_status: 'pending' | 'approved' | 'rejected';
  approved_by: string;
  display_order: number;
}

export interface ProjectUpdateItem {
  id: string;
  project_id: string;
  project_title?: string;
  author_name: string;
  title: string;
  summary: string;
  challenges_blockers: string;
  screenshots: string[];
  investor_visible: boolean;
  approval_status: 'pending' | 'approved';
  approved_by: string;
  created_at: string;
}

export interface DeliverableItem {
  id: string;
  project_id: string;
  project_title?: string;
  milestone_id?: string | null;
  submitter_name: string;
  title: string;
  description: string;
  file_url: string;
  doc_type: string;
  investor_visible: boolean;
  approval_status: 'pending' | 'approved' | 'changes_requested';
  reviewed_by: string;
  review_notes: string;
  created_at: string;
}

export interface DiscussionItem {
  id: string;
  project_id: string;
  project_title?: string;
  author_name: string;
  author_role: string;
  channel: 'investor' | 'internal';
  message: string;
  created_at: string;
}

export interface DeveloperProfileItem {
  id: string;
  user_id?: string | null;
  username: string;
  full_name: string;
  title: string;
  short_bio: string;
  extended_bio: string;
  location: string;
  email: string;
  phone: string;
  avatar_url: string;
  cover_url: string;
  availability_status: string;
  specialization: string;
  skills: string[];
  languages: string[];
  frameworks: string[];
  tools: string[];
  years_experience: number;
  interests: string[];
  hobbies: string[];
  social_links: Record<string, string>;
  website_links: Record<string, string>;
  public_visible: boolean;
  featured: boolean;
  is_demo: boolean;
  display_order: number;
  completion_pct: number;
}

export interface DeveloperPortfolioItem {
  id: string;
  developer_profile_id: string;
  developer_name?: string;
  developer_username?: string;
  official_project_id?: string | null;
  official_project_title?: string;
  title: string;
  slug: string;
  short_description: string;
  detailed_description: string;
  cover_image: string;
  screenshots: string[];
  category: string;
  tech_tags: string[];
  languages: string[];
  frameworks: string[];
  role_contribution: string;
  start_date: string;
  completion_date: string;
  status: string;
  live_url: string;
  github_url: string;
  is_featured: boolean;
  visibility: 'private' | 'pending_review' | 'public';
  moderation_notes: string;
  created_at: string;
}

export interface BlogPostItem {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  cover_image: string;
  category_slug: string;
  tags: string[];
  author_name: string;
  status: 'Draft' | 'Scheduled' | 'Published' | 'Archived';
  reading_time: string;
  seo_title: string;
  seo_description: string;
  published_at: string;
}

export interface BlogCategoryItem {
  id: string;
  name: string;
  slug: string;
  description: string;
}

export interface TestimonialItem {
  id: string;
  client_name: string;
  client_role: string;
  company: string;
  avatar_url: string;
  content: string;
  project_id?: string | null;
  is_demo: boolean;
  status: 'pending' | 'approved' | 'rejected';
  is_featured: boolean;
  display_order: number;
}

export interface InquiryItem {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  service_interest: string;
  budget: string;
  message: string;
  status: 'New' | 'Contacted' | 'In Discussion' | 'Converted' | 'Closed';
  internal_notes: string;
  is_read: boolean;
  created_at: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: string;
  link: string;
  is_read: number;
  created_at: string;
}

export interface ActivityLogItem {
  id: string;
  actor_user_id?: string;
  actor_name: string;
  action: string;
  resource_type: string;
  resource_id: string;
  details: string;
  created_at: string;
}
