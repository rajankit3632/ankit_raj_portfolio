import { Briefcase, Users } from 'lucide-react';
import type { ExperienceItem, ExperienceType } from '../types/portfolio';

interface ExperienceSectionProps {
  experiences: ExperienceItem[];
}

const TYPE_LABELS: Record<ExperienceType, string> = {
  employment: 'Professional Employment',
  internship: 'Software Engineering Internship',
  leadership: 'Campus Leadership',
  program: 'Professional Development Program',
};

function formatDateRange(exp: ExperienceItem): string {
  if (!exp.startDate && !exp.endDate && !exp.current) {
    return '';
  }
  if (exp.startDate && exp.current) {
    return `${exp.startDate} – Present`;
  }
  if (exp.startDate && exp.endDate) {
    return `${exp.startDate} – ${exp.endDate}`;
  }
  return exp.startDate || exp.endDate;
}

export function ExperienceSection({ experiences }: ExperienceSectionProps) {
  const employmentEntries = experiences.filter(
    (e) => e.type === 'employment' || e.type === 'internship',
  );
  const leadershipEntries = experiences.filter(
    (e) => e.type === 'leadership' || e.type === 'program',
  );

  const renderGroup = (title: string, subtitle: string, items: ExperienceItem[], icon: 'work' | 'lead') => {
    if (items.length === 0) return null;

    return (
      <div className="mt-12 first:mt-0">
        <div className="flex items-center gap-2.5 border-b border-[#E2E8F0] pb-4">
          {icon === 'work' ? (
            <Briefcase className="h-4 w-4 text-primary" />
          ) : (
            <Users className="h-4 w-4 text-secondary" />
          )}
          <h3 className="font-display text-lg font-semibold text-ink">{title}</h3>
          <span className="text-sm text-[#526077]">· {subtitle}</span>
        </div>

        <div className="divide-y divide-[#E2E8F0]">
          {items.map((exp) => {
            const dateRange = formatDateRange(exp);
            return (
              <article
                key={exp.id}
                className="grid gap-6 py-8 md:grid-cols-12 md:gap-8"
              >
                <div className="md:col-span-4">
                  <div className="flex items-start gap-3">
                    {exp.logoUrl && (
                      <img
                        src={exp.logoUrl}
                        alt={`${exp.organization} logo`}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="h-10 w-10 rounded-lg border border-[#E2E8F0] bg-surface object-contain p-1 shrink-0"
                      />
                    )}
                    <div>
                      <p className="font-display text-base font-semibold text-ink">
                        {exp.organization}
                      </p>
                      <p className="mt-1 text-xs font-medium text-accent">
                        {TYPE_LABELS[exp.type]}
                      </p>
                      {dateRange && (
                        <p className="mt-1 font-mono text-xs text-[#526077] tabular-nums">
                          {dateRange}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="md:col-span-8">
                  <h4 className="font-display text-lg font-semibold text-ink">
                    {exp.role}
                  </h4>
                  <p className="mt-2.5 max-w-[66ch] text-[15px] leading-[1.7] text-[#526077]">
                    {exp.description}
                  </p>

                  {exp.responsibilities.length > 0 && (
                    <ul className="mt-4 space-y-2 text-sm text-ink/80">
                      {exp.responsibilities.map((item, idx) => (
                        <li key={idx} className="flex items-baseline gap-2.5">
                          <span className="text-accent" aria-hidden="true">
                            –
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {exp.skillsDeveloped.length > 0 && (
                    <p className="mt-4 text-xs text-[#526077]">
                      <span className="font-medium text-ink">Skills developed: </span>
                      {exp.skillsDeveloped.join(' · ')}
                    </p>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <section id="experience" className="border-b border-[#E2E8F0]/70 py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold text-primary">Experience &amp; Leadership</p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink">
            Leadership, programs, and professional trajectory.
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-[#526077]">
            Leadership engagements and structured development programs are presented distinctly from
            professional employment and internships.
          </p>
        </div>

        <div className="mt-12 rounded-[16px] border border-[#E2E8F0] bg-surface/95 px-6 py-4 shadow-[0_6px_24px_rgb(23,32,51,0.03)] sm:px-8">
          {experiences.length === 0 ? (
            <p className="py-10 text-center text-sm text-[#64748B]">
              Experience and leadership entries will appear here as they are added.
            </p>
          ) : (
            <>
              {renderGroup(
                'Professional Experience',
                'Internships & software engineering roles',
                employmentEntries,
                'work',
              )}
              {renderGroup(
                'Leadership & Programs',
                'Verified campus leadership & structured cohorts',
                leadershipEntries,
                'lead',
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
