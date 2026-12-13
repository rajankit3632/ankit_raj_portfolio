import { Github, Linkedin, Lock, Mail } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { ProfileData } from '../types/portfolio';

interface FooterProps {
  profile: ProfileData;
}

export function Footer({ profile }: FooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-[#E2E8F0]/80 bg-surface/90 backdrop-blur-xs">
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-center">
          <div>
            <p className="font-display text-sm font-bold tracking-[0.06em] text-ink">
              {profile.name.toUpperCase()}
            </p>
            <p className="mt-1.5 text-sm text-[#526077]">
              {profile.headline} · {profile.university}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-sm text-ink/75">
            <a
              href={`mailto:${profile.email}`}
              className="inline-flex items-center gap-1.5 hover:text-primary transition-colors"
            >
              <Mail className="h-4 w-4 text-secondary" />
              <span>Email</span>
            </a>
            {profile.socialLinks.github && (
              <a
                href={profile.socialLinks.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 hover:text-primary transition-colors"
              >
                <Github className="h-4 w-4 text-secondary" />
                <span>GitHub</span>
              </a>
            )}
            {profile.socialLinks.linkedin && (
              <a
                href={profile.socialLinks.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 hover:text-primary transition-colors"
              >
                <Linkedin className="h-4 w-4 text-secondary" />
                <span>LinkedIn</span>
              </a>
            )}
            <Link
              to="/admin"
              className="inline-flex items-center gap-1.5 text-[#526077] hover:text-primary transition-colors"
            >
              <Lock className="h-3.5 w-3.5 text-accent" />
              <span>Admin</span>
            </Link>
          </div>
        </div>

        <div className="mt-8 flex flex-col justify-between gap-3 border-t border-[#F1F5F9] pt-6 text-xs text-[#64748B] sm:flex-row sm:items-center">
          <p className="font-mono tabular-nums">
            © {year} {profile.name}. All rights reserved.
          </p>
          <p>Designed and engineered for software engineering recruitment &amp; technical evaluation.</p>
        </div>
      </div>
    </footer>
  );
}
