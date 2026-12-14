import { useIntl } from "react-intl";
import { Link } from "react-router";
import { CtaBand, PageHero } from "../MarketingPageKit";
import { usePageTitle } from "../usePageTitle";

/**
 * Customer story route (report §5B): no story is published without consent
 * and a checkable number, and the registry is empty — so every slug renders
 * the honest empty state in place.
 */
function StoryEmpty() {
  const intl = useIntl();
  const t = (id: string) => intl.formatMessage({ id });

  usePageTitle(t("landing.pages.customerStory.empty.title"));

  return (
    <div
      data-ai-context={JSON.stringify({ section: "marketing-customer-story" })}
    >
      <PageHero
        crumbs={[
          { labelKey: "landing.nav.customers", href: "/customers" },
          { labelKey: "landing.nav.customers.story" },
        ]}
        eyebrowKey="landing.nav.customers.story"
        titleKey="landing.pages.customerStory.empty.title"
        leadKey="landing.pages.customerStory.empty.lead"
      />
      <section className="bg-background py-16">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <Link
            to="/customers"
            className="rounded text-sm font-medium text-accent hover:underline focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
          >
            ← {t("landing.pages.customerStory.empty.back")}
          </Link>
        </div>
      </section>
      <CtaBand
        titleKey="landing.pages.customers.cta.title"
        bodyKey="landing.pages.customers.cta.body"
      />
    </div>
  );
}

function CustomerStoryPage() {
  return <StoryEmpty />;
}

export default CustomerStoryPage;
