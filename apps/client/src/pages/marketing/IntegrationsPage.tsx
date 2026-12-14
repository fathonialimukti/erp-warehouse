import { useIntl } from "react-intl";
import { Chip } from "@heroui/react";
import { CtaBand, PageHero, SectionHeading } from "./MarketingPageKit";
import { usePageTitle } from "./usePageTitle";

/**
 * Integrations hub (report §5B, trust-and-fit routing).
 *
 * Only what the product actually does is listed as available. Third-party
 * integrations that are not documented in the product are scoped separately
 * (OFFER-SPEC §3) and never advertised as out-of-the-box.
 */

type IntegrationStatus = "available" | "scoped";

const INTEGRATIONS: { id: string; status: IntegrationStatus }[] = [
  { id: "xlsx", status: "available" },
  { id: "qr", status: "available" },
  { id: "ai", status: "available" },
  { id: "postgres", status: "available" },
  { id: "notifications", status: "available" },
  { id: "custom", status: "scoped" },
];

function IntegrationsPage() {
  const intl = useIntl();
  const t = (id: string) => intl.formatMessage({ id });

  usePageTitle(t("landing.pages.integrations.meta.title"), {
    description: t("landing.pages.integrations.meta.description"),
  });

  return (
    <div
      data-ai-context={JSON.stringify({ section: "marketing-integrations" })}
    >
      <PageHero
        eyebrowKey="landing.pages.integrations.hero.eyebrow"
        titleKey="landing.pages.integrations.hero.title"
        leadKey="landing.pages.integrations.hero.lead"
      />

      <section className="bg-background py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <SectionHeading
            eyebrowKey="landing.pages.integrations.list.eyebrow"
            titleKey="landing.pages.integrations.list.title"
            leadKey="landing.pages.integrations.list.lead"
          />
          <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {INTEGRATIONS.map((entry) => (
              <li
                key={entry.id}
                className="flex flex-col rounded-2xl border border-border bg-surface p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-sm font-semibold text-foreground">
                    {t(`landing.pages.integrations.items.${entry.id}.title`)}
                  </h3>
                  <Chip
                    color={entry.status === "available" ? "success" : "default"}
                    variant="soft"
                    size="sm"
                  >
                    {t(`landing.pages.integrations.status.${entry.status}`)}
                  </Chip>
                </div>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">
                  {t(`landing.pages.integrations.items.${entry.id}.body`)}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="border-t border-border bg-surface py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <SectionHeading
            eyebrowKey="landing.pages.integrations.how.eyebrow"
            titleKey="landing.pages.integrations.how.title"
          />
          <ol className="grid gap-5 md:grid-cols-3">
            {[1, 2, 3].map((step) => (
              <li
                key={step}
                className="rounded-2xl border border-border bg-background p-5"
              >
                <span className="text-xs font-semibold text-accent tabular-nums">
                  {String(step).padStart(2, "0")}
                </span>
                <h3 className="mt-2 text-sm font-semibold text-foreground">
                  {t(`landing.pages.integrations.how.${step}.title`)}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">
                  {t(`landing.pages.integrations.how.${step}.body`)}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <CtaBand
        titleKey="landing.pages.integrations.cta.title"
        bodyKey="landing.pages.integrations.cta.body"
      />
    </div>
  );
}

export default IntegrationsPage;
