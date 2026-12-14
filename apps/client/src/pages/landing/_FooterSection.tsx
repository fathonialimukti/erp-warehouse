import { Link, useLocation } from "react-router";
import { useIntl } from "react-intl";
import appLogoUrl from "../../assets/logo.svg?url";
import {
  navRegistry,
  type NavGroup,
  type NavSubcluster,
} from "../marketing/navRegistry";

/**
 * Marketing footer sitemap.
 *
 * Columns mirror `navRegistry` (the single source of truth): one label maps to
 * exactly one href, and every entry is a crawlable route — no fragment hrefs,
 * no `<slug>` route patterns, no optional spokes whose page does not exist.
 */

type FooterLeaf = { labelKey: string; href: string };
type FooterGroup = { labelKey?: string; links: FooterLeaf[] };
type FooterColumnSpec = {
  heading: { labelKey: string; href?: string };
  groups: FooterGroup[];
};

/**
 * Registry group by label key. Missing groups are skipped (registry drift
 * must never white-screen the footer); surviving columns still render.
 */
const findGroup = (labelKey: string): NavGroup | undefined =>
  navRegistry.groups.find((g) => g.labelKey === labelKey);

/** A real route today: not an optional spoke, not a `<slug>` route pattern. */
const routable = (leaf: NavSubcluster) =>
  !leaf.optional && !leaf.href.includes("<");

const leaves = (g: NavGroup) => (g.subclusters ?? []).filter(routable);

const platform = findGroup("landing.nav.platform");
const solutions = findGroup("landing.nav.solutions");
const resources = findGroup("landing.nav.resources");
const company = findGroup("landing.nav.company");
const customers = findGroup("landing.nav.customers");
const pricing = findGroup("landing.nav.pricing");

const resourceLeaves = resources ? leaves(resources) : [];
/** Support (help) links are kept visually apart from resources / trust links. */
const COLUMNS: FooterColumnSpec[] = [
  ...(platform
    ? [
        {
          heading: { labelKey: platform.labelKey, href: platform.href },
          groups: [{ links: leaves(platform) }],
        } satisfies FooterColumnSpec,
      ]
    : []),
  ...(solutions
    ? [
        {
          heading: { labelKey: solutions.labelKey, href: solutions.href },
          groups: [{ links: leaves(solutions) }],
        } satisfies FooterColumnSpec,
      ]
    : []),
  ...(resources
    ? [
        {
          heading: { labelKey: resources.labelKey, href: resources.href },
          groups: [
            {
              labelKey: "landing.footer.support",
              links: [
                ...resourceLeaves.filter((leaf) => leaf.href === "/faq"),
                navRegistry.utility.contact,
              ],
            },
            {
              labelKey: "landing.nav.trust",
              links: resourceLeaves.filter((leaf) => leaf.href !== "/faq"),
            },
          ],
        } satisfies FooterColumnSpec,
      ]
    : []),
  ...(company
    ? [
        {
          heading: { labelKey: company.labelKey, href: company.href },
          groups: [
            {
              links: [customers, pricing]
                .filter((g): g is NavGroup => Boolean(g))
                .map(({ labelKey, href }) => ({ labelKey, href })),
            },
          ],
        } satisfies FooterColumnSpec,
      ]
    : []),
  {
    heading: { labelKey: "landing.footer.legal" },
    groups: [{ links: navRegistry.legal }],
  },
];

function FooterColumn({ heading, groups }: FooterColumnSpec) {
  const intl = useIntl();
  const { pathname } = useLocation();

  const current = (href: string) =>
    pathname === href ? ("page" as const) : undefined;

  return (
    <div>
      <h2 className="text-sm font-semibold text-foreground">
        {heading.href ? (
          <Link
            to={heading.href}
            aria-current={current(heading.href)}
            className="rounded transition-colors hover:text-accent focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
          >
            {intl.formatMessage({ id: heading.labelKey })}
          </Link>
        ) : (
          intl.formatMessage({ id: heading.labelKey })
        )}
      </h2>

      {groups.map((subgroup, index) => (
        <div key={subgroup.labelKey ?? index} className="mt-4">
          {subgroup.labelKey && (
            <p className="mb-2 text-xs font-semibold text-foreground">
              {intl.formatMessage({ id: subgroup.labelKey })}
            </p>
          )}
          <ul className="space-y-2">
            {subgroup.links.map((leaf) => (
              <li key={leaf.href}>
                <Link
                  to={leaf.href}
                  aria-current={current(leaf.href)}
                  className="rounded text-sm text-muted transition-colors hover:text-accent focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
                >
                  {intl.formatMessage({ id: leaf.labelKey })}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

export function FooterSection() {
  const intl = useIntl();
  const { primaryCta, login } = navRegistry.actions;

  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto max-w-7xl px-6 py-12 lg:px-10 lg:py-14">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-5">
          {COLUMNS.map((column) => (
            <FooterColumn key={column.heading.labelKey} {...column} />
          ))}
        </div>
      </div>

      <div className="border-t border-border">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 py-6 text-center sm:flex-row sm:text-left lg:px-10">
          <div className="flex items-center gap-2">
            <img src={appLogoUrl} alt="WMS" className="size-6" />
            <span className="font-semibold text-foreground">
              {intl.formatMessage({
                id: "landing.nav.logo_alt",
                defaultMessage: "WMS",
              })}
            </span>
          </div>

          <p className="text-sm text-muted">
            {intl.formatMessage(
              {
                id: "landing.footer.copyright",
                defaultMessage:
                  "© {year} Fathoni Ali Mukti · All rights reserved.",
              },
              { year: new Date().getFullYear() },
            )}
          </p>

          <div className="flex items-center gap-5">
            <Link
              to={primaryCta.href}
              className="rounded text-sm font-medium text-accent transition hover:opacity-80 focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
            >
              {intl.formatMessage({ id: primaryCta.labelKey })}
            </Link>
            <Link
              to={login.href}
              className="rounded text-sm font-medium text-muted transition-colors hover:text-accent focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
            >
              {intl.formatMessage({ id: login.labelKey })}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
