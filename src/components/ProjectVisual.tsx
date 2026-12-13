import { useEffect, useState } from 'react';
import type { ProjectItem } from '../types/portfolio';

interface ProjectVisualProps {
  project: ProjectItem;
  aspect?: 'card' | 'hero';
  priority?: boolean;
}

const IMAGE_FIELD_CANDIDATES = [
  'imageUrl',
  'image',
  'imagePath',
  'img',
  'imgUrl',
  'thumbnail',
  'thumbnailUrl',
  'screenshot',
  'screenshotUrl',
  'previewImage',
  'previewUrl',
  'coverImage',
  'cover',
  'banner',
  'bannerUrl',
  'images',
  'screenshots',
] as const;

function extractUrlValue(value: unknown): string {
  if (typeof value === 'string') return value.trim();
  if (Array.isArray(value)) {
    for (const item of value) {
      const found = extractUrlValue(item);
      if (found) return found;
    }
    return '';
  }
  if (value && typeof value === 'object') {
    const obj = value as Record<string, unknown>;
    return (
      extractUrlValue(obj.secure_url) ||
      extractUrlValue(obj.url) ||
      extractUrlValue(obj.src) ||
      extractUrlValue(obj.path) ||
      ''
    );
  }
  return '';
}

export function resolveProjectImageUrl(project: ProjectItem): string {
  const record = project as unknown as Record<string, unknown>;
  let raw = '';
  for (const field of IMAGE_FIELD_CANDIDATES) {
    const candidate = extractUrlValue(record[field]);
    if (candidate) {
      raw = candidate;
      break;
    }
  }
  if (!raw) return '';

  const normalized = raw.replace(/\\/g, '/').trim();
  if (
    normalized.startsWith('http://') ||
    normalized.startsWith('https://') ||
    normalized.startsWith('data:image/') ||
    normalized.startsWith('//') ||
    normalized.startsWith('/')
  ) {
    return normalized;
  }

  return `/${normalized.replace(/^\.\//, '')}`;
}

function getHostname(url: string): string {
  if (!url) return '';
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
}

/**
 * Renders the project's actual stored screenshot/preview image with object-fit: cover
 * and top-aligned framing so key interface elements stay visible.
 * Falls back gracefully without generic icons or broken frames if an image is missing or fails to load.
 */
export function ProjectVisual({
  project,
  aspect = 'card',
  priority = false,
}: ProjectVisualProps) {
  const resolvedImageUrl = resolveProjectImageUrl(project);
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    setImageError(false);
  }, [resolvedImageUrl]);

  const hasValidImage = Boolean(resolvedImageUrl) && !imageError;
  const heightClass = aspect === 'hero' ? 'aspect-[16/9] min-h-[260px]' : 'aspect-[16/10]';

  if (hasValidImage) {
    return (
      <div className={`relative w-full overflow-hidden bg-[#F1F5F9] ${heightClass}`}>
        <img
          src={resolvedImageUrl}
          alt={`${project.title} project preview`}
          loading={priority || aspect === 'hero' ? 'eager' : 'lazy'}
          decoding="async"
          draggable={false}
          referrerPolicy="no-referrer"
          onError={() => {
            console.warn(
              `[ProjectVisual] Failed to load project image for "${project.title}":`,
              resolvedImageUrl,
            );
            setImageError(true);
          }}
          className="h-full w-full object-cover object-top select-none transition-transform duration-300 group-hover:scale-[1.02]"
        />
      </div>
    );
  }

  const host = getHostname(project.liveUrl) || getHostname(project.githubUrl);
  const previewModules = project.features.slice(0, aspect === 'hero' ? 6 : 4);

  return (
    <div
      className={`relative flex w-full flex-col justify-between overflow-hidden bg-background p-5 sm:p-6 ${heightClass}`}
      style={{
        backgroundImage:
          'radial-gradient(circle at 1px 1px, rgba(108, 99, 255, 0.09) 1px, transparent 0)',
        backgroundSize: '20px 20px',
      }}
    >
      <div className="flex items-center justify-between gap-3 text-xs text-[#526077]">
        <span className="truncate font-medium text-primary">{project.category}</span>
        {host && (
          <span className="max-w-[180px] truncate font-mono text-[11px] text-[#526077]">
            {host}
          </span>
        )}
      </div>

      <div className="my-auto py-3">
        <p className="font-display text-xl font-bold tracking-tight text-ink sm:text-2xl">
          {project.title}
        </p>
        {previewModules.length > 0 && (
          <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 border-t border-[#E2E8F0] pt-3">
            {previewModules.map((feature, index) => (
              <div
                key={feature}
                className="flex items-baseline gap-2 truncate text-[12px] text-ink/75"
              >
                <span className="font-mono text-[10px] tabular-nums text-accent">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className="truncate">{feature}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between text-[11px] font-mono text-[#526077]">
        <span>
          {imageError
            ? 'Preview image unavailable'
            : project.liveUrl
              ? 'Deployed Web Application'
              : 'Source Repository'}
        </span>
        {project.features.length > 0 && (
          <span>{project.features.length} documented capabilities</span>
        )}
      </div>
    </div>
  );
}
