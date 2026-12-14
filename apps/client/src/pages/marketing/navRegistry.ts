/**
 * Marketing site — single source of truth for navigation / IA.
 *
 * Every header, footer and page reads destinations from THIS FILE: one label
 * maps to exactly one href, and no nav/footer href is ever a "#..." fragment
 * (real routes only — fragments are not crawlable, titleable or forwardable).
 *
 * Labels are i18n KEYS, not display strings — the strings live in
 * locales/en.json + locales/id.json under the `landing.nav.*` prefix
 * (owned by the i18n task; do not hardcode English here).
 *
 * Spec: research/notes/final_report_marketing-landing-navbar-ef8404.md
 * §4A (committed header), §5B (routed pages), §6A/§6B (gates + governance).
 */

import type { Locale } from "../../lib/i18n";

/** A leaf destination inside a group (dropdown subcluster item). */
export type NavSubcluster = {
  /** i18n key, `landing.nav.*` prefix. */
  labelKey: string;
  /** Real route. `<slug>` marks a route pattern, never a fragment. */
  href: string;
  /** Destinations that exist only if their spoke page is built. */
  optional?: boolean;
};

/** A top-level nav group: hub link + optional disclosure subclusters. */
export type NavGroup = {
  /** i18n key, `landing.nav.*` prefix. */
  labelKey: string;
  /** Hub route the top-level label links to. */
  href: string;
  /**
   * G1 gate: mega panel only if the counted destination inventory crosses
   * ≥8 destinations in ≥3 subclusters (or ≥16 header-wide). DEFAULT IS
   * FALSE everywhere — flat/grouped dropdowns until the count earns a panel.
   */
  panelEligible: boolean;
  subclusters?: NavSubcluster[];
};

/** A plain routed entry (utility row, CTA, legal). */
export type NavEntry = {
  labelKey: string;
  href: string;
};

export const navRegistry = {
  /** Top-level header groups, fixed order (§4A). */
  groups: [
    {
      labelKey: "landing.nav.platform",
      href: "/features",
      panelEligible: false, // G1 default: no mega panel until counted inventory crosses threshold
      subclusters: [
        { labelKey: "landing.nav.platform.receive", href: "/features/receive" },
        {
          labelKey: "landing.nav.platform.putaway",
          href: "/features/putaway-inventory",
        },
        { labelKey: "landing.nav.platform.pick", href: "/features/pick" },
        {
          labelKey: "landing.nav.platform.packShip",
          href: "/features/pack-ship",
        },
        { labelKey: "landing.nav.platform.returns", href: "/features/returns" },
      ],
    },
    {
      labelKey: "landing.nav.solutions",
      href: "/solutions",
      panelEligible: false,
      subclusters: [
        { labelKey: "landing.nav.solutions.threePl", href: "/solutions/3pl" },
        {
          labelKey: "landing.nav.solutions.brandEcommerce",
          href: "/solutions/brand-ecommerce",
        },
        // G4 tree-test variable: retail-wholesale spoke only if it clears the routing test
        {
          labelKey: "landing.nav.solutions.retailWholesale",
          href: "/solutions/retail-wholesale",
          optional: true,
        },
      ],
    },
    {
      labelKey: "landing.nav.pricing",
      href: "/pricing",
      panelEligible: false,
    },
    {
      labelKey: "landing.nav.customers",
      href: "/customers",
      panelEligible: false,
      subclusters: [
        // Route pattern: one story page per customer slug, e.g. /customers/acme-3pl
        { labelKey: "landing.nav.customers.story", href: "/customers/<slug>" },
      ],
    },
    {
      labelKey: "landing.nav.resources",
      href: "/resources",
      panelEligible: false,
      subclusters: [
        { labelKey: "landing.nav.resources.faq", href: "/faq" },
        { labelKey: "landing.nav.resources.compare", href: "/compare" },
        {
          labelKey: "landing.nav.resources.integrations",
          href: "/integrations",
        },
        { labelKey: "landing.nav.resources.security", href: "/security" },
      ],
    },
    {
      labelKey: "landing.nav.company",
      href: "/about",
      panelEligible: false,
    },
  ] as NavGroup[],

  /** Quiet utility row above/beside the header (§4A utility). */
  utility: {
    contact: {
      labelKey: "landing.nav.utility.contact",
      href: "/contact",
    } as NavEntry,
    // App serves en + id (lib/i18n Locale) — language switcher marker, no href
    locale: {
      labelKey: "landing.nav.utility.locale",
      locales: ["en", "id"] as Locale[],
    },
  },

  /** Header actions: one solid primary + quiet login (§2D, §4C). */
  actions: {
    primaryCta: {
      labelKey: "landing.nav.actions.bookDemo",
      href: "/demo",
    } as NavEntry,
    login: {
      labelKey: "landing.nav.actions.login",
      href: "/login",
    } as NavEntry,
  },

  /** Footer legal row — routed documents, never fragments (§5B). */
  legal: [
    { labelKey: "landing.nav.legal.privacy", href: "/privacy" },
    { labelKey: "landing.nav.legal.terms", href: "/terms" },
    { labelKey: "landing.nav.legal.cookies", href: "/cookies" },
    { labelKey: "landing.nav.legal.dpa", href: "/dpa" },
  ] as NavEntry[],

  /**
   * Announcement bar slot (§2D/§6C.8): contextual semantic notices only —
   * never promo-styled, never carrying nav/login/primary CTA. NOT nav-critical;
   * text is optional and set per-campaign, not from this registry's nav keys.
   */
  announcement: {
    type: "contextual-only",
    navCritical: false,
    textKey: "landing.nav.announcement.text",
  } as const,
};
