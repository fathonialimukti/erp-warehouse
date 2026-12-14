import { useIntl } from "react-intl";
import { Link } from "react-router";
import { Card } from "@heroui/react";
import { CtaBand, PageHero, SectionHeading } from "./MarketingPageKit";
import { usePageTitle } from "./usePageTitle";

/**
 * Compare hub (report §5B, evaluation role).
 *
 * Compares APPROACHES on questions a buyer can verify with any vendor, not
 * named competitors: no claim about another product is made without a source.
 */

const DIMENSIONS = [1, 2, 3, 4, 5, 6];

function ComparePage() {
  const intl = useIntl();
  const t = (id: string) => intl.formatMessage({ id });

  usePageTitle(t("landing.pages.compare.meta.title"), {
    description: t("landing.pages.compare.meta.description"),
  });

  return (
    <div data-ai-context={JSON.stringify({ section: "marketing-compare" })}>
      <PageHero
        eyebrowKey="landing.pages.compare.hero.eyebrow"
        titleKey="landing.pages.compare.hero.title"
        leadKey="landing.pages.compare.hero.lead"
      />

      <section className="bg-background py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <SectionHeading
            eyebrowKey="landing.pages.compare.dimensions.eyebrow"
            titleKey="landing.pages.compare.dimensions.title"
            leadKey="landing.pages.compare.dimensions.lead"
          />
          <div className="grid gap-5 md:grid-cols-2">
            {DIMENSIONS.map((item) => (
              <Card key={item} className="border border-border shadow-sm">
                <Card.Header>
                  <Card.Title className="text-base font-semibold text-foreground">
                    {t(`landing.pages.compare.dimensions.${item}.title`)}
                  </Card.Title>
                </Card.Header>
                <Card.Content>
                  <dl className="space-y-3 text-sm leading-relaxed">
                    <div>
                      <dt className="text-xs font-semibold tracking-wide text-muted uppercase">
                        {t("landing.pages.compare.ask")}
                      </dt>
                      <dd className="mt-1 text-muted">
                        {t(`landing.pages.compare.dimensions.${item}.ask`)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-semibold tracking-wide text-accent uppercase">
                        {t("landing.pages.compare.ours")}
                      </dt>
                      <dd className="mt-1 text-foreground">
                        {t(`landing.pages.compare.dimensions.${item}.ours`)}
                      </dd>
                    </div>
                  </dl>
                </Card.Content>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-border bg-surface py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <SectionHeading
            eyebrowKey="landing.pages.compare.fit.eyebrow"
            titleKey="landing.pages.compare.fit.title"
          />
          <ul className="grid gap-4 md:grid-cols-2">
            {[1, 2, 3].map((item) => (
              <li
                key={item}
                className="rounded-2xl border border-border bg-background p-5 text-sm leading-relaxed text-muted"
              >
                {t(`landing.pages.compare.fit.${item}`)}
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm">
            {[
              { href: "/pricing", labelKey: "landing.nav.pricing" },
              { href: "/security", labelKey: "landing.nav.resources.security" },
              { href: "/faq", labelKey: "landing.nav.resources.faq" },
              { href: "/demo", labelKey: "landing.nav.actions.bookDemo" },
            ].map((link) => (
              <Link
                key={link.href}
                to={link.href}
                className="rounded font-medium text-accent hover:underline focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
              >
                {t(link.labelKey)} →
              </Link>
            ))}
          </div>
        </div>
      </section>

      <CtaBand
        titleKey="landing.pages.compare.cta.title"
        bodyKey="landing.pages.compare.cta.body"
      />
    </div>
  );
}

export default ComparePage;
