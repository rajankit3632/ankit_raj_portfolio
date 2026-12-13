import { ArrowUpRight, Download, Github, Linkedin, Menu, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState, type MouseEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { portfolioApi } from '../services/api';
import type { ProfileData } from '../types/portfolio';
import { computeActiveSection, computeSectionScrollTop } from '../utils/scrollSpy';

const NAV_ITEMS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'education', label: 'Education' },
  { id: 'achievements', label: 'Achievements' },
  { id: 'contact', label: 'Contact' },
] as const;

const VALID_SECTION_IDS = new Set<string>(NAV_ITEMS.map((item) => item.id));

interface NavbarProps {
  profile: ProfileData;
}

export function Navbar({ profile }: NavbarProps) {
  const [activeSection, setActiveSection] = useState<string>('home');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const headerRef = useRef<HTMLElement>(null);
  const rafRef = useRef<number | null>(null);
  const navLockRef = useRef<{ sectionId: string; targetY: number; expiresAt: number } | null>(null);
  const navLockTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isHome = location.pathname === '/';

  const getHeaderHeight = useCallback(() => {
    return headerRef.current?.offsetHeight || 64;
  }, []);

  const clearNavLock = useCallback(() => {
    navLockRef.current = null;
    if (navLockTimeoutRef.current !== null) {
      clearTimeout(navLockTimeoutRef.current);
      navLockTimeoutRef.current = null;
    }
  }, []);

  const evaluateActiveSection = useCallback(() => {
    setScrolled(window.scrollY > 12);

    if (!isHome) return;

    // If a programmatic smooth scroll is in progress, keep the clicked section
    // highlighted until the scroll reaches its destination (or timeout expires)
    const lock = navLockRef.current;
    if (lock) {
      const reachedTarget = Math.abs(window.scrollY - lock.targetY) <= 18;
      const expired = Date.now() >= lock.expiresAt;
      if (!reachedTarget && !expired) {
        setActiveSection(lock.sectionId);
        return;
      }
      clearNavLock();
    }

    const sections: Array<{ id: string; top: number; bottom: number }> = [];
    for (const item of NAV_ITEMS) {
      const el = document.getElementById(item.id);
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      sections.push({
        id: item.id,
        top: rect.top,
        bottom: rect.bottom,
      });
    }

    if (sections.length === 0) return;

    const nextActive = computeActiveSection({
      sections,
      scrollY: window.scrollY,
      viewportHeight: window.innerHeight,
      documentHeight: document.documentElement.scrollHeight,
      headerHeight: getHeaderHeight(),
    });

    setActiveSection(nextActive);
  }, [clearNavLock, getHeaderHeight, isHome]);

  const scrollToSection = useCallback(
    (sectionId: string, behavior: ScrollBehavior = 'smooth', updateHash = true) => {
      const target = document.getElementById(sectionId);
      if (!target) return;

      const headerHeight = getHeaderHeight();
      const targetTopInDoc = target.getBoundingClientRect().top + window.scrollY;
      const targetY = computeSectionScrollTop(sectionId, targetTopInDoc, headerHeight);

      clearNavLock();
      setActiveSection(sectionId);

      if (behavior === 'smooth') {
        navLockRef.current = {
          sectionId,
          targetY,
          expiresAt: Date.now() + 850,
        };
        navLockTimeoutRef.current = setTimeout(() => {
          clearNavLock();
          evaluateActiveSection();
        }, 900);
      }

      if (updateHash) {
        const nextHash = sectionId === 'home' ? '' : `#${sectionId}`;
        if (window.location.hash !== nextHash) {
          window.history.pushState(null, '', nextHash || window.location.pathname);
        }
      }

      window.scrollTo({ top: targetY, behavior });
    },
    [clearNavLock, evaluateActiveSection, getHeaderHeight],
  );

  // Unified scroll & resize listener (single rAF-throttled source of truth, zero conflicting observers)
  useEffect(() => {
    const scheduleEvaluation = () => {
      if (rafRef.current !== null) return;
      rafRef.current = window.requestAnimationFrame(() => {
        rafRef.current = null;
        evaluateActiveSection();
      });
    };

    // Cancel click-scroll lock immediately if the user manually scrolls via wheel/touch
    const handleManualInterrupt = () => {
      if (navLockRef.current) {
        clearNavLock();
        scheduleEvaluation();
      }
    };

    evaluateActiveSection();

    window.addEventListener('scroll', scheduleEvaluation, { passive: true });
    window.addEventListener('resize', scheduleEvaluation, { passive: true });
    window.addEventListener('wheel', handleManualInterrupt, { passive: true });
    window.addEventListener('touchstart', handleManualInterrupt, { passive: true });

    return () => {
      window.removeEventListener('scroll', scheduleEvaluation);
      window.removeEventListener('resize', scheduleEvaluation);
      window.removeEventListener('wheel', handleManualInterrupt);
      window.removeEventListener('touchstart', handleManualInterrupt);
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      clearNavLock();
    };
  }, [clearNavLock, evaluateActiveSection]);

  // Synchronize direct hash navigation (/#projects), initial load with hash, and browser Back/Forward
  useEffect(() => {
    if (!isHome) return;

    const syncFromHash = (behavior: ScrollBehavior) => {
      const rawHash = window.location.hash.replace(/^#/, '');
      if (rawHash && VALID_SECTION_IDS.has(rawHash)) {
        scrollToSection(rawHash, behavior, false);
      } else if (!rawHash) {
        if (window.scrollY > 24) {
          scrollToSection('home', behavior, false);
        } else {
          setActiveSection('home');
        }
      } else {
        evaluateActiveSection();
      }
    };

    let initialFrameId: number | null = null;
    const initialHash = location.hash.replace(/^#/, '');
    if (initialHash && VALID_SECTION_IDS.has(initialHash)) {
      initialFrameId = window.requestAnimationFrame(() => {
        scrollToSection(initialHash, 'smooth', false);
      });
    } else {
      evaluateActiveSection();
    }

    const onPopOrHashChange = () => {
      syncFromHash('smooth');
    };

    window.addEventListener('hashchange', onPopOrHashChange);
    window.addEventListener('popstate', onPopOrHashChange);
    return () => {
      if (initialFrameId !== null) {
        window.cancelAnimationFrame(initialFrameId);
      }
      window.removeEventListener('hashchange', onPopOrHashChange);
      window.removeEventListener('popstate', onPopOrHashChange);
    };
  }, [evaluateActiveSection, isHome, location.hash, scrollToSection]);

  const handleNavClick = (sectionId: string) => {
    setMobileOpen(false);
    if (!isHome) {
      navigate(sectionId === 'home' ? '/' : `/#${sectionId}`);
      return;
    }
    scrollToSection(sectionId, 'smooth', true);
  };

  const handleBrandClick = (event: MouseEvent<HTMLAnchorElement>) => {
    setMobileOpen(false);
    if (isHome) {
      event.preventDefault();
      scrollToSection('home', 'smooth', true);
    }
  };

  const resumeHref = portfolioApi.getResumeDownloadUrl();

  return (
    <header
      ref={headerRef}
      className={`sticky top-0 z-40 w-full transition-colors duration-200 ${
        scrolled
          ? 'bg-surface/95 backdrop-blur-sm border-b border-[#E2E8F0] shadow-[0_2px_12px_rgb(23,32,51,0.04)]'
          : 'bg-surface/85 backdrop-blur-sm border-b border-[#E2E8F0]/70'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8 xl:gap-6">
        {/* Zone 1: Single-line Brand Wordmark */}
        <Link
          to="/"
          onClick={handleBrandClick}
          className="font-display text-[15px] font-bold tracking-[0.06em] text-ink whitespace-nowrap shrink-0 hover:text-primary transition-colors"
        >
          {profile.name.toUpperCase()}
        </Link>

        {/* Zone 2: Clean Single-Line Navigation Links */}
        <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-4 xl:gap-5">
          {NAV_ITEMS.map((item) => {
            const isActive = isHome && activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? 'location' : undefined}
                onClick={() => handleNavClick(item.id)}
                className={`relative py-1 text-[13.5px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive ? 'text-primary' : 'text-ink/75 hover:text-primary'
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 -bottom-[21px] h-[2px] bg-primary transition-transform duration-200 origin-left ${
                    isActive ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Social Icons + Resume + Reach Out CTA */}
        <div className="hidden lg:flex items-center gap-2 shrink-0 xl:gap-2.5">
          {profile.socialLinks.github && (
            <a
              href={profile.socialLinks.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub Profile"
              className="flex h-9 w-9 items-center justify-center rounded-lg text-ink/70 hover:bg-secondary/15 hover:text-primary transition-colors"
            >
              <Github className="h-[18px] w-[18px]" />
            </a>
          )}
          {profile.socialLinks.linkedin && (
            <a
              href={profile.socialLinks.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn Profile"
              className="flex h-9 w-9 items-center justify-center rounded-lg text-ink/70 hover:bg-secondary/15 hover:text-primary transition-colors"
            >
              <Linkedin className="h-[18px] w-[18px]" />
            </a>
          )}
          <a
            href={resumeHref}
            download={profile.resumeFileName || 'Ankit_Raj_Resume.pdf'}
            className="inline-flex h-9 items-center gap-1.5 rounded-[10px] border border-[#CBD5E1] bg-surface px-3 text-[13px] font-medium text-ink hover:border-primary/40 hover:text-primary transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5 text-secondary" />
            <span>Resume</span>
          </a>
          <button
            type="button"
            onClick={() => handleNavClick('contact')}
            className="group inline-flex h-9 items-center gap-1.5 rounded-[10px] bg-primary px-4 text-[13px] font-medium text-white shadow-[0_4px_14px_rgba(108,99,255,0.24)] transition-all duration-150 hover:-translate-y-[1px] hover:bg-primary-hover hover:shadow-[0_6px_18px_rgba(108,99,255,0.34)] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Reach Out</span>
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </button>
        </div>

        {/* Mobile Menu Trigger */}
        <div className="flex items-center gap-2 lg:hidden">
          <a
            href={resumeHref}
            download={profile.resumeFileName || 'Ankit_Raj_Resume.pdf'}
            className="inline-flex h-10 items-center gap-1.5 rounded-[10px] bg-primary px-3.5 text-xs font-medium text-white hover:bg-primary-hover transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Resume</span>
          </a>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="flex h-11 w-11 items-center justify-center rounded-[10px] border border-[#E2E8F0] bg-surface text-ink hover:bg-background transition-colors"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#E2E8F0] bg-surface lg:hidden">
          <nav
            aria-label="Mobile Navigation"
            className="mx-auto flex max-w-6xl flex-col px-5 py-4"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = isHome && activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={isActive ? 'location' : undefined}
                  onClick={() => handleNavClick(item.id)}
                  className={`flex h-11 items-center justify-between border-b border-[#F1F5F9] text-left text-[15px] font-medium transition-colors ${
                    isActive ? 'text-primary' : 'text-ink/80 hover:text-primary'
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive && (
                    <span className="text-xs font-mono text-primary">Current</span>
                  )}
                </button>
              );
            })}
            <div className="mt-4 pt-1">
              <button
                type="button"
                onClick={() => handleNavClick('contact')}
                className="inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-[10px] bg-primary px-4 text-sm font-medium text-white shadow-[0_4px_14px_rgba(108,99,255,0.24)] transition-all duration-150 hover:bg-primary-hover cursor-pointer"
              >
                <span>Reach Out</span>
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-3 flex items-center gap-4 pt-1">
              {profile.socialLinks.github && (
                <a
                  href={profile.socialLinks.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center gap-2 text-sm font-medium text-ink/80 hover:text-primary"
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
                  className="inline-flex h-11 items-center gap-2 text-sm font-medium text-ink/80 hover:text-primary"
                >
                  <Linkedin className="h-4 w-4 text-secondary" />
                  <span>LinkedIn</span>
                </a>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
