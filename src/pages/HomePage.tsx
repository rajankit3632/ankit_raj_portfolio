import { AlertCircle, RefreshCw } from 'lucide-react';
import { Footer } from '../components/Footer';
import { Navbar } from '../components/Navbar';
import { usePortfolio } from '../hooks/usePortfolio';
import { AboutSection } from '../sections/AboutSection';
import { AchievementsSection } from '../sections/AchievementsSection';
import { ContactSection } from '../sections/ContactSection';
import { EducationSection } from '../sections/EducationSection';
import { ExperienceSection } from '../sections/ExperienceSection';
import { HeroSection } from '../sections/HeroSection';
import { ProjectsSection } from '../sections/ProjectsSection';
import { SkillsSection } from '../sections/SkillsSection';

export function HomePage() {
  const { data, loading, error, refresh } = usePortfolio();

  if (loading && !data) {
    return (
      <div className="min-h-screen bg-background">
        <div className="h-16 border-b border-[#E2E8F0] bg-surface" />
        <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <div className="h-4 w-56 animate-pulse rounded bg-[#E2E8F0]" />
              <div className="h-14 w-80 animate-pulse rounded bg-[#E2E8F0]" />
              <div className="h-20 w-full max-w-xl animate-pulse rounded bg-[#E2E8F0]" />
              <div className="flex gap-3 pt-4">
                <div className="h-12 w-36 animate-pulse rounded-[12px] bg-[#E2E8F0]" />
                <div className="h-12 w-40 animate-pulse rounded-[12px] bg-[#E2E8F0]" />
              </div>
            </div>
            <div className="lg:col-span-5">
              <div className="h-[380px] w-full animate-pulse rounded-[16px] bg-[#E2E8F0]" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-5">
        <div className="w-full max-w-md rounded-[16px] border border-[#E2E8F0] bg-surface p-8 text-center">
          <AlertCircle className="mx-auto h-8 w-8 text-[#DC2626]" />
          <h1 className="mt-4 font-display text-xl font-bold text-ink">
            Unable to load portfolio
          </h1>
          <p className="mt-2 text-sm text-[#526077]">
            {error || 'The portfolio service is temporarily unavailable.'}
          </p>
          <button
            type="button"
            onClick={() => void refresh()}
            className="mt-6 inline-flex h-11 items-center gap-2 rounded-[10px] bg-primary px-5 text-sm font-medium text-white hover:bg-primary-hover cursor-pointer"
          >
            <RefreshCw className="h-4 w-4" />
            <span>Retry</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative isolate min-h-screen bg-background text-ink">
      <div
        aria-hidden="true"
        className="portfolio-bg-image pointer-events-none fixed inset-0 -z-20"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 bg-background/35"
      />
      <Navbar profile={data.profile} />
      <main>
        <HeroSection profile={data.profile} />
        <AboutSection profile={data.profile} />
        <ExperienceSection experiences={data.experiences} />
        <ProjectsSection projects={data.projects} />
        <SkillsSection skills={data.skills} />
        <EducationSection education={data.education} />
        <AchievementsSection
          certifications={data.certifications}
          achievements={data.achievements}
        />
        <ContactSection profile={data.profile} />
      </main>
      <Footer profile={data.profile} />
    </div>
  );
}
