import { useIntl } from "react-intl";
import { Link } from "react-router";
import { ContactEmailLink, PageHero } from "./MarketingPageKit";
import { legalLastUpdated } from "./marketingConfig";
import { usePageTitle } from "./usePageTitle";

/**
 * Cookie policy (report §5B/§6H): summary-first, sentence case, TOC, dated.
 * Table rows are grounded in the cookies the code actually sets:
 * access_token + csrf_token (server), app-locale (lib/i18n.ts).
 */

const COOKIE_ROWS = [
  {
    name: "access_token",
    purposeKey: "session",
    durationKey: "session",
    typeKey: "essential",
  },
  {
    name: "csrf_token",
    purposeKey: "csrf",
    durationKey: "csrf",
    typeKey: "essential",
  },
  {
    name: "app-locale",
    purposeKey: "locale",
    durationKey: "locale",
    typeKey: "preference",
  },
];

const SECTIONS = [
  "what",
  "cookies",
  "storage",
  "notUsed",
  "manage",
  "consent",
  "changes",
] as const;

function CookiesPage() {
  const intl = useIntl();
  const t = (id: string) => intl.formatMessage({ id });
  const date = intl.formatDate(new Date(legalLastUpdated), {
    dateStyle: "long",
  });

  usePageTitle(t("landing.pages.cookies.meta.title"), {
    description: t("landing.pages.cookies.meta.description"),
  });

  return (
    <div
      data-ai-context={JSON.stringify({
        section: "marketing-legal",
        doc: "cookies",
      })}
    >
      <PageHero
        eyebrowKey="landing.nav.legal.cookies"
        titleKey="landing.pages.cookies.hero.title"
        leadKey="landing.pages.cookies.hero.lead"
      />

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
                  {t(`landing.pages.cookies.summary.${item}`)}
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
                    {t(`landing.pages.cookies.sections.${id}.title`)}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <section id="what" className="scroll-mt-28">
            <h2 className="text-xl font-bold text-foreground">
              {t("landing.pages.cookies.sections.what.title")}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              {t("landing.pages.cookies.sections.what.body")}
            </p>
          </section>

          <section id="cookies" className="scroll-mt-28">
            <h2 className="text-xl font-bold text-foreground">
              {t("landing.pages.cookies.sections.cookies.title")}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              {t("landing.pages.cookies.sections.cookies.body")}
            </p>
            <div className="mt-4 overflow-x-auto rounded-xl border border-border">
              <table className="w-full text-left text-sm">
                <thead className="bg-surface-secondary text-foreground">
                  <tr>
                    <th className="px-4 py-3 font-semibold">
                      {t("landing.pages.cookies.table.name")}
                    </th>
                    <th className="px-4 py-3 font-semibold">
                      {t("landing.pages.cookies.table.purpose")}
                    </th>
                    <th className="px-4 py-3 font-semibold">
                      {t("landing.pages.cookies.table.duration")}
                    </th>
                    <th className="px-4 py-3 font-semibold">
                      {t("landing.pages.cookies.table.type")}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {COOKIE_ROWS.map((row) => (
                    <tr key={row.name} className="border-t border-border">
                      <td className="px-4 py-3 font-mono text-xs text-foreground">
                        {row.name}
                      </td>
                      <td className="px-4 py-3 text-muted">
                        {t(
                          `landing.pages.cookies.rows.${row.purposeKey}.purpose`,
                        )}
                      </td>
                      <td className="px-4 py-3 text-foreground">
                        {t(
                          `landing.pages.cookies.rows.${row.durationKey}.duration`,
                        )}
                      </td>
                      <td className="px-4 py-3 text-foreground">
                        {t(`landing.pages.cookies.types.${row.typeKey}`)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              {t("landing.pages.cookies.sections.cookies.note")}
            </p>
          </section>

          <section id="storage" className="scroll-mt-28">
            <h2 className="text-xl font-bold text-foreground">
              {t("landing.pages.cookies.sections.storage.title")}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              {t("landing.pages.cookies.sections.storage.body")}
            </p>
          </section>

          <section id="notUsed" className="scroll-mt-28">
            <h2 className="text-xl font-bold text-foreground">
              {t("landing.pages.cookies.sections.notUsed.title")}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              {t("landing.pages.cookies.sections.notUsed.body")}
            </p>
          </section>

          <section id="manage" className="scroll-mt-28">
            <h2 className="text-xl font-bold text-foreground">
              {t("landing.pages.cookies.sections.manage.title")}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              {t("landing.pages.cookies.sections.manage.body")}
            </p>
          </section>

          <section id="consent" className="scroll-mt-28">
            <h2 className="text-xl font-bold text-foreground">
              {t("landing.pages.cookies.sections.consent.title")}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              {t("landing.pages.cookies.sections.consent.body")}
            </p>
          </section>

          <section id="changes" className="scroll-mt-28">
            <h2 className="text-xl font-bold text-foreground">
              {t("landing.pages.cookies.sections.changes.title")}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              {t("landing.pages.cookies.sections.changes.body")}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              {t("landing.pages.legal.contactBody")}{" "}
              <ContactEmailLink sentenceStart />.{" "}
              {t("landing.pages.legal.more")}{" "}
              <Link
                to="/privacy"
                className="font-medium text-accent hover:underline"
              >
                {t("landing.nav.legal.privacy")}
              </Link>
              .
            </p>
          </section>
        </div>
      </section>
    </div>
  );
}

export default CookiesPage;
