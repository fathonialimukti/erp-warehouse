import { useIntl } from "react-intl";
import { legalLastUpdated } from "./marketingConfig";
import { ContactEmailLink } from "./MarketingPageKit";
import { usePageTitle } from "./usePageTitle";

const SECTIONS = [
  { id: "buyout", pending: false },
  { id: "license", pending: true },
  { id: "source", pending: true },
  { id: "support", pending: true },
  { id: "customization", pending: true },
  { id: "payment", pending: true },
];

function TermsPage() {
  const intl = useIntl();
  const t = (id: string) => intl.formatMessage({ id });
  const date = intl.formatDate(new Date(legalLastUpdated), {
    dateStyle: "long",
  });

  usePageTitle(t("landing.pages.terms.meta.title"), {
    description: t("landing.pages.terms.meta.description"),
  });

  return (
    <div data-ai-context={JSON.stringify({ section: "marketing-terms" })}>
      <section className="border-b border-border bg-surface py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-widest text-accent">
              {t("landing.pages.terms.hero.eyebrow")}
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground lg:text-4xl">
              {t("landing.pages.terms.hero.title")}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-muted">
              {t("landing.pages.terms.hero.lead")}
            </p>
          </div>
        </div>
      </section>

      <section className="bg-background py-16 lg:py-20">
        <div className="mx-auto max-w-4xl px-6 lg:px-10">
          <div className="rounded-2xl border border-border bg-surface p-6">
            <h2 className="text-base font-semibold text-foreground">
              {t("landing.pages.legal.summary")}
            </h2>
            <ul className="mt-3 space-y-2 text-sm leading-relaxed text-foreground">
              {[1, 2, 3].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-accent" />
                  {t(`landing.pages.terms.summary.${item}`)}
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

          <nav aria-label={t("landing.pages.legal.toc")} className="mt-8">
            <p className="text-xs font-semibold tracking-wide text-muted uppercase">
              {t("landing.pages.legal.toc")}
            </p>
            <ol className="mt-2 flex flex-wrap gap-x-5 gap-y-1.5 text-sm">
              {SECTIONS.map((section) => (
                <li key={section.id}>
                  <a
                    href={`#${section.id}`}
                    className="text-accent hover:underline"
                  >
                    {t(`landing.pages.terms.section.${section.id}.title`)}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <div className="mt-8 mb-8 rounded-xl border border-warning/40 bg-warning/10 p-4">
            <p className="text-sm leading-relaxed text-foreground">
              <span className="font-semibold">
                {t("landing.pages.terms.draft.label")}
              </span>{" "}
              {t("landing.pages.terms.draft.body")}
            </p>
          </div>

          <div className="space-y-8">
            {SECTIONS.map((section) => (
              <div key={section.id} id={section.id} className="scroll-mt-28">
                <h2 className="text-lg font-semibold text-foreground">
                  {t(`landing.pages.terms.section.${section.id}.title`)}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {t(`landing.pages.terms.section.${section.id}.body`)}
                </p>
                {section.pending && (
                  <p className="mt-2 text-sm font-medium text-accent">
                    {t("landing.pages.terms.pending")}
                  </p>
                )}
              </div>
            ))}
          </div>

          <div className="mt-12 rounded-2xl border border-border bg-surface p-6">
            <p className="text-sm leading-relaxed text-muted">
              {t("landing.pages.terms.footer.intro")} <ContactEmailLink />.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

export default TermsPage;
