import { useIntl } from "react-intl";
import { Link } from "react-router";
import { Card } from "@heroui/react";
import { ArrowRightIcon } from "../landing/_LandingIcons";
import { ContactEmailLink, SectionHeading } from "./MarketingPageKit";
import { usePageTitle } from "./usePageTitle";

const PRINCIPLES = [
  "parity",
  "warehouseNative",
  "visibility",
  "agentAssisted",
  "permissioned",
] as const;

/** Buyer-verifiable claims, each routed to the page that owns the answer. */
const TRUST_STACK = [
  { id: "product", href: "/features", labelKey: "landing.nav.features" },
  { id: "price", href: "/pricing", labelKey: "landing.nav.pricing" },
  {
    id: "security",
    href: "/security",
    labelKey: "landing.nav.resources.security",
  },
  { id: "offer", href: "/terms", labelKey: "landing.nav.legal.terms" },
  { id: "proof", href: "/customers", labelKey: "landing.nav.customers" },
  { id: "contact", href: "/contact", labelKey: "landing.nav.utility.contact" },
];

function AboutPage() {
  const intl = useIntl();
  const t = (id: string) => intl.formatMessage({ id });

  usePageTitle(t("landing.pages.about.meta.title"), {
    description: t("landing.pages.about.meta.description"),
  });

  return (
    <div data-ai-context={JSON.stringify({ section: "marketing-about" })}>
      <section className="border-b border-border bg-surface py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="max-w-3xl">
            <p className="text-xs font-bold uppercase tracking-widest text-accent">
              {t("landing.pages.about.hero.eyebrow")}
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground lg:text-4xl">
              {t("landing.pages.about.hero.title")}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-muted">
              {t("landing.pages.about.hero.blurb")}
            </p>
          </div>
        </div>
      </section>

      <section className="bg-background py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-foreground">
                {t("landing.pages.about.product.title")}
              </h2>
              <p className="mt-4 text-base leading-relaxed text-muted">
                {t("landing.pages.about.product.body1")}
              </p>
              <p className="mt-4 text-base leading-relaxed text-muted">
                {t("landing.pages.about.product.body2")}
              </p>
            </div>

            <div>
              <h2 className="text-2xl font-bold tracking-tight text-foreground">
                {t("landing.pages.about.built.title")}
              </h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {PRINCIPLES.map((id) => (
                  <Card key={id} className="border border-border shadow-sm">
                    <Card.Header>
                      <Card.Title className="text-sm font-semibold text-foreground">
                        {t(`landing.pages.about.principle.${id}.title`)}
                      </Card.Title>
                    </Card.Header>
                    <Card.Content>
                      <p className="text-sm leading-relaxed text-muted">
                        {t(`landing.pages.about.principle.${id}.body`)}
                      </p>
                    </Card.Content>
                  </Card>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-border bg-background py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <SectionHeading
            eyebrowKey="landing.pages.about.trust.eyebrow"
            titleKey="landing.pages.about.trust.title"
            leadKey="landing.pages.about.trust.lead"
          />
          <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {TRUST_STACK.map((item) => (
              <li
                key={item.id}
                className="flex flex-col rounded-2xl border border-border bg-surface p-5"
              >
                <h3 className="text-sm font-semibold text-foreground">
                  {t(`landing.pages.about.trust.${item.id}.title`)}
                </h3>
                <p className="mt-1.5 flex-1 text-sm leading-relaxed text-muted">
                  {t(`landing.pages.about.trust.${item.id}.body`)}
                </p>
                <Link
                  to={item.href}
                  className="mt-4 inline-flex items-center gap-1.5 rounded text-sm font-medium text-accent hover:underline focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
                >
                  {t(item.labelKey)}
                  <ArrowRightIcon className="size-3.5" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="border-t border-border bg-surface py-14">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="flex flex-col items-start justify-between gap-4 rounded-2xl bg-background p-6 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-semibold text-foreground">
                {t("landing.pages.about.closing.title")}
              </h2>
              <p className="mt-1 text-sm text-muted">
                {t("landing.pages.about.closing.body")}
              </p>
            </div>
            <ContactEmailLink
              sentenceStart
              className="shrink-0 text-sm font-semibold text-accent transition hover:opacity-80"
            />
          </div>
        </div>
      </section>
    </div>
  );
}

export default AboutPage;
