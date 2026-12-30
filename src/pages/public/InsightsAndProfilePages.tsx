import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, ExternalLink, Github, Globe, Linkedin, MapPin, Search, Share2 } from 'lucide-react';
import { toast } from 'sonner';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { SafeMediaImage, SeoHead } from '../../components/shared/Common';
import type { BlogCategoryItem, BlogPostItem, DeveloperPortfolioItem, DeveloperProfileItem } from '../../types';

export function TeamPage() {
  const [team, setTeam] = useState<DeveloperProfileItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/public/bootstrap')
      .then((r) => r.json())
      .then((d) => setTeam(d.team || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <PublicLayout>
      <SeoHead title="Engineering Team — CodaByte Technologies" description="Meet the software architects, Python engineers, and cybersecurity specialists at CodaByte Technologies." />
      <section className="py-16 lg:py-20 bg-white dark:bg-[#071426]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="max-w-2xl space-y-2">
            <p className="font-mono text-xs text-[#2563EB] dark:text-[#60A5FA]">Our People</p>
            <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#0B1D33] dark:text-white">
              The Minds Behind the Technology.
            </h1>
            <p className="text-base text-[#526477] dark:text-[#A8B8CC]">
              Explore public engineering profiles, technical specializations, and independent developer portfolios.
            </p>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-64 rounded-2xl bg-slate-200/60 dark:bg-[#0B1D33] animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {team.map((member) => (
                <Link
                  key={member.id}
                  to={`/developers/${member.username}`}
                  className="group rounded-2xl border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#0B1D33] p-6 hover:border-[#2563EB]/60 transition-colors flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center gap-4 mb-4">
                      <div className="w-16 h-16 rounded-xl overflow-hidden border border-slate-200 dark:border-blue-500/20 shrink-0">
                        <SafeMediaImage src={member.avatar_url} alt={member.full_name} className="w-full h-full object-cover" fallbackTitle={member.full_name} />
                      </div>
                      <div className="min-w-0">
                        <h2 className="font-display text-lg font-bold text-[#0B1D33] dark:text-white truncate">{member.full_name}</h2>
                        <p className="text-xs font-medium text-[#2563EB] dark:text-[#60A5FA] truncate">{member.title}</p>
                        {member.location && (
                          <p className="text-[11px] text-[#526477] dark:text-[#A8B8CC] flex items-center gap-1 mt-0.5">
                            <MapPin className="w-3 h-3" /> {member.location}
                          </p>
                        )}
                      </div>
                    </div>
                    <p className="text-sm text-[#526477] dark:text-[#A8B8CC] leading-relaxed mb-4">
                      {member.short_bio}
                    </p>
                  </div>
                  <div className="pt-4 border-t border-slate-200 dark:border-blue-500/15 flex items-center justify-between text-xs">
                    <span className="font-mono text-[#526477] dark:text-[#A8B8CC] truncate max-w-[200px]">
                      {member.skills.slice(0, 3).join(' · ')}
                    </span>
                    <span className="font-semibold text-[#2563EB] dark:text-[#60A5FA] whitespace-nowrap">
                      View Profile &rarr;
                    </span>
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

export function DeveloperPublicProfilePage() {
  const { username } = useParams();
  const [data, setData] = useState<{
    profile: DeveloperProfileItem;
    portfolios: DeveloperPortfolioItem[];
    officialProjects: any[];
  } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/public/developers/${username}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setData(d))
      .finally(() => setLoading(false));
  }, [username]);

  const profile = data?.profile;

  return (
    <PublicLayout>
      <SeoHead
        title={profile ? `${profile.full_name} — CodaByte Developer` : 'Developer Profile'}
        description={profile?.short_bio}
      />
      <section className="py-16 lg:py-20 bg-white dark:bg-[#071426]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link to="/team" className="inline-flex items-center gap-1.5 text-sm font-medium text-[#2563EB] dark:text-[#60A5FA] mb-8 hover:underline">
            <ArrowLeft className="w-4 h-4" />
            All Engineers
          </Link>

          {loading ? (
            <div className="h-80 rounded-2xl bg-slate-200/50 dark:bg-[#0B1D33] animate-pulse" />
          ) : !profile ? (
            <div className="p-10 rounded-2xl border border-slate-200 dark:border-blue-500/20 text-center">
              <h1 className="font-display text-2xl font-bold mb-2">Developer Profile Not Public or Not Found</h1>
              <Link to="/team" className="text-sm text-[#2563EB]">Browse Public Team</Link>
            </div>
          ) : (
            <div className="space-y-12">
              {/* Profile Hero */}
              <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#0B1D33]">
                {profile.cover_url && (
                  <div className="h-44 sm:h-56 overflow-hidden border-b border-slate-200 dark:border-blue-500/15">
                    <SafeMediaImage src={profile.cover_url} alt={profile.full_name} className="w-full h-full object-cover" fallbackTitle={profile.full_name} />
                  </div>
                )}
                <div className="p-6 sm:p-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-5">
                    <div className="w-24 h-24 rounded-2xl overflow-hidden border-2 border-white dark:border-[#071426] shrink-0">
                      <SafeMediaImage src={profile.avatar_url} alt={profile.full_name} className="w-full h-full object-cover" fallbackTitle={profile.full_name} />
                    </div>
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#526477] dark:text-[#A8B8CC]">
                        <span className="font-mono text-[#2563EB] dark:text-[#60A5FA]">@{profile.username}</span>
                        {profile.availability_status && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{profile.availability_status}</span>
                          </>
                        )}
                        {profile.is_demo && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>Sample Demonstration Profile</span>
                          </>
                        )}
                      </div>
                      <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0B1D33] dark:text-white">
                        {profile.full_name}
                      </h1>
                      <p className="text-sm font-medium text-[#526477] dark:text-[#A8B8CC]">
                        {profile.title} {profile.location ? `· ${profile.location}` : ''}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    {profile.social_links?.github && (
                      <a href={profile.social_links.github} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-blue-500/20 text-xs font-medium hover:border-[#2563EB]">
                        <Github className="w-4 h-4" /> GitHub
                      </a>
                    )}
                    {profile.social_links?.linkedin && (
                      <a href={profile.social_links.linkedin} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-blue-500/20 text-xs font-medium hover:border-[#2563EB]">
                        <Linkedin className="w-4 h-4" /> LinkedIn
                      </a>
                    )}
                    {profile.website_links?.portfolio && (
                      <a href={profile.website_links.portfolio} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-blue-500/20 text-xs font-medium hover:border-[#2563EB]">
                        <Globe className="w-4 h-4" /> Website
                      </a>
                    )}
                  </div>
                </div>
              </div>

              {/* Bio & Skills */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <div className="lg:col-span-7 space-y-4">
                  <h2 className="font-display text-xl font-bold">Biography</h2>
                  <p className="text-sm sm:text-base text-[#526477] dark:text-[#A8B8CC] leading-relaxed">
                    {profile.extended_bio || profile.short_bio}
                  </p>
                  {profile.hobbies.length > 0 && (
                    <div className="pt-3 border-t border-slate-200 dark:border-blue-500/15">
                      <p className="text-xs font-semibold mb-1">Interests &amp; Hobbies</p>
                      <p className="text-sm text-[#526477] dark:text-[#A8B8CC]">{profile.hobbies.join(' · ')}</p>
                    </div>
                  )}
                </div>

                <div className="lg:col-span-5 p-6 rounded-2xl border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#0B1D33] space-y-4">
                  <h2 className="font-display text-lg font-bold">Technical Stack &amp; Expertise</h2>
                  <div>
                    <p className="text-xs text-[#526477] dark:text-[#A8B8CC] mb-1">Core Skills</p>
                    <p className="text-sm font-medium">{profile.skills.join(' · ') || 'Full-Stack Engineering'}</p>
                  </div>
                  {profile.languages.length > 0 && (
                    <div>
                      <p className="text-xs text-[#526477] dark:text-[#A8B8CC] mb-1">Languages</p>
                      <p className="font-mono text-xs text-[#2563EB] dark:text-[#60A5FA]">{profile.languages.join(' · ')}</p>
                    </div>
                  )}
                  {profile.frameworks.length > 0 && (
                    <div>
                      <p className="text-xs text-[#526477] dark:text-[#A8B8CC] mb-1">Frameworks &amp; Tools</p>
                      <p className="font-mono text-xs text-[#526477] dark:text-[#A8B8CC]">{[...profile.frameworks, ...profile.tools].join(' · ')}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Developer Personal Portfolio */}
              <div className="space-y-6">
                <div>
                  <p className="font-mono text-xs text-[#2563EB] dark:text-[#60A5FA] mb-1">Personal Portfolio</p>
                  <h2 className="font-display text-2xl font-bold">Engineering Work &amp; Repositories</h2>
                </div>

                {data && data.portfolios.length === 0 ? (
                  <p className="text-sm text-[#526477] dark:text-[#A8B8CC]">No public portfolio entries published yet.</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {data?.portfolios.map((item) => (
                      <article
                        key={item.id}
                        className="rounded-2xl overflow-hidden border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#0B1D33] flex flex-col"
                      >
                        <div className="aspect-[16/9] overflow-hidden border-b border-slate-200 dark:border-blue-500/15">
                          <SafeMediaImage src={item.cover_image} alt={item.title} className="w-full h-full object-cover" fallbackTitle={item.title} />
                        </div>
                        <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                          <div className="space-y-2">
                            <div className="flex items-center gap-2 text-xs text-[#526477] dark:text-[#A8B8CC]">
                              <span className="font-medium text-[#2563EB] dark:text-[#60A5FA]">{item.category}</span>
                              {item.role_contribution && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span>{item.role_contribution}</span>
                                </>
                              )}
                            </div>
                            <h3 className="font-display text-lg font-bold">{item.title}</h3>
                            <p className="text-sm text-[#526477] dark:text-[#A8B8CC]">{item.short_description}</p>
                            <p className="font-mono text-xs text-[#526477] dark:text-[#A8B8CC] pt-1">
                              {item.tech_tags.join(' · ')}
                            </p>
                          </div>
                          <div className="flex items-center gap-4 pt-3 border-t border-slate-200 dark:border-blue-500/15 text-xs font-semibold">
                            {item.live_url && (
                              <a href={item.live_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[#2563EB] hover:underline">
                                Live Demo <ExternalLink className="w-3.5 h-3.5" />
                              </a>
                            )}
                            {item.github_url && (
                              <a href={item.github_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[#526477] dark:text-[#A8B8CC] hover:text-[#0B1D33] dark:hover:text-white">
                                Repository <ArrowUpRight className="w-3.5 h-3.5" />
                              </a>
                            )}
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>

              {/* Associated Official CodaByte Projects */}
              {data && data.officialProjects.length > 0 && (
                <div className="pt-8 border-t border-slate-200 dark:border-blue-500/15 space-y-4">
                  <h2 className="font-display text-xl font-bold">CodaByte Platform Contributions</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {data.officialProjects.map((op) => (
                      <Link key={op.id} to={`/projects/${op.slug}`} className="p-5 rounded-xl border border-slate-200 dark:border-blue-500/15 hover:border-[#2563EB]">
                        <p className="text-xs text-[#2563EB] dark:text-[#60A5FA]">{op.contribution_role}</p>
                        <p className="font-display text-base font-bold mt-1">{op.title}</p>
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

export function InsightsPage() {
  const [posts, setPosts] = useState<BlogPostItem[]>([]);
  const [categories, setCategories] = useState<BlogCategoryItem[]>([]);
  const [activeCat, setActiveCat] = useState('all');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (activeCat !== 'all') params.set('category', activeCat);
    if (query.trim()) params.set('q', query.trim());

    fetch(`/api/public/blogs?${params.toString()}`)
      .then((r) => r.json())
      .then((d) => {
        setPosts(d.posts || []);
        setCategories(d.categories || []);
      })
      .finally(() => setLoading(false));
  }, [activeCat, query]);

  return (
    <PublicLayout>
      <SeoHead title="Insights & Technical Articles — CodaByte Technologies" description="Engineering deep dives on software architecture, cybersecurity, Python automation, and developer education." />
      <section className="py-16 lg:py-20 bg-white dark:bg-[#071426]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <p className="font-mono text-xs text-[#2563EB] dark:text-[#60A5FA]">Technical Journal</p>
              <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight">
                Insights, Ideas &amp; Technical Knowledge.
              </h1>
            </div>

            <div className="relative w-full lg:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search articles..."
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#0B1D33] text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#F5F8FC] dark:bg-[#0B1D33] border border-slate-200 dark:border-blue-500/15 w-fit">
            <button
              type="button"
              onClick={() => setActiveCat('all')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium ${activeCat === 'all' ? 'bg-[#2563EB] text-white' : 'text-[#526477] dark:text-[#A8B8CC]'}`}
            >
              All Topics
            </button>
            {categories.map((cat) => (
              <button
                key={cat.slug}
                type="button"
                onClick={() => setActiveCat(cat.slug)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium ${activeCat === cat.slug ? 'bg-[#2563EB] text-white' : 'text-[#526477] dark:text-[#A8B8CC]'}`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-72 rounded-2xl bg-slate-200/60 dark:bg-[#0B1D33] animate-pulse" />
              ))}
            </div>
          ) : posts.length === 0 ? (
            <div className="p-10 rounded-2xl border border-slate-200 dark:border-blue-500/20 text-center text-sm text-[#526477] dark:text-[#A8B8CC]">
              No matching articles found.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {posts.map((post) => (
                <Link
                  key={post.id}
                  to={`/insights/${post.slug}`}
                  className="group rounded-2xl overflow-hidden border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#0B1D33] flex flex-col"
                >
                  <div className="aspect-[4/3] overflow-hidden border-b border-slate-200 dark:border-blue-500/15">
                    <SafeMediaImage src={post.cover_image} alt={post.title} className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300" fallbackTitle={post.title} />
                  </div>
                  <div className="p-6 flex-1 flex flex-col justify-between space-y-3">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-xs text-[#526477] dark:text-[#A8B8CC]">
                        <span className="font-medium text-[#2563EB] dark:text-[#60A5FA]">{post.category_slug}</span>
                        <span aria-hidden="true">·</span>
                        <span>{post.reading_time}</span>
                      </div>
                      <h2 className="font-display text-lg font-bold group-hover:text-[#2563EB] dark:group-hover:text-[#60A5FA]">{post.title}</h2>
                      <p className="text-sm text-[#526477] dark:text-[#A8B8CC] line-clamp-2">{post.excerpt}</p>
                    </div>
                    <div className="pt-3 border-t border-slate-200 dark:border-blue-500/15 flex items-center justify-between text-xs text-[#526477] dark:text-[#A8B8CC]">
                      <span>{post.author_name}</span>
                      <span className="font-mono tabular-nums">{post.published_at.slice(0, 10)}</span>
                    </div>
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

export function InsightDetailPage() {
  const { slug } = useParams();
  const [payload, setPayload] = useState<{ post: BlogPostItem; related: BlogPostItem[] } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/public/blogs/${slug}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setPayload(d))
      .finally(() => setLoading(false));
  }, [slug]);

  const post = payload?.post;

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.href);
    toast.success('Article link copied to clipboard.');
  };

  return (
    <PublicLayout>
      <SeoHead
        title={post ? `${post.seo_title || post.title}` : 'Article — CodaByte'}
        description={post?.seo_description || post?.excerpt}
        jsonLd={
          post
            ? {
                '@context': 'https://schema.org',
                '@type': 'Article',
                headline: post.title,
                author: { '@type': 'Person', name: post.author_name },
                datePublished: post.published_at,
              }
            : undefined
        }
      />
      <section className="py-16 lg:py-20 bg-white dark:bg-[#071426]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link to="/insights" className="inline-flex items-center gap-1.5 text-sm font-medium text-[#2563EB] dark:text-[#60A5FA] mb-8 hover:underline">
            <ArrowLeft className="w-4 h-4" />
            All Articles
          </Link>

          {loading ? (
            <div className="h-80 rounded-2xl bg-slate-200/50 dark:bg-[#0B1D33] animate-pulse" />
          ) : !post ? (
            <div className="p-10 rounded-2xl border border-slate-200 dark:border-blue-500/20 text-center">
              <h1 className="font-display text-2xl font-bold mb-2">Article Not Found</h1>
              <Link to="/insights" className="text-sm text-[#2563EB]">Return to Insights</Link>
            </div>
          ) : (
            <article className="space-y-8">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-2 text-xs text-[#526477] dark:text-[#A8B8CC]">
                    <span className="font-medium text-[#2563EB] dark:text-[#60A5FA]">{post.category_slug}</span>
                    <span aria-hidden="true">·</span>
                    <span>{post.reading_time}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{post.published_at.slice(0, 10)}</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleShare}
                    className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg border border-slate-200 dark:border-blue-500/20 hover:border-[#2563EB]"
                  >
                    <Share2 className="w-3.5 h-3.5" /> Share
                  </button>
                </div>

                <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#0B1D33] dark:text-white">
                  {post.title}
                </h1>
                <p className="text-sm text-[#526477] dark:text-[#A8B8CC]">By {post.author_name}</p>
              </div>

              {post.cover_image && (
                <div className="aspect-[16/9] rounded-2xl overflow-hidden border border-slate-200 dark:border-blue-500/20">
                  <SafeMediaImage src={post.cover_image} alt={post.title} className="w-full h-full object-cover" fallbackTitle={post.title} />
                </div>
              )}

              <div className="space-y-4 text-base text-[#0B1D33] dark:text-slate-200 leading-relaxed whitespace-pre-line">
                {post.content}
              </div>

              {payload && payload.related.length > 0 && (
                <div className="pt-10 border-t border-slate-200 dark:border-blue-500/15">
                  <h2 className="font-display text-xl font-bold mb-4">Related Technical Reading</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {payload.related.map((rel) => (
                      <Link key={rel.id} to={`/insights/${rel.slug}`} className="p-4 rounded-xl border border-slate-200 dark:border-blue-500/15 hover:border-[#2563EB]">
                        <p className="text-xs text-[#2563EB] dark:text-[#60A5FA] mb-1">{rel.category_slug}</p>
                        <p className="font-display text-sm font-bold">{rel.title}</p>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </article>
          )}
        </div>
      </section>
    </PublicLayout>
  );
}
