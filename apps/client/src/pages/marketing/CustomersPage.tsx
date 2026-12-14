import { useIntl } from "react-intl";
import { Link } from "react-router";
import { Card } from "@heroui/react";
import { CheckCircleIcon, QuotesIcon } from "../landing/_LandingIcons";
import { CtaBand, PageHero, SectionHeading } from "./MarketingPageKit";
import { usePageTitle } from "./usePageTitle";

/**
 * Customers hub (report §5B, proof role). No fabricated proof: the founding
 * partner program is the honest offer until a consented, dated story exists.
 */
function CustomersPage() {
  const intl = useIntl();
  const t = (id: string) => intl.formatMessage({ id });

  usePageTitle(t("landing.pages.customers.meta.title"), {
    description: t("landing.pages.customers.meta.description"),
  });

  return (
    <div data-ai-context={JSON.stringify({ section: "marketing-customers" })}>
      <PageHero
        eyebrowKey="landing.pages.customers.hero.eyebrow"
        titleKey="landing.pages.customers.hero.title"
        leadKey="landing.pages.customers.hero.lead"
      />

      <section className="bg-background py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
            <div className="rounded-2xl border border-accent/40 bg-accent/5 p-6 lg:p-8">
              <p className="text-xs font-bold tracking-widest text-accent uppercase">
                {t("landing.pages.customers.partner.eyebrow")}
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-foreground">
                {t("landing.pages.customers.partner.title")}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-foreground">
                {t("landing.pages.pricing.foundingNote")}
              </p>
              <Link
                to="/contact"
                className="mt-5 inline-flex min-h-11 items-center rounded text-sm font-semibold text-accent hover:underline focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
              >
                {t("landing.pages.customers.partner.link")} →
              </Link>
            </div>

            <div>
              <SectionHeading
                eyebrowKey="landing.pages.customers.included.eyebrow"
                titleKey="landing.pages.customers.included.title"
              />
              <ul className="space-y-4">
                {[1, 2, 3].map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <CheckCircleIcon className="mt-0.5 size-5 shrink-0 text-success" />
                    <span className="text-sm leading-relaxed text-foreground">
                      {t(`landing.pages.customers.included.${item}`)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <Card className="mt-10 border border-border shadow-sm">
            <Card.Header>
              <div className="mb-2 flex size-11 items-center justify-center rounded-xl bg-accent/10 text-accent">
                <QuotesIcon className="size-5" />
              </div>
              <Card.Title className="text-base font-semibold text-foreground">
                {t("landing.pages.customers.empty.title")}
              </Card.Title>
              <Card.Description className="text-sm text-muted">
                {t("landing.pages.customers.empty.body")}
              </Card.Description>
            </Card.Header>
            <Card.Content>
              <Link
                to="/demo"
                className="rounded text-sm font-medium text-accent hover:underline focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
              >
                {t("landing.pages.common.bookDemo")} →
              </Link>
            </Card.Content>
          </Card>
        </div>
      </section>

      <CtaBand
        titleKey="landing.pages.customers.cta.title"
        bodyKey="landing.pages.customers.cta.body"
      />
    </div>
  );
}

export default CustomersPage;
