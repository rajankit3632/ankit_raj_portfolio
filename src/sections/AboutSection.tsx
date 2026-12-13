import type { ProfileData } from '../types/portfolio';

interface AboutSectionProps {
  profile: ProfileData;
}

export function AboutSection({ profile }: AboutSectionProps) {
  return (
    <section id="about" className="border-b border-[#E2E8F0]/70 py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="rounded-[16px] border border-[#E2E8F0] bg-surface/95 p-7 shadow-[0_6px_24px_rgb(23,32,51,0.03)] sm:p-10">
          <div className="grid gap-12 lg:grid-cols-12">
            {/* Section Lead & Quick Facts */}
            <div className="lg:col-span-4">
              <p className="text-sm font-semibold text-primary">About</p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink">
                Engineering with clarity and steady execution.
              </h2>

              <dl className="mt-8 space-y-4 border-t border-[#E2E8F0] pt-6 text-sm">
                <div className="flex justify-between gap-4 border-b border-[#F1F5F9] pb-3">
                  <dt className="text-[#526077]">Name</dt>
                  <dd className="font-medium text-ink text-right">{profile.name}</dd>
                </div>
                <div className="flex justify-between gap-4 border-b border-[#F1F5F9] pb-3">
                  <dt className="text-[#526077]">University</dt>
                  <dd className="font-medium text-ink text-right">{profile.university}</dd>
                </div>
                <div className="flex justify-between gap-4 border-b border-[#F1F5F9] pb-3">
                  <dt className="text-[#526077]">Degree</dt>
                  <dd className="font-medium text-ink text-right">{profile.degree}</dd>
                </div>
                <div className="flex justify-between gap-4 border-b border-[#F1F5F9] pb-3">
                  <dt className="text-[#526077]">Graduation</dt>
                  <dd className="font-mono font-medium text-primary tabular-nums text-right">
                    {profile.graduationYear}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#526077]">Stage</dt>
                  <dd className="font-medium text-ink text-right">{profile.stage}</dd>
                </div>
              </dl>
            </div>

            {/* Narrative Summary & Core Focus */}
            <div className="lg:col-span-8 lg:pl-6">
              <div className="space-y-5 text-[16px] leading-[1.75] text-ink/80">
                {profile.aboutSummary.map((paragraph, index) => (
                  <p key={index} className="max-w-[68ch]">
                    {paragraph}
                  </p>
                ))}
              </div>

              {profile.aboutFocusAreas.length > 0 && (
                <div className="mt-10 border-t border-[#E2E8F0] pt-8">
                  <h3 className="font-display text-base font-semibold text-ink">
                    Areas of Focus
                  </h3>
                  <ul className="mt-4 grid gap-3.5 sm:grid-cols-2">
                    {profile.aboutFocusAreas.map((area, idx) => (
                      <li
                        key={idx}
                        className="flex items-baseline gap-3 text-sm leading-relaxed text-[#526077]"
                      >
                        <span className="font-mono text-xs font-medium text-accent tabular-nums shrink-0">
                          {String(idx + 1).padStart(2, '0')}.
                        </span>
                        <span>{area}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
