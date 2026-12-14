import type { ComponentType } from "react";
import {
  ArchiveIcon,
  BuildingsIcon,
  RocketIcon,
} from "../../landing/_LandingIcons";

/**
 * G4 segment dimension (default: 3PL / brand-ecommerce; retail-wholesale marked
 * optional in navRegistry until the tree test validates it). A segment page
 * exists only where the proof genuinely differs (report §5B) — these three
 * carry distinct pain, distinct fits and a distinct honest limit.
 */
export interface MarketingSegment {
  slug: "3pl" | "brand-ecommerce" | "retail-wholesale";
  /** i18n segment: `landing.pages.segments.<id>.*`. */
  id: "threePl" | "brandEcommerce" | "retailWholesale";
  /** Verbatim nav label key. */
  labelKey: string;
  icon: ComponentType<{ className?: string }>;
}

export const marketingSegments: MarketingSegment[] = [
  {
    slug: "3pl",
    id: "threePl",
    labelKey: "landing.nav.solutions.threePl",
    icon: BuildingsIcon,
  },
  {
    slug: "brand-ecommerce",
    id: "brandEcommerce",
    labelKey: "landing.nav.solutions.brandEcommerce",
    icon: RocketIcon,
  },
  {
    slug: "retail-wholesale",
    id: "retailWholesale",
    labelKey: "landing.nav.solutions.retailWholesale",
    icon: ArchiveIcon,
  },
];

export const segmentBySlug = (slug: string) =>
  marketingSegments.find((entry) => entry.slug === slug);

export const segmentKey = (entry: MarketingSegment, suffix: string) =>
  `landing.pages.segments.${entry.id}.${suffix}`;
