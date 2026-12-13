import { ProjectCoverflowCarousel } from '../components/projects/ProjectCoverflowCarousel';
import type { ProjectItem } from '../types/portfolio';

interface ProjectsSectionProps {
  projects: ProjectItem[];
}

export function ProjectsSection({ projects }: ProjectsSectionProps) {
  return (
    <section id="projects" className="border-b border-[#E2E8F0]/70 py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <h2 className="font-display text-3xl font-bold tracking-tight text-ink">
          Featured Projects
        </h2>

        {projects.length === 0 ? (
          <div className="mt-10 rounded-[14px] border border-[#E2E8F0] bg-surface/95 p-12 text-center">
            <p className="text-sm text-[#526077]">No projects found yet.</p>
          </div>
        ) : (
          <ProjectCoverflowCarousel projects={projects} />
        )}
      </div>
    </section>
  );
}
