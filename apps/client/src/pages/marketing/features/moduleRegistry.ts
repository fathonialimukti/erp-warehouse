import type { ComponentType } from "react";
import {
  BoxIcon,
  CubeIcon,
  DeliveryIcon,
  RefreshIcon,
  SearchIcon,
} from "../../landing/_LandingIcons";

/**
 * The five workflow modules behind `/features/<module>` (report §5B).
 *
 * Labels are nav-registry keys (`landing.nav.platform.*`) so the header, hub
 * and spoke say the same word for the same destination (§6B verbatim labels).
 * All other copy lives under `landing.pages.modules.<id>.*`.
 */
export interface MarketingModule {
  /** Route slug under /features/ (matches navRegistry hrefs exactly). */
  slug: "receive" | "putaway-inventory" | "pick" | "pack-ship" | "returns";
  /** i18n segment: `landing.pages.modules.<id>.*`. */
  id: "receive" | "putaway" | "pick" | "packShip" | "returns";
  /** Verbatim nav label key. */
  labelKey: string;
  icon: ComponentType<{ className?: string }>;
}

/** Workflow order: receiving → putaway/inventory → picking → packing/shipping → returns. */
export const marketingModules: MarketingModule[] = [
  {
    slug: "receive",
    id: "receive",
    labelKey: "landing.nav.platform.receive",
    icon: DeliveryIcon,
  },
  {
    slug: "putaway-inventory",
    id: "putaway",
    labelKey: "landing.nav.platform.putaway",
    icon: CubeIcon,
  },
  {
    slug: "pick",
    id: "pick",
    labelKey: "landing.nav.platform.pick",
    icon: SearchIcon,
  },
  {
    slug: "pack-ship",
    id: "packShip",
    labelKey: "landing.nav.platform.packShip",
    icon: BoxIcon,
  },
  {
    slug: "returns",
    id: "returns",
    labelKey: "landing.nav.platform.returns",
    icon: RefreshIcon,
  },
];

export const moduleBySlug = (slug: string) =>
  marketingModules.find((entry) => entry.slug === slug);

export const moduleKey = (entry: MarketingModule, suffix: string) =>
  `landing.pages.modules.${entry.id}.${suffix}`;
