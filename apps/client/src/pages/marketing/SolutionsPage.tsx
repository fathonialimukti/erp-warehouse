import { useIntl } from "react-intl";
import { Link } from "react-router";
import { Card } from "@heroui/react";
import { CheckCircleIcon } from "../landing/_LandingIcons";
import { CtaBand, PageHero, SectionHeading } from "./MarketingPageKit";
import { marketingSegments, segmentKey } from "./solutions/segmentRegistry";
import { usePageTitle } from "./usePageTitle";

/**
 * Solutions hub (report §5B): segment index over the same WMS. Segment spokes
 * exist only where the proof differs (G4 default: 3PL / brand-ecommerce,
 * retail-wholesale optional).
 */
function SolutionsPage() {
  const intl = useIntl();
  const t = (id: string) => intl.formatMessage({ id });

  usePageTitle(t("landing.pages.solutions.meta.title"), {
    description: t("landing.pages.solutions.meta.description"),
  });

  return (
    <div data-ai-context={JSON.stringify({ section: "marketing-solutions" })}>
      <PageHero
        eyebrowKey="landing.pages.solutions.hero.eyebrow"
        titleKey="landing.pages.solutions.hero.title"
        leadKey="landing.pages.solutions.hero.lead"
      />

      <section className="bg-background py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <SectionHeading
            eyebrowKey="landing.pages.solutions.segments.eyebrow"
            titleKey="landing.pages.solutions.segments.title"
            leadKey="landing.pages.solutions.segments.lead"
          />
          <div className="grid gap-6 md:grid-cols-3">
            {marketingSegments.map((entry) => {
              const Icon = entry.icon;
              return (
                <Card
                  key={entry.slug}
                  className="flex h-full flex-col border border-border shadow-sm"
                >
                  <Card.Header>
                    <div className="mb-3 flex size-11 items-center justify-center rounded-xl bg-accent/10 text-accent">
                      <Icon className="size-5" />
                    </div>
                    <Card.Title className="text-base font-semibold text-foreground">
                      {t(entry.labelKey)}
                    </Card.Title>
                  </Card.Header>
                  <Card.Content className="flex-1">
                    <p className="text-sm leading-relaxed text-muted">
                      {t(segmentKey(entry, "summary"))}
                    </p>
                  </Card.Content>
                  <Card.Footer>
                    <Link
                      to={`/solutions/${entry.slug}`}
                      className="rounded text-sm font-medium text-accent hover:underline focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
                    >
                      {t("landing.pages.common.learnMore")} →
                    </Link>
                  </Card.Footer>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      <section className="border-t border-border bg-surface py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <SectionHeading
            eyebrowKey="landing.pages.solutions.common.eyebrow"
            titleKey="landing.pages.solutions.common.title"
          />
          <ul className="grid gap-5 md:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <li
                key={item}
                className="rounded-2xl border border-border bg-background p-6"
              >
                <CheckCircleIcon className="size-5 text-success" />
                <h3 className="mt-3 text-sm font-semibold text-foreground">
                  {t(`landing.pages.solutions.common.${item}.title`)}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">
                  {t(`landing.pages.solutions.common.${item}.body`)}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <CtaBand
        titleKey="landing.pages.solutions.cta.title"
        bodyKey="landing.pages.solutions.cta.body"
      />
    </div>
  );
}

export default SolutionsPage;
