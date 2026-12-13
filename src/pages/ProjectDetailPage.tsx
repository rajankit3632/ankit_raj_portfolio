import { ArrowLeft, CheckCircle2, ExternalLink, Github } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Footer } from '../components/Footer';
import { Navbar } from '../components/Navbar';
import { ProjectVisual } from '../components/ProjectVisual';
import { usePortfolio } from '../hooks/usePortfolio';
import { portfolioApi } from '../services/api';
import type { ProjectItem } from '../types/portfolio';

export function ProjectDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { data: portfolio } = usePortfolio();
  const [project, setProject] = useState<ProjectItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0 });
    if (!slug) return;
    let active = true;
    setLoading(true);
    setError(null);

    portfolioApi
      .getProjectBySlug(slug)
      .then((res) => {
        if (active) setProject(res.project);
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Project not found.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug]);

  const otherProjects =
    portfolio?.projects.filter((p) => p.slug !== slug).slice(0, 2) || [];

  return (
    <div className="relative isolate min-h-screen bg-background text-ink">
      <div
        aria-hidden="true"
        className="portfolio-bg-image pointer-events-none fixed inset-0 -z-20"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 bg-background/40"
      />
      {portfolio && <Navbar profile={portfolio.profile} />}

      <main className="mx-auto max-w-5xl px-5 py-12 sm:px-8 sm:py-16">
        <Link
          to="/#projects"
          className="inline-flex items-center gap-2 text-sm font-medium text-ink/75 hover:text-primary transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Projects</span>
        </Link>

        {loading ? (
          <div className="mt-8 space-y-6">
            <div className="h-10 w-64 animate-pulse rounded bg-[#E2E8F0]" />
            <div className="h-72 w-full animate-pulse rounded-[16px] bg-[#E2E8F0]" />
            <div className="h-32 w-full animate-pulse rounded bg-[#E2E8F0]" />
          </div>
        ) : error || !project ? (
          <div className="mt-10 rounded-[16px] border border-[#E2E8F0] bg-surface p-12 text-center">
            <h1 className="font-display text-2xl font-bold text-ink">
              Project not found
            </h1>
            <p className="mt-2 text-sm text-[#526077]">
              {error || 'The requested project does not exist or may have been moved.'}
            </p>
            <Link
              to="/"
              className="mt-6 inline-flex h-11 items-center gap-2 rounded-[10px] bg-primary px-5 text-sm font-medium text-white hover:bg-primary-hover"
            >
              Return to Portfolio
            </Link>
          </div>
        ) : (
          <article className="mt-8">
            <div className="flex flex-col justify-between gap-6 border-b border-[#E2E8F0] pb-8 md:flex-row md:items-end">
              <div>
                <p className="text-sm font-semibold text-primary">{project.category}</p>
                <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                  {project.title}
                </h1>
                <p className="mt-3 max-w-[64ch] text-base leading-relaxed text-[#526077]">
                  {project.shortDescription}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-11 items-center gap-2 rounded-[10px] bg-primary px-5 text-sm font-medium text-white hover:bg-primary-hover shadow-[0_6px_18px_rgb(108,99,255,0.22)] transition-all duration-150 hover:-translate-y-[1px] whitespace-nowrap shrink-0"
                  >
                    <ExternalLink className="h-4 w-4" />
                    <span>Live Demo</span>
                  </a>
                )}
                {project.githubUrl && (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-11 items-center gap-2 rounded-[10px] bg-secondary px-5 text-sm font-semibold text-ink hover:bg-secondary-hover transition-all duration-150 hover:-translate-y-[1px] whitespace-nowrap shrink-0"
                  >
                    <Github className="h-4 w-4 text-ink" />
                    <span>View Source</span>
                  </a>
                )}
              </div>
            </div>

            {/* Project Visual / Screenshot */}
            <div className="mt-8 overflow-hidden rounded-[16px] border border-[#E2E8F0] bg-surface shadow-[0_8px_28px_rgb(23,32,51,0.04)]">
              <ProjectVisual project={project} aspect="hero" />
            </div>

            {/* Overview & Features Grid */}
            <div className="mt-10 grid gap-10 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <div className="rounded-[14px] border border-[#E2E8F0] bg-surface/95 p-6">
                  <h2 className="font-display text-xl font-bold text-ink">Overview</h2>
                  <p className="mt-3 text-[15.5px] leading-[1.75] text-ink/80">
                    {project.fullDescription}
                  </p>
                </div>

                {project.features.length > 0 && (
                  <div className="mt-8">
                    <h2 className="font-display text-xl font-bold text-ink">
                      Key Features &amp; Scope
                    </h2>
                    <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                      {project.features.map((feature) => (
                        <li
                          key={feature}
                          className="flex items-start gap-2.5 rounded-[10px] border border-[#E2E8F0] bg-surface/95 px-4 py-3 text-sm text-ink/80"
                        >
                          <CheckCircle2 className="mt-0.5 h-4 w-4 text-primary shrink-0" />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <aside className="lg:col-span-5">
                <div className="rounded-[14px] border border-[#E2E8F0] bg-surface/95 p-6">
                  <h2 className="font-display text-base font-bold text-ink">
                    Project Summary
                  </h2>
                  <dl className="mt-4 space-y-4 text-sm">
                    <div className="border-b border-[#F1F5F9] pb-3">
                      <dt className="text-xs text-[#526077]">Category</dt>
                      <dd className="mt-1 font-medium text-ink">{project.category}</dd>
                    </div>

                    {project.technologies.length > 0 && (
                      <div className="border-b border-[#F1F5F9] pb-3">
                        <dt className="text-xs text-[#526077]">Technologies &amp; Integrations</dt>
                        <dd className="mt-1.5 leading-relaxed text-ink/80">
                          {project.technologies.join(' · ')}
                        </dd>
                      </div>
                    )}

                    {project.liveUrl && (
                      <div className="border-b border-[#F1F5F9] pb-3">
                        <dt className="text-xs text-[#526077]">Live Deployment</dt>
                        <dd className="mt-1 break-all">
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-mono text-xs text-primary hover:underline"
                          >
                            {project.liveUrl}
                          </a>
                        </dd>
                      </div>
                    )}

                    {project.githubUrl && (
                      <div>
                        <dt className="text-xs text-[#526077]">GitHub Repository</dt>
                        <dd className="mt-1 break-all">
                          <a
                            href={project.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-mono text-xs text-primary hover:underline"
                          >
                            {project.githubUrl}
                          </a>
                        </dd>
                      </div>
                    )}
                  </dl>
                </div>
              </aside>
            </div>

            {otherProjects.length > 0 && (
              <div className="mt-16 border-t border-[#E2E8F0] pt-10">
                <h2 className="font-display text-lg font-bold text-ink">More Projects</h2>
                <div className="mt-5 grid gap-5 sm:grid-cols-2">
                  {otherProjects.map((item) => (
                    <Link
                      key={item.id}
                      to={`/projects/${item.slug}`}
                      className="rounded-[12px] border border-[#E2E8F0] bg-surface/95 p-5 hover:border-primary/40 transition-colors"
                    >
                      <p className="text-xs font-medium text-accent">{item.category}</p>
                      <p className="mt-1 font-display text-base font-bold text-ink">
                        {item.title}
                      </p>
                      <p className="mt-1.5 text-sm text-[#526077] line-clamp-2">
                        {item.shortDescription}
                      </p>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </article>
        )}
      </main>

      {portfolio && <Footer profile={portfolio.profile} />}
    </div>
  );
}
