/**
 * How projects are presented to visitors, in one place.
 *
 * Highlighted projects lead every list. "Coming soon" projects keep their
 * page but never link out to a live site, and always sit after the rest.
 * The stored records are untouched, so the admin studio still sees and saves
 * the real values.
 */

/** Shown first, in this order, with a highlight treatment. */
export const HIGHLIGHT_SLUGS = ["helm-events", "fooducia"] as const;

/** Shown with a "Coming soon" tag and no live link. */
export const COMING_SOON_SLUGS = ["clean-ai", "sowcha"] as const;

export const COMING_SOON_LABEL = "Coming soon";

type Slugged = { slug?: string; liveUrl?: string; status?: string };

export const isComingSoon = (p: Slugged | undefined | null): boolean =>
  Boolean(p?.slug && (COMING_SOON_SLUGS as readonly string[]).includes(p.slug));

export const isHighlighted = (p: Slugged | undefined | null): boolean =>
  Boolean(p?.slug && (HIGHLIGHT_SLUGS as readonly string[]).includes(p.slug));

/** A copy of the project as visitors should see it. */
export function presentProject<T extends Slugged>(p: T): T & { comingSoon?: boolean; highlighted?: boolean } {
  if (isComingSoon(p)) return { ...p, liveUrl: undefined, comingSoon: true };
  if (isHighlighted(p)) return { ...p, highlighted: true };
  return p;
}

function rank(p: Slugged): number {
  const h = (HIGHLIGHT_SLUGS as readonly string[]).indexOf(p.slug || "");
  if (h !== -1) return h;
  return isComingSoon(p) ? 1000 : 100;
}

/** Presented copies, highlighted first and coming-soon last (stable otherwise). */
export function presentProjects<T extends Slugged>(list: T[]): (T & { comingSoon?: boolean; highlighted?: boolean })[] {
  return list
    .map((p, i) => ({ p: presentProject(p), i }))
    .sort((a, b) => rank(a.p) - rank(b.p) || a.i - b.i)
    .map(({ p }) => p);
}
