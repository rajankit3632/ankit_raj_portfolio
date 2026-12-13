import { motion } from 'motion/react';
import type { SkillItem } from '../types/portfolio';

interface SkillsSectionProps {
  skills: SkillItem[];
}

interface SkillLogoItem {
  id: string;
  alt: string;
  logoSrc: string;
}

interface SkillCategoryGroup {
  heading: string;
  items: SkillLogoItem[];
}

const SKILL_CATEGORIES: readonly SkillCategoryGroup[] = [
  {
    heading: 'Languages & Databases',
    items: [
      { id: 'c', alt: 'C', logoSrc: '/images/skills/c.svg' },
      { id: 'cpp', alt: 'C++', logoSrc: '/images/skills/cpp.svg' },
      { id: 'java', alt: 'Java', logoSrc: '/images/skills/java.svg' },
      { id: 'python', alt: 'Python', logoSrc: '/images/skills/python.svg' },
      { id: 'javascript', alt: 'JavaScript', logoSrc: '/images/skills/javascript.svg' },
      { id: 'typescript', alt: 'TypeScript', logoSrc: '/images/skills/typescript.svg' },
      { id: 'mysql', alt: 'MySQL', logoSrc: '/images/skills/mysql.svg' },
    ],
  },
  {
    heading: 'Frameworks & Libraries',
    items: [
      { id: 'react', alt: 'React', logoSrc: '/images/skills/react.svg' },
      { id: 'nodejs', alt: 'Node.js', logoSrc: '/images/skills/nodejs.svg' },
      { id: 'nextjs', alt: 'Next.js', logoSrc: '/images/skills/nextjs.svg' },
      { id: 'html5', alt: 'HTML5', logoSrc: '/images/skills/html5.svg' },
      { id: 'css3', alt: 'CSS3', logoSrc: '/images/skills/css3.svg' },
      { id: 'vite', alt: 'Vite', logoSrc: '/images/skills/vite.svg' },
    ],
  },
  {
    heading: 'Developer Tools',
    items: [
      { id: 'git', alt: 'Git', logoSrc: '/images/skills/git.svg' },
      { id: 'github', alt: 'GitHub', logoSrc: '/images/skills/github.svg' },
      { id: 'docker', alt: 'Docker', logoSrc: '/images/skills/docker.svg' },
      { id: 'jupyter', alt: 'Jupyter Notebook', logoSrc: '/images/skills/jupyter.svg' },
      { id: 'googlecloud', alt: 'Google Cloud', logoSrc: '/images/skills/googlecloud.svg' },
      { id: 'vscode', alt: 'Visual Studio Code', logoSrc: '/images/skills/vscode.svg' },
      { id: 'figma', alt: 'Figma', logoSrc: '/images/skills/figma.svg' },
    ],
  },
] as const;

export function SkillsSection({ skills: _skills }: SkillsSectionProps) {
  return (
    <section id="skills" className="border-b border-[#E2E8F0]/70 py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-primary">
            Technical Stack
          </p>
          <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-ink sm:text-[28px]">
            Skills &amp; Expertise
          </h2>
        </motion.div>

        <div className="mt-7 space-y-5 sm:space-y-6">
          {SKILL_CATEGORIES.map((group, groupIndex) => (
            <motion.div
              key={group.heading}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: 0.3,
                delay: groupIndex * 0.05,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              <h3 className="font-display text-sm font-semibold tracking-tight text-ink">
                {group.heading}
              </h3>

              <div className="mt-2.5 flex flex-wrap gap-2.5 sm:gap-3">
                {group.items.map((item, itemIndex) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 10, scale: 0.96 }}
                    whileInView={{ opacity: 1, y: 0, scale: 1 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{
                      duration: 0.25,
                      delay: Math.min(groupIndex * 0.05 + itemIndex * 0.025, 0.28),
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="flex h-[44px] w-[44px] items-center justify-center rounded-[10px] border border-[#E2E8F0] bg-surface shadow-[0_2px_10px_rgba(23,32,51,0.03)] transition-all duration-200 ease-out hover:scale-[1.06] hover:border-primary/40 hover:shadow-[0_6px_18px_rgba(108,99,255,0.16),0_3px_10px_rgba(56,189,248,0.14)] sm:h-[48px] sm:w-[48px] lg:h-[52px] lg:w-[52px]"
                  >
                    <img
                      src={item.logoSrc}
                      alt={item.alt}
                      loading="lazy"
                      draggable={false}
                      className="h-[24px] w-[24px] object-contain select-none sm:h-[26px] sm:w-[26px] lg:h-[28px] lg:w-[28px]"
                    />
                  </motion.div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
