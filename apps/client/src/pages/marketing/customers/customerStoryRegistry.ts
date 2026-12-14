/**
 * Customer stories (report §5B `/customers[/<slug>]`, proof role).
 *
 * Nothing is published without a customer's consent AND a checkable number:
 * every rating carries the date it was measured. The list is empty until a
 * real story exists — no placeholder logos, no invented metrics.
 */
export interface CustomerStory {
  slug: string;
  company: string;
  /** ISO date the displayed rating was measured. */
  ratingDate: string;
  /** Quantified results, each with its own measurement window in the label. */
  metrics: { value: string; labelKey: string }[];
  titleKey: string;
  summaryKey: string;
  quoteKey: string;
}

export const customerStories: CustomerStory[] = [];

export const storyBySlug = (slug: string) =>
  customerStories.find((story) => story.slug === slug);
