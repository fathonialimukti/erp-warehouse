import { Accordion } from "@heroui/react";
import { useIntl } from "react-intl";
import { Link } from "react-router";
import { ChevronDownIcon } from "../landing/_LandingIcons";
import { ContactEmailLink } from "./MarketingPageKit";
import { usePageTitle } from "./usePageTitle";

interface FaqItem {
  /** Stable slug — Accordion/React key and locale suffix. */
  id: string;
  /** Rendered under the answer as a neutral line when a real value is pending. */
  pending?: boolean;
}

interface FaqGroup {
  id: string;
  items: FaqItem[];
}

// Source: docs/marketing/faq-objections.md — answers kept faithful to the doc
// and localized under `landing.pages.faq.item.<id>.*`. Where the doc carries a
// `[PLACEHOLDER]`, the answer stays neutral and links to "contact us".
const FAQ_GROUPS: FaqGroup[] = [
  {
    id: "pricing",
    items: [
      { id: "buyout-vs-saas", pending: true },
      { id: "price-inclusions", pending: true },
      { id: "maintenance-value", pending: true },
    ],
  },
  {
    id: "customization",
    items: [
      { id: "customize-meaning" },
      { id: "customize-limits", pending: true },
    ],
  },
  {
    id: "deployment",
    items: [{ id: "desktop-and-web" }, { id: "data-storage", pending: true }],
  },
  {
    id: "source",
    items: [
      { id: "source-code-delivery", pending: true },
      { id: "license-terms", pending: true },
    ],
  },
  {
    id: "support",
    items: [
      { id: "post-launch-support", pending: true },
      { id: "training", pending: true },
    ],
  },
  {
    id: "delivery",
    items: [
      { id: "timeline", pending: true },
      { id: "data-migration", pending: true },
    ],
  },
  {
    id: "security",
    items: [
      { id: "permissions" },
      { id: "segregation-of-duties", pending: true },
    ],
  },
];

/** Owning page per objection: every answer ends at the page that holds the detail. */
const RELATED: Record<string, { labelKey: string; href: string }> = {
  "buyout-vs-saas": { labelKey: "landing.nav.pricing", href: "/pricing" },
  "price-inclusions": { labelKey: "landing.nav.pricing", href: "/pricing" },
  "maintenance-value": { labelKey: "landing.nav.legal.terms", href: "/terms" },
  "customize-meaning": { labelKey: "landing.nav.features", href: "/features" },
  "customize-limits": { labelKey: "landing.nav.legal.terms", href: "/terms" },
  "desktop-and-web": { labelKey: "landing.nav.features", href: "/features" },
  "data-storage": {
    labelKey: "landing.nav.resources.security",
    href: "/security",
  },
  "source-code-delivery": { labelKey: "landing.nav.pricing", href: "/pricing" },
  "license-terms": { labelKey: "landing.nav.legal.terms", href: "/terms" },
  "post-launch-support": {
    labelKey: "landing.nav.legal.terms",
    href: "/terms",
  },
  training: { labelKey: "landing.nav.features", href: "/features" },
  timeline: { labelKey: "landing.nav.actions.bookDemo", href: "/demo" },
  "data-migration": {
    labelKey: "landing.nav.resources.integrations",
    href: "/integrations",
  },
  permissions: {
    labelKey: "landing.nav.resources.security",
    href: "/security",
  },
  "segregation-of-duties": {
    labelKey: "landing.nav.resources.security",
    href: "/security",
  },
};

function FaqPage() {
  const intl = useIntl();
  const t = (id: string) => intl.formatMessage({ id });
  usePageTitle(t("landing.pages.faq.meta.title"), {
    description: t("landing.pages.faq.meta.description"),
  });

  return (
    <div data-ai-context={JSON.stringify({ section: "marketing-faq" })}>
      <section className="border-b border-border bg-surface py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-widest text-accent">
              {t("landing.pages.faq.hero.eyebrow")}
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground lg:text-4xl">
              {t("landing.pages.faq.hero.title")}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-muted">
              {t("landing.pages.faq.hero.lead")}
            </p>
          </div>
        </div>
      </section>

      <section className="bg-background py-16 lg:py-20">
        <div className="mx-auto max-w-4xl space-y-10 px-6 lg:px-10">
          {FAQ_GROUPS.map((group) => (
            <div key={group.id}>
              <h2 className="mb-4 text-lg font-semibold text-foreground">
                {t(`landing.pages.faq.group.${group.id}.title`)}
              </h2>
              <Accordion variant="surface" className="w-full">
                {group.items.map((item) => (
                  <Accordion.Item key={item.id} id={item.id}>
                    <Accordion.Heading>
                      <Accordion.Trigger>
                        {t(`landing.pages.faq.item.${item.id}.q`)}
                        <Accordion.Indicator>
                          <ChevronDownIcon className="size-4" />
                        </Accordion.Indicator>
                      </Accordion.Trigger>
                    </Accordion.Heading>
                    <Accordion.Panel>
                      <Accordion.Body>
                        <p className="text-sm leading-relaxed text-muted">
                          {t(`landing.pages.faq.item.${item.id}.a`)}
                        </p>
                        {item.pending && (
                          <p className="mt-2 text-sm font-medium text-accent">
                            {t("landing.pages.faq.pending")}
                          </p>
                        )}
                        {RELATED[item.id] && (
                          <Link
                            to={RELATED[item.id].href}
                            className="mt-3 inline-flex rounded text-sm font-medium text-accent hover:underline focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
                          >
                            {intl.formatMessage({
                              id: "landing.pages.faq.related",
                            })}
                            :{" "}
                            {intl.formatMessage({
                              id: RELATED[item.id].labelKey,
                            })}
                          </Link>
                        )}
                      </Accordion.Body>
                    </Accordion.Panel>
                  </Accordion.Item>
                ))}
              </Accordion>
            </div>
          ))}

          <div className="rounded-2xl border border-border bg-surface p-6 text-center">
            <p className="text-sm text-muted">
              {t("landing.pages.faq.footer.intro")}{" "}
              <ContactEmailLink sentenceStart />{" "}
              {t("landing.pages.faq.footer.or")}{" "}
              <Link
                to="/demo"
                className="font-medium text-accent hover:underline"
              >
                {t("landing.pages.faq.footer.demoLink")}
              </Link>
              .
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

export default FaqPage;
