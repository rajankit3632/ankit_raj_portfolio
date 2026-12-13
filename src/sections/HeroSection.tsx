import { ArrowDownRight, Download, Github, Linkedin, Mail, User } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { portfolioApi } from '../services/api';
import type { ProfileData } from '../types/portfolio';

interface HeroSectionProps {
  profile: ProfileData;
}

export function HeroSection({ profile }: HeroSectionProps) {
  const [imgError, setImgError] = useState(false);

  const scrollToProjects = () => {
    document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="home"
      className="relative border-b border-[#E2E8F0]/70"
    >
      <div className="mx-auto max-w-6xl px-5 pt-14 pb-16 sm:px-8 lg:pt-20 lg:pb-20">
        <div className="grid items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Core Typography & Actions */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col justify-between lg:col-span-7"
          >
            <div>
              <p className="text-sm font-semibold text-primary">
                {profile.headline}
              </p>

              <h1 className="mt-4 font-display text-[clamp(2.5rem,5vw,4rem)] font-bold leading-[1.08] tracking-[-0.03em] text-ink">
                {profile.name.toUpperCase()}
              </h1>

              <p className="mt-6 max-w-[58ch] text-lg leading-[1.65] text-ink/75 sm:text-[19px]">
                {profile.intro}
              </p>

              {/* Primary & Secondary Actions */}
              <div className="mt-9 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={scrollToProjects}
                  className="inline-flex h-12 items-center gap-2 rounded-[12px] bg-primary px-6 text-sm font-medium text-white hover:bg-primary-hover shadow-[0_6px_20px_rgb(108,99,255,0.24)] transition-all duration-150 hover:-translate-y-[1px] cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>View Projects</span>
                  <ArrowDownRight className="h-4 w-4" />
                </button>

                <a
                  href={portfolioApi.getResumeDownloadUrl()}
                  download={profile.resumeFileName || 'Ankit_Raj_Resume.pdf'}
                  className="inline-flex h-12 items-center gap-2 rounded-[12px] bg-secondary px-6 text-sm font-semibold text-ink hover:bg-secondary-hover shadow-[0_4px_16px_rgb(56,189,248,0.24)] transition-all duration-150 hover:-translate-y-[1px] whitespace-nowrap shrink-0"
                >
                  <Download className="h-4 w-4 text-ink" />
                  <span>Download Resume</span>
                </a>
              </div>
            </div>

            {/* Direct Profile Links */}
            <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-[#E2E8F0] pt-6 text-sm text-ink/75">
              {profile.socialLinks.github && (
                <a
                  href={profile.socialLinks.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 font-medium text-ink/80 hover:text-primary transition-colors"
                >
                  <Github className="h-4 w-4 text-primary" />
                  <span>GitHub</span>
                </a>
              )}

              {profile.socialLinks.linkedin && (
                <a
                  href={profile.socialLinks.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 font-medium text-ink/80 hover:text-primary transition-colors"
                >
                  <Linkedin className="h-4 w-4 text-secondary" />
                  <span>LinkedIn</span>
                </a>
              )}

              <a
                href={`mailto:${profile.email}`}
                className="inline-flex items-center gap-2 font-medium text-ink/80 hover:text-primary transition-colors"
              >
                <Mail className="h-4 w-4 text-accent" />
                <span>{profile.email}</span>
              </a>
            </div>
          </motion.div>

          {/* Right Column: Studio Portrait Container */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <div className="relative h-full min-h-[340px] max-h-[460px] w-full overflow-hidden rounded-[16px] border border-[#E2E8F0] bg-surface shadow-[0_12px_36px_rgb(23,32,51,0.06)]">
              {profile.avatarUrl && !imgError ? (
                <img
                  src={profile.avatarUrl}
                  alt={`${profile.name} — ${profile.headline}`}
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="h-full w-full object-cover object-top"
                />
              ) : (
                <div className="flex h-full min-h-[340px] flex-col items-center justify-center bg-background p-8 text-center">
                  <div className="flex h-20 w-20 items-center justify-center rounded-full border border-[#E2E8F0] bg-surface text-primary">
                    <User className="h-9 w-9" />
                  </div>
                  <p className="mt-4 font-display text-lg font-semibold text-ink">
                    {profile.name}
                  </p>
                  <p className="mt-1 text-sm text-[#526077]">{profile.university}</p>
                </div>
              )}
            </div>
          </motion.div>
        </div>

        {/* Full-Width Verified Context Row Below Hero Split */}
        <div className="mt-12 grid grid-cols-2 gap-6 rounded-[14px] border border-[#E2E8F0] bg-surface/90 px-6 py-5 sm:grid-cols-4">
          <div>
            <p className="text-xs font-medium text-[#526077]">Institution</p>
            <p className="mt-1 text-sm font-semibold text-ink">{profile.university}</p>
          </div>
          <div>
            <p className="text-xs font-medium text-[#526077]">Program</p>
            <p className="mt-1 text-sm font-semibold text-ink">{profile.degree}</p>
          </div>
          <div>
            <p className="text-xs font-medium text-[#526077]">Expected Graduation</p>
            <p className="mt-1 font-mono text-sm font-medium text-primary tabular-nums">
              {profile.graduationYear}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-[#526077]">Current Stage</p>
            <p className="mt-1 text-sm font-semibold text-ink">{profile.stage}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
