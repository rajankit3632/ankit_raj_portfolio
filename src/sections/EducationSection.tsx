import { GraduationCap } from 'lucide-react';
import type { EducationItem } from '../types/portfolio';

interface EducationSectionProps {
  education: EducationItem[];
}

export function EducationSection({ education }: EducationSectionProps) {
  return (
    <section id="education" className="border-b border-[#E2E8F0]/70 py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="text-sm font-semibold text-primary">Education</p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink">
              Academic foundation.
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-[#526077]">
              Undergraduate training in computer science theory, software engineering, and systems
              fundamentals.
            </p>
          </div>

          <div className="space-y-6 lg:col-span-8">
            {education.length === 0 ? (
              <div className="rounded-[14px] border border-[#E2E8F0] bg-surface/95 p-10 text-center text-sm text-[#526077]">
                Education records will appear here once added.
              </div>
            ) : (
              education.map((edu) => (
                <article
                  key={edu.id}
                  className="rounded-[16px] border border-[#E2E8F0] bg-surface/95 p-7 shadow-[0_6px_24px_rgb(23,32,51,0.03)] sm:p-8"
                >
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                    <div className="flex items-start gap-3.5">
                      <div className="flex h-11 w-11 items-center justify-center rounded-[12px] border border-[#E2E8F0] bg-background text-primary shrink-0">
                        <GraduationCap className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="font-display text-xl font-bold text-ink">
                          {edu.institution}
                        </h3>
                        <p className="mt-1 text-sm font-medium text-ink/80">
                          {edu.degree} · {edu.department}
                        </p>
                      </div>
                    </div>

                    <span className="font-mono text-sm font-medium text-primary tabular-nums whitespace-nowrap shrink-0">
                      {edu.duration}
                    </span>
                  </div>

                  {edu.description && (
                    <p className="mt-5 max-w-[66ch] text-[15px] leading-[1.7] text-[#526077]">
                      {edu.description}
                    </p>
                  )}

                  {edu.highlights.length > 0 && (
                    <div className="mt-6 border-t border-[#E2E8F0] pt-5">
                      <p className="text-xs font-medium text-ink">
                        Academic &amp; Campus Highlights
                      </p>
                      <ul className="mt-3 space-y-2 text-sm text-[#526077]">
                        {edu.highlights.map((highlight, idx) => (
                          <li key={idx} className="flex items-baseline gap-2.5">
                            <span className="text-accent" aria-hidden="true">
                              –
                            </span>
                            <span>{highlight}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </article>
              ))
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
