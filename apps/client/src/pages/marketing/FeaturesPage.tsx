import { useIntl } from "react-intl";
import { Link } from "react-router";
import { Card } from "@heroui/react";
import {
  BoxIcon,
  ChartIcon,
  ChecklistIcon,
  CubeIcon,
  DocumentIcon,
  RobotIcon,
} from "../landing/_LandingIcons";
import { CtaBand, PageHero, SectionHeading } from "./MarketingPageKit";
import { marketingModules, moduleKey } from "./features/moduleRegistry";
import { usePageTitle } from "./usePageTitle";

/**
 * Features hub (report §5B): workflow-grouped destination index.
 * Receiving → putaway/inventory → picking → packing/shipping → returns, each
 * preview ending at its routed spoke. Depth lives on the spokes; the hub only
 * orients.
 */

const CAPABILITIES = [
  { icon: DocumentIcon, color: "bg-accent/10 text-accent", suffix: "inbound" },
  { icon: BoxIcon, color: "bg-success/10 text-success", suffix: "stock" },
  { icon: CubeIcon, color: "bg-accent/10 text-accent", suffix: "threeD" },
  {
    icon: ChecklistIcon,
    color: "bg-warning/10 text-warning",
    suffix: "approvals",
  },
  { icon: RobotIcon, color: "bg-accent/10 text-accent", suffix: "ai" },
  { icon: ChartIcon, color: "bg-success/10 text-success", suffix: "reports" },
];

const DETAILS = [1, 2, 3, 4, 5, 6];

function FeaturesPage() {
  const intl = useIntl();
  const t = (id: string) => intl.formatMessage({ id });

  usePageTitle(t("landing.pages.features.meta.title"), {
    description: t("landing.pages.features.meta.description"),
  });

  return (
    <div data-ai-context={JSON.stringify({ section: "marketing-features" })}>
      <PageHero
        eyebrowKey="landing.pages.features.hero.eyebrow"
        titleKey="landing.pages.features.hero.title"
        leadKey="landing.pages.features.hero.lead"
      />

      <section className="bg-background py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <SectionHeading
            eyebrowKey="landing.pages.features.workflow.eyebrow"
            titleKey="landing.pages.features.workflow.title"
            leadKey="landing.pages.features.workflow.lead"
          />

          <ol className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {marketingModules.map((entry, index) => {
              const Icon = entry.icon;
              return (
                <li key={entry.slug}>
                  <Card className="flex h-full flex-col border border-border shadow-sm">
                    <Card.Header>
                      <div className="mb-3 flex items-center justify-between gap-3">
                        <div className="flex size-11 items-center justify-center rounded-xl bg-accent/10 text-accent">
                          <Icon className="size-5" />
                        </div>
                        <span className="text-xs font-semibold text-muted tabular-nums">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                      </div>
                      <Card.Title className="text-base font-semibold text-foreground">
                        {t(entry.labelKey)}
                      </Card.Title>
                    </Card.Header>
                    <Card.Content className="flex-1">
                      <p className="text-sm leading-relaxed text-muted">
                        {t(moduleKey(entry, "summary"))}
                      </p>
                    </Card.Content>
                    <Card.Footer>
                      <Link
                        to={`/features/${entry.slug}`}
                        className="rounded text-sm font-medium text-accent hover:underline focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
                      >
                        {intl.formatMessage(
                          { id: "landing.pages.features.workflow.open" },
                          { module: t(entry.labelKey) },
                        )}{" "}
                        →
                      </Link>
                    </Card.Footer>
                  </Card>
                </li>
              );
            })}

            <li className="flex">
              <div className="flex w-full flex-col justify-between rounded-2xl border border-dashed border-border bg-surface p-6">
                <div>
                  <h3 className="text-base font-semibold text-foreground">
                    {t("landing.pages.features.workflow.more.title")}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    {t("landing.pages.features.workflow.more.body")}
                  </p>
                </div>
                <Link
                  to="/pricing"
                  className="mt-4 rounded text-sm font-medium text-accent hover:underline focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
                >
                  {t("landing.pages.features.workflow.more.link")} →
                </Link>
              </div>
            </li>
          </ol>
        </div>
      </section>

      <section className="border-t border-border bg-surface py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <SectionHeading
            eyebrowKey="landing.pages.features.capabilities.eyebrow"
            titleKey="landing.pages.features.capabilities.title"
          />
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {CAPABILITIES.map((cap) => (
              <Card key={cap.suffix} className="border border-border shadow-sm">
                <Card.Header>
                  <div
                    className={`mb-3 flex size-12 items-center justify-center rounded-xl ${cap.color}`}
                  >
                    <cap.icon className="size-6" />
                  </div>
                  <Card.Title className="text-base font-semibold text-foreground">
                    {t(
                      `landing.pages.features.capabilities.${cap.suffix}.title`,
                    )}
                  </Card.Title>
                </Card.Header>
                <Card.Content>
                  <p className="text-sm leading-relaxed text-muted">
                    {t(
                      `landing.pages.features.capabilities.${cap.suffix}.body`,
                    )}
                  </p>
                </Card.Content>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-border bg-background py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <SectionHeading
            eyebrowKey="landing.pages.features.details.eyebrow"
            titleKey="landing.pages.features.details.title"
          />
          <dl className="grid gap-x-10 gap-y-8 md:grid-cols-2 lg:grid-cols-3">
            {DETAILS.map((item) => (
              <div key={item}>
                <dt className="text-sm font-semibold text-foreground">
                  {t(`landing.pages.features.details.${item}.title`)}
                </dt>
                <dd className="mt-1.5 text-sm leading-relaxed text-muted">
                  {t(`landing.pages.features.details.${item}.body`)}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <CtaBand
        titleKey="landing.pages.features.cta.title"
        bodyKey="landing.pages.features.cta.body"
      />
    </div>
  );
}

export default FeaturesPage;
