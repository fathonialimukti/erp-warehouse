/**
 * Marketing site — single edit point for owner-set values.
 *
 * The owner edits THIS FILE to set contact details and company facts.
 * Display copy (tier names, notes, blurbs) lives in the locale files
 * (`locales/en.json` + `locales/id.json`, keys `landing.pages.*`) so the
 * site renders in English and Indonesian; this file holds only values
 * that are not sentences. Every placeholder below is marked
 * `PLACEHOLDER` — replace the value and delete the comment once the real
 * value is confirmed. A value still pointing at `example.com` is treated
 * as unset (see `isContactEmailPlaceholder` / `isBookingUrlPlaceholder`)
 * and pages render an honest fallback instead of a fake link.
 *
 * Rules baked into the content:
 * - Business model is a ONE-TIME buyout of the app + source code. No monthly fee, no SaaS.
 * - No fabricated proof. No customer logos, testimonials, benchmarks, uptime/SLA claims.
 */

export type PricingTier = {
  /** Stable id, used for locale keys (`landing.pages.pricing.tier.<id>.*`). */
  id: "single" | "multi" | "enterprise";
  /** Number of inclusion lines translated under `tier.<id>.inclusion.<n>`. */
  inclusionCount: number;
  /** Marks the recommended tier visually. */
  highlighted?: boolean;
};

// Starting prices from PRICING-RESEARCH.md §1, fixed 2026-11-27. One-time, source included; final scope quoted after discovery.
// Display strings (names, audiences, prices, inclusions) live in the locales.
export const pricingTiers: PricingTier[] = [
  { id: "single", inclusionCount: 8 },
  { id: "multi", inclusionCount: 6, highlighted: true },
  { id: "enterprise", inclusionCount: 5 },
];

// PLACEHOLDER: owner to set — real contact email.
export const contactEmail = "sales@example.com";
// PLACEHOLDER: owner to set — real booking / demo scheduling URL.
export const bookingUrl = "https://example.com/book-a-demo";
// PLACEHOLDER: owner to set — real direct phone line. `null` hides the row.
export const phoneNumber: string | null = null;
// PLACEHOLDER: owner to set — real office address. `null` hides the block.
export const officeAddress: string | null = null;
// PLACEHOLDER: owner to set — company legal name.
export const companyName = "WMS";
/** Date the legal set (/privacy /terms /cookies /dpa) was last revised. */
export const legalLastUpdated = "2026-12-14";

// PLACEHOLDER: owner to set — real social links. Empty string hides the link.
export const socialLinks: { label: string; url: string }[] = [
  { label: "GitHub", url: "" },
  { label: "LinkedIn", url: "" },
];

/** True while `contactEmail` is still the example.com placeholder. */
export const isContactEmailPlaceholder = contactEmail.includes("example.com");

/** True while `bookingUrl` is still the example.com placeholder. */
export const isBookingUrlPlaceholder = bookingUrl.includes("example.com");
