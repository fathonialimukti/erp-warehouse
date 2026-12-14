import { useIntl } from "react-intl";
import { Link } from "react-router";
import { ContactEmailLink, PageHero } from "./MarketingPageKit";
import { legalLastUpdated } from "./marketingConfig";
import { usePageTitle } from "./usePageTitle";

/**
 * Data Processing Agreement summary (report §5B legal set): what a signed DPA
 * covers, who is controller vs processor, and how to request one. It is a
 * marketing summary, not the binding DPA itself.
 */

const SECTIONS = [
  "roles",
  "covers",
  "obligations",
  "subprocessors",
  "transfers",
  "request",
  "changes",
] as const;

function DpaPage() {
  const intl = useIntl();
  const t = (id: string) => intl.formatMessage({ id });
  const date = intl.formatDate(new Date(legalLastUpdated), {
    dateStyle: "long",
  });

  usePageTitle(t("landing.pages.dpa.meta.title"), {
    description: t("landing.pages.dpa.meta.description"),
  });

  return (
    <div
      data-ai-context={JSON.stringify({
        section: "marketing-legal",
        doc: "dpa",
      })}
    >
      <PageHero
        eyebrowKey="landing.nav.legal.dpa"
        titleKey="landing.pages.dpa.hero.title"
        leadKey="landing.pages.dpa.hero.lead"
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
                  {t(`landing.pages.dpa.summary.${item}`)}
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
                    {t(`landing.pages.dpa.sections.${id}.title`)}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <div className="rounded-xl border border-warning/40 bg-warning/10 p-4">
            <p className="text-sm leading-relaxed text-foreground">
              {t("landing.pages.dpa.notice")}
            </p>
          </div>

          {SECTIONS.map((id) => (
            <section key={id} id={id} className="scroll-mt-28">
              <h2 className="text-xl font-bold text-foreground">
                {t(`landing.pages.dpa.sections.${id}.title`)}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                {t(`landing.pages.dpa.sections.${id}.body`)}
              </p>
              {id === "obligations" && (
                <ul className="mt-3 space-y-2">
                  {[1, 2, 3, 4].map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-sm leading-relaxed text-muted"
                    >
                      <span className="mt-2 size-1.5 shrink-0 rounded-full bg-accent" />
                      {t(`landing.pages.dpa.sections.obligations.item.${item}`)}
                    </li>
                  ))}
                </ul>
              )}
              {id === "request" && (
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  <ContactEmailLink sentenceStart />.{" "}
                  {t("landing.pages.legal.more")}{" "}
                  <Link
                    to="/privacy"
                    className="font-medium text-accent hover:underline"
                  >
                    {t("landing.nav.legal.privacy")}
                  </Link>{" "}
                  ·{" "}
                  <Link
                    to="/security"
                    className="font-medium text-accent hover:underline"
                  >
                    {t("landing.nav.resources.security")}
                  </Link>
                </p>
              )}
            </section>
          ))}
        </div>
      </section>
    </div>
  );
}

export default DpaPage;
