import { useIntl } from "react-intl";
import { useNavigate } from "react-router";
import { Button, Card, Chip } from "@heroui/react";
import { ArrowRightIcon, CheckCircleIcon } from "../landing/_LandingIcons";
import { pricingTiers } from "./marketingConfig";
import {
  ContactEmailLink,
  CtaBand,
  PageHero,
  SectionHeading,
} from "./MarketingPageKit";
import { usePageTitle } from "./usePageTitle";

/**
 * Pricing (report §5B): Model N default while G2 is undecided — the four-part
 * explainer anatomy (core / modules / volume / onboarding) is the spine, with
 * no invented tiers. The published starting points are the real figures
 * already published in the locales; final scope is quoted after discovery.
 */

const ANATOMY_PARTS = [1, 2, 3, 4];

function PricingPage() {
  const intl = useIntl();
  const navigate = useNavigate();
  const t = (id: string) => intl.formatMessage({ id });

  usePageTitle(t("landing.pages.pricing.meta.title"), {
    description: t("landing.pages.pricing.meta.description"),
  });

  return (
    <div data-ai-context={JSON.stringify({ section: "marketing-pricing" })}>
      <PageHero
        eyebrowKey="landing.pages.pricing.hero.eyebrow"
        titleKey="landing.pages.pricing.hero.title"
        leadKey="landing.pages.pricing.hero.lead"
      />

      <section className="bg-background py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <SectionHeading
            eyebrowKey="landing.pages.pricing.anatomy.eyebrow"
            titleKey="landing.pages.pricing.anatomy.title"
            leadKey="landing.pages.pricing.anatomy.lead"
          />
          <div className="grid gap-6 md:grid-cols-2">
            {ANATOMY_PARTS.map((part) => (
              <Card key={part} className="border border-border shadow-sm">
                <Card.Header>
                  <span className="mb-2 text-xs font-semibold text-accent tabular-nums">
                    {String(part).padStart(2, "0")}
                  </span>
                  <Card.Title className="text-lg font-semibold text-foreground">
                    {t(`landing.pages.pricing.part.${part}.title`)}
                  </Card.Title>
                </Card.Header>
                <Card.Content>
                  <p className="text-sm leading-relaxed text-muted">
                    {t(`landing.pages.pricing.part.${part}.body`)}
                  </p>
                  <p className="mt-4 text-xs font-semibold tracking-wide text-foreground uppercase">
                    {t("landing.pages.pricing.part.drivers")}
                  </p>
                  <ul className="mt-2 space-y-1.5">
                    {[1, 2].map((driver) => (
                      <li
                        key={driver}
                        className="flex items-start gap-2 text-sm leading-relaxed text-foreground"
                      >
                        <span className="mt-2 size-1.5 shrink-0 rounded-full bg-accent" />
                        {t(
                          `landing.pages.pricing.part.${part}.driver.${driver}`,
                        )}
                      </li>
                    ))}
                  </ul>
                </Card.Content>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-border bg-surface py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <SectionHeading
            eyebrowKey="landing.pages.pricing.starting.eyebrow"
            titleKey="landing.pages.pricing.starting.title"
            leadKey="landing.pages.pricing.starting.lead"
          />
          <div className="grid gap-6 lg:grid-cols-3">
            {pricingTiers.map((tier) => (
              <Card
                key={tier.id}
                className={`flex flex-col shadow-sm ${
                  tier.highlighted
                    ? "border-2 border-accent"
                    : "border border-border"
                }`}
              >
                <Card.Header>
                  <div className="flex items-center justify-between gap-3">
                    <Card.Title className="text-lg font-semibold text-foreground">
                      {t(`landing.pages.pricing.tier.${tier.id}.name`)}
                    </Card.Title>
                    {tier.highlighted && (
                      <Chip color="accent" variant="soft" size="sm">
                        {t("landing.pages.pricing.mostCommon")}
                      </Chip>
                    )}
                  </div>
                  <Card.Description className="text-sm text-muted">
                    {t(`landing.pages.pricing.tier.${tier.id}.audience`)}
                  </Card.Description>
                </Card.Header>

                <Card.Content className="flex-1">
                  <p className="text-2xl font-bold tracking-tight text-foreground tabular-nums">
                    {t(`landing.pages.pricing.tier.${tier.id}.price`)}
                  </p>
                  <p className="mt-1 text-xs font-medium tracking-wide text-muted">
                    {t(`landing.pages.pricing.tier.${tier.id}.priceNote`)}
                  </p>

                  <ul className="mt-6 space-y-2.5">
                    {Array.from(
                      { length: tier.inclusionCount },
                      (_, i) => i + 1,
                    ).map((n) => (
                      <li key={n} className="flex items-start gap-2.5">
                        <CheckCircleIcon className="mt-0.5 size-4 shrink-0 text-success" />
                        <span className="text-sm leading-relaxed text-foreground">
                          {t(
                            `landing.pages.pricing.tier.${tier.id}.inclusion.${n}`,
                          )}
                        </span>
                      </li>
                    ))}
                  </ul>
                </Card.Content>

                <Card.Footer>
                  <Button
                    fullWidth
                    variant={tier.highlighted ? "primary" : "secondary"}
                    onPress={() => navigate("/contact")}
                  >
                    {t("landing.pages.pricing.tierCta")}
                    <ArrowRightIcon className="size-4" />
                  </Button>
                </Card.Footer>
              </Card>
            ))}
          </div>

          <div className="mx-auto mt-12 max-w-3xl rounded-2xl border border-border bg-background p-6">
            <h2 className="text-base font-semibold text-foreground">
              {t("landing.pages.pricing.buyout.title")}
            </h2>
            <ul className="mt-3 space-y-2 text-sm leading-relaxed text-muted">
              {[1, 2, 3, 4].map((item) => (
                <li key={item}>{t(`landing.pages.pricing.buyout.${item}`)}</li>
              ))}
            </ul>
            <p className="mt-4 border-t border-border pt-4 text-sm leading-relaxed text-foreground">
              {t("landing.pages.pricing.scopeNote")}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              {t("landing.pages.pricing.foundingNote")}
            </p>
            <p className="mt-4 text-sm leading-relaxed text-muted">
              {t("landing.pages.pricing.buyout.email")}{" "}
              <ContactEmailLink sentenceStart />.
            </p>
          </div>
        </div>
      </section>

      <CtaBand
        titleKey="landing.pages.pricing.cta.title"
        bodyKey="landing.pages.pricing.cta.body"
      />
    </div>
  );
}

export default PricingPage;
