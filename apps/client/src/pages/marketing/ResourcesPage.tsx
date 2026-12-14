import { useIntl } from "react-intl";
import { Link } from "react-router";
import { Card } from "@heroui/react";
import { CtaBand, PageHero, SectionHeading } from "./MarketingPageKit";
import { usePageTitle } from "./usePageTitle";

/**
 * Resources hub (navRegistry points here). Not a separate spec page: it is the
 * index over the routed trust-and-fit destinations so the header never leads
 * to a dead end.
 */
const RESOURCES = [
  { id: "faq", href: "/faq", labelKey: "landing.nav.resources.faq" },
  {
    id: "compare",
    href: "/compare",
    labelKey: "landing.nav.resources.compare",
  },
  {
    id: "integrations",
    href: "/integrations",
    labelKey: "landing.nav.resources.integrations",
  },
  {
    id: "security",
    href: "/security",
    labelKey: "landing.nav.resources.security",
  },
  { id: "customers", href: "/customers", labelKey: "landing.nav.customers" },
  { id: "about", href: "/about", labelKey: "landing.nav.company" },
  { id: "contact", href: "/contact", labelKey: "landing.nav.utility.contact" },
];

function ResourcesPage() {
  const intl = useIntl();
  const t = (id: string) => intl.formatMessage({ id });

  usePageTitle(t("landing.pages.resources.meta.title"), {
    description: t("landing.pages.resources.meta.description"),
  });

  return (
    <div data-ai-context={JSON.stringify({ section: "marketing-resources" })}>
      <PageHero
        eyebrowKey="landing.nav.resources"
        titleKey="landing.pages.resources.hero.title"
        leadKey="landing.pages.resources.hero.lead"
      />

      <section className="bg-background py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <SectionHeading
            eyebrowKey="landing.pages.resources.index.eyebrow"
            titleKey="landing.pages.resources.index.title"
          />
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {RESOURCES.map((item) => (
              <li key={item.id} className="flex">
                <Card className="flex h-full w-full flex-col border border-border shadow-sm">
                  <Card.Header>
                    <Card.Title className="text-base font-semibold text-foreground">
                      {t(item.labelKey)}
                    </Card.Title>
                  </Card.Header>
                  <Card.Content className="flex-1">
                    <p className="text-sm leading-relaxed text-muted">
                      {t(`landing.pages.resources.items.${item.id}`)}
                    </p>
                  </Card.Content>
                  <Card.Footer>
                    <Link
                      to={item.href}
                      className="rounded text-sm font-medium text-accent hover:underline focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
                    >
                      {t("landing.pages.common.learnMore")} →
                    </Link>
                  </Card.Footer>
                </Card>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <CtaBand
        titleKey="landing.pages.resources.cta.title"
        bodyKey="landing.pages.resources.cta.body"
      />
    </div>
  );
}

export default ResourcesPage;
