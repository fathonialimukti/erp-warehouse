import { useIntl } from "react-intl";
import { Link } from "react-router";
import { legalLastUpdated } from "./marketingConfig";
import { usePageTitle } from "./usePageTitle";

/** Section ids double as TOC anchors and locale suffixes. */
const SECTIONS = [
  "collect",
  "retention",
  "access",
  "security",
  "rights",
  "compliance",
  "contact",
] as const;

const COLLECT = ["master", "transactional", "user", "system"] as const;
const RETENTION = [
  "transactions",
  "activity",
  "system",
  "accounts",
  "backup",
] as const;
const ACCESS = [1, 2, 3] as const;
const SECURITY = [1, 2, 3, 4] as const;
const RIGHTS = [1, 2, 3] as const;
const COMPLIANCE = ["gdpr", "sox", "iso27001"] as const;

function PrivacyPage() {
  const intl = useIntl();
  const t = (id: string) => intl.formatMessage({ id });
  const date = intl.formatDate(new Date(legalLastUpdated), {
    dateStyle: "long",
  });

  usePageTitle(t("landing.pages.privacy.meta.title"), {
    description: t("landing.pages.privacy.meta.description"),
  });

  return (
    <div data-ai-context={JSON.stringify({ section: "marketing-privacy" })}>
      <section className="border-b border-border bg-surface py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-widest text-accent">
              {t("landing.pages.privacy.hero.eyebrow")}
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground lg:text-4xl">
              {t("landing.pages.privacy.hero.title")}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-muted">
              {t("landing.pages.privacy.hero.lead")}
            </p>
          </div>
        </div>
      </section>

      <section className="bg-background py-16 lg:py-20">
        <div className="mx-auto max-w-4xl space-y-12 px-6 lg:px-10">
          <div className="rounded-2xl border border-border bg-surface p-6">
            <h2 className="text-base font-semibold text-foreground">
              {t("landing.pages.legal.summary")}
            </h2>
            <ul className="mt-3 space-y-2 text-sm leading-relaxed text-foreground">
              {[1, 2, 3].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-accent" />
                  {t(`landing.pages.privacy.summary.${item}`)}
                </li>
              ))}
            </ul>
            <p className="mt-4 border-t border-border pt-3 text-xs text-muted">
              {intl.formatMessage(
                { id: "landing.pages.legal.updated" },
                { date },
              )}
            </p>
          </div>

          <nav aria-label={t("landing.pages.legal.toc")}>
            <p className="text-xs font-semibold tracking-wide text-muted uppercase">
              {t("landing.pages.legal.toc")}
            </p>
            <ol className="mt-2 flex flex-wrap gap-x-5 gap-y-1.5 text-sm">
              {SECTIONS.map((id) => (
                <li key={id}>
                  <a href={`#${id}`} className="text-accent hover:underline">
                    {t(`landing.pages.privacy.section.${id}.title`)}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <div>
            <h2
              id="collect"
              className="scroll-mt-28 text-xl font-bold text-foreground"
            >
              {t("landing.pages.privacy.section.collect.title")}
            </h2>
            <dl className="mt-4 space-y-4">
              {COLLECT.map((id) => (
                <div
                  key={id}
                  className="rounded-xl border border-border bg-surface p-4"
                >
                  <dt className="text-sm font-semibold text-foreground">
                    {t(`landing.pages.privacy.collect.${id}.label`)}
                  </dt>
                  <dd className="mt-1 text-sm leading-relaxed text-muted">
                    {t(`landing.pages.privacy.collect.${id}.value`)}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div>
            <h2
              id="retention"
              className="scroll-mt-28 text-xl font-bold text-foreground"
            >
              {t("landing.pages.privacy.section.retention.title")}
            </h2>
            <div className="mt-4 overflow-x-auto rounded-xl border border-border">
              <table className="w-full text-left text-sm">
                <thead className="bg-surface-secondary text-foreground">
                  <tr>
                    <th className="px-4 py-3 font-semibold">
                      {t("landing.pages.privacy.table.type")}
                    </th>
                    <th className="px-4 py-3 font-semibold">
                      {t("landing.pages.privacy.table.retention")}
                    </th>
                    <th className="px-4 py-3 font-semibold">
                      {t("landing.pages.privacy.table.rationale")}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {RETENTION.map((id) => (
                    <tr key={id} className="border-t border-border">
                      <td className="px-4 py-3 text-foreground">
                        {t(`landing.pages.privacy.retention.${id}.type`)}
                      </td>
                      <td className="px-4 py-3 text-foreground tabular-nums">
                        {t(`landing.pages.privacy.retention.${id}.period`)}
                      </td>
                      <td className="px-4 py-3 text-muted">
                        {t(`landing.pages.privacy.retention.${id}.why`)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              {t("landing.pages.privacy.retention.note")}
            </p>
          </div>

          <div>
            <h2
              id="access"
              className="scroll-mt-28 text-xl font-bold text-foreground"
            >
              {t("landing.pages.privacy.section.access.title")}
            </h2>
            <ul className="mt-4 space-y-2">
              {ACCESS.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 text-sm leading-relaxed text-muted"
                >
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-accent" />
                  {t(`landing.pages.privacy.access.${item}`)}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2
              id="security"
              className="scroll-mt-28 text-xl font-bold text-foreground"
            >
              {t("landing.pages.privacy.section.security.title")}
            </h2>
            <ul className="mt-4 space-y-2">
              {SECURITY.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 text-sm leading-relaxed text-muted"
                >
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-accent" />
                  {t(`landing.pages.privacy.security.${item}`)}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2
              id="rights"
              className="scroll-mt-28 text-xl font-bold text-foreground"
            >
              {t("landing.pages.privacy.section.rights.title")}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              {t("landing.pages.privacy.rights.intro")}
            </p>
            <ul className="mt-3 space-y-2">
              {RIGHTS.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 text-sm leading-relaxed text-muted"
                >
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-accent" />
                  {t(`landing.pages.privacy.rights.${item}`)}
                </li>
              ))}
            </ul>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              {t("landing.pages.privacy.rights.outro")}
            </p>
          </div>

          <div>
            <h2
              id="compliance"
              className="scroll-mt-28 text-xl font-bold text-foreground"
            >
              {t("landing.pages.privacy.section.compliance.title")}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              {t("landing.pages.privacy.compliance.intro")}
            </p>
            <div className="mt-3 grid gap-4 sm:grid-cols-3">
              {COMPLIANCE.map((id) => (
                <div
                  key={id}
                  className="rounded-xl border border-border bg-surface p-4"
                >
                  <p className="text-sm font-semibold text-foreground">
                    {t(`landing.pages.privacy.compliance.${id}.name`)}
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-muted">
                    {t(`landing.pages.privacy.compliance.${id}.detail`)}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h2
              id="contact"
              className="scroll-mt-28 text-xl font-bold text-foreground"
            >
              {t("landing.pages.privacy.section.contact.title")}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              {t("landing.pages.privacy.contact.body")}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              {t("landing.pages.privacy.cookiesLink")}{" "}
              <Link
                to="/cookies"
                className="font-medium text-accent hover:underline"
              >
                {t("landing.nav.legal.cookies")}
              </Link>
              .
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

export default PrivacyPage;
