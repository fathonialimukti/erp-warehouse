import { useIntl } from "react-intl";
import { Link, useNavigate } from "react-router";
import { Button } from "@heroui/react";
import { contactEmail, isContactEmailPlaceholder } from "./marketingConfig";

/**
 * Shared building blocks for the routed marketing pages (report §5B).
 *
 * Every visible string is an i18n KEY resolved through react-intl
 * (`landing.pages.*` in locales/en.json + id.json) — never a literal.
 */

export interface Crumb {
  labelKey: string;
  /** Omitted on the current page (rendered with `aria-current="page"`). */
  href?: string;
}

function useT() {
  const intl = useIntl();
  return (id: string) => intl.formatMessage({ id });
}

/** Hub > Module breadcrumb trail (WCAG 2.4.5 multiple ways, §6D). */
export function Breadcrumbs({ items }: { items: Crumb[] }) {
  const t = useT();
  return (
    <nav aria-label={t("landing.pages.common.breadcrumb")} className="mb-6">
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
        {items.map((item, index) => (
          <li key={item.labelKey} className="flex items-center gap-2">
            {item.href ? (
              <Link
                to={item.href}
                className="rounded text-muted transition-colors hover:text-accent focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
              >
                {t(item.labelKey)}
              </Link>
            ) : (
              <span aria-current="page" className="font-medium text-foreground">
                {t(item.labelKey)}
              </span>
            )}
            {index < items.length - 1 && (
              <span aria-hidden="true" className="text-muted">
                /
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

interface PageHeroProps {
  eyebrowKey: string;
  titleKey: string;
  leadKey: string;
  crumbs?: Crumb[];
}

/** Routed-page hero: optional breadcrumbs, eyebrow, one h1, one lead. */
export function PageHero({
  eyebrowKey,
  titleKey,
  leadKey,
  crumbs,
}: PageHeroProps) {
  const t = useT();
  return (
    <section className="border-b border-border bg-surface py-16 lg:py-20">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        {crumbs ? <Breadcrumbs items={crumbs} /> : null}
        <p className="text-xs font-bold tracking-widest text-accent uppercase">
          {t(eyebrowKey)}
        </p>
        <h1 className="mt-2 max-w-3xl text-3xl font-bold tracking-tight text-foreground lg:text-4xl">
          {t(titleKey)}
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted">
          {t(leadKey)}
        </p>
      </div>
    </section>
  );
}

interface SectionHeadingProps {
  eyebrowKey?: string;
  titleKey: string;
  leadKey?: string;
}

export function SectionHeading({
  eyebrowKey,
  titleKey,
  leadKey,
}: SectionHeadingProps) {
  const t = useT();
  return (
    <div className="mb-8 max-w-3xl">
      {eyebrowKey ? (
        <p className="text-xs font-bold tracking-widest text-accent uppercase">
          {t(eyebrowKey)}
        </p>
      ) : null}
      <h2 className="mt-2 text-2xl font-bold tracking-tight text-foreground lg:text-3xl">
        {t(titleKey)}
      </h2>
      {leadKey ? (
        <p className="mt-3 text-base leading-relaxed text-muted">
          {t(leadKey)}
        </p>
      ) : null}
    </div>
  );
}

interface CtaBandProps {
  titleKey: string;
  bodyKey: string;
}

/** Closing CTA: one solid primary (Book a Demo) + one quiet text link. */
export function CtaBand({ titleKey, bodyKey }: CtaBandProps) {
  const t = useT();
  const navigate = useNavigate();
  return (
    <section className="border-t border-border bg-surface py-14">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="flex flex-col items-start justify-between gap-6 rounded-2xl border border-border bg-background p-8 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-semibold text-foreground">
              {t(titleKey)}
            </h2>
            <p className="mt-1 max-w-xl text-sm leading-relaxed text-muted">
              {t(bodyKey)}
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-4">
            <Button
              variant="primary"
              onPress={() => navigate("/demo")}
              className="min-h-11"
            >
              {t("landing.pages.common.bookDemo")}
            </Button>
            <Link
              to="/contact"
              className="rounded text-sm font-medium text-muted transition-colors hover:text-accent focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
            >
              {t("landing.pages.common.talkToUs")}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

interface ContactEmailLinkProps {
  /** Capitalize the first word when the phrase starts a sentence. */
  sentenceStart?: boolean;
  className?: string;
}

/**
 * "Email <address>" phrase, or a contact-form link while the configured
 * address is still the example.com placeholder — never a fake mailto.
 */
export function ContactEmailLink({
  sentenceStart = false,
  className = "font-medium text-accent hover:underline",
}: ContactEmailLinkProps) {
  const t = useT();
  const cap = sentenceStart ? " first-letter:uppercase" : "";
  if (isContactEmailPlaceholder) {
    return (
      <Link to="/contact" className={`${className}${cap}`}>
        {t("landing.pages.common.useContactForm")}
      </Link>
    );
  }
  return (
    <span className={cap}>
      {t("landing.pages.common.emailWord")}{" "}
      <a href={`mailto:${contactEmail}`} className={className}>
        {contactEmail}
      </a>
    </span>
  );
}

/** Inline accent link used inside prose blocks. */
export function ProseLink({
  href,
  labelKey,
}: {
  href: string;
  labelKey: string;
}) {
  const t = useT();
  return (
    <Link
      to={href}
      className="rounded font-medium text-accent hover:underline focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
    >
      {t(labelKey)}
    </Link>
  );
}
