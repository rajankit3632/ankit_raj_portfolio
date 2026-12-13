export interface SectionMetric {
  id: string;
  top: number;
  bottom: number;
}

export interface ComputeActiveSectionInput {
  sections: SectionMetric[];
  scrollY: number;
  viewportHeight: number;
  documentHeight: number;
  headerHeight: number;
}

/**
 * Deterministically determines which portfolio section is currently active
 * based on exact viewport geometry rather than brittle IntersectionObserver ratios.
 *
 * - Top of page always activates the first section ("home").
 * - Bottom of page always activates the last section ("contact"), even if short.
 * - Otherwise activates the last section whose top edge has passed the reading
 *   activation line below the sticky navbar, working identically when scrolling
 *   down or up and across sections of varying heights.
 */
export function computeActiveSection({
  sections,
  scrollY,
  viewportHeight,
  documentHeight,
  headerHeight,
}: ComputeActiveSectionInput): string {
  if (sections.length === 0) return 'home';

  const firstId = sections[0].id;
  const lastId = sections[sections.length - 1].id;

  // At the top of the page, always highlight Home
  if (scrollY <= 24) {
    return firstId;
  }

  // At the very bottom of the page, always highlight the final section (Contact)
  if (documentHeight > viewportHeight && scrollY + viewportHeight >= documentHeight - 24) {
    return lastId;
  }

  // Activation line sits comfortably below the sticky navbar so a section
  // only becomes active once it is meaningfully visible in the reading zone.
  const activationY = headerHeight + Math.min(120, Math.round(viewportHeight * 0.2));

  let activeId = firstId;
  for (const section of sections) {
    if (section.top <= activationY) {
      activeId = section.id;
    } else {
      break;
    }
  }

  return activeId;
}

/**
 * Computes the exact window scrollTop target for navigating to a section
 * without hiding its heading underneath the sticky navbar.
 */
export function computeSectionScrollTop(
  sectionId: string,
  sectionTopInDocument: number,
  headerHeight: number,
): number {
  if (sectionId === 'home') return 0;
  return Math.max(0, Math.round(sectionTopInDocument - headerHeight - 8));
}
