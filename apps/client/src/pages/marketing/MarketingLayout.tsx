import { useState, type ReactNode } from "react";
import { Link, Outlet } from "react-router";
import { useIntl } from "react-intl";
import { Button } from "@heroui/react";
import { LandingNavbar } from "../landing/_LandingNavbar";
import { FooterSection } from "../landing/_FooterSection";
import { setAnalyticsConsent } from "../../lib/analytics";

/**
 * Public marketing shell: shared navbar, scrollable main, shared footer.
 *
 * Distinct from `PublicLayout` (the centered login shell). The home page at `/`
 * renders it directly as a wrapper (`<MarketingLayout>…</MarketingLayout>`);
 * the marketing route group uses it as a layout route and fills `main`
 * through the `<Outlet />`.
 */
interface MarketingLayoutProps {
  /** Direct page content; falls back to the route `<Outlet />` when absent. */
  children?: ReactNode;
}

const CONSENT_STORAGE_KEY = "wms-analytics-consent";

function hasStoredConsentChoice(): boolean {
  try {
    return window.localStorage.getItem(CONSENT_STORAGE_KEY) !== null;
  } catch {
    return false;
  }
}

function MarketingLayout({ children }: MarketingLayoutProps) {
  const intl = useIntl();
  const t = (id: string) => intl.formatMessage({ id });
  const [consentVisible, setConsentVisible] = useState(
    () => !hasStoredConsentChoice(),
  );

  const chooseConsent = (granted: boolean) => {
    setAnalyticsConsent(granted);
    setConsentVisible(false);
  };

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-accent focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-accent-foreground"
      >
        {t("landing.skip_to_content")}
      </a>

      <LandingNavbar />

      <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
        {children ?? <Outlet />}
      </main>

      <FooterSection />

      {consentVisible && (
        <div
          role="region"
          aria-label={t("landing.pages.consent.title")}
          className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface px-4 py-4 shadow-lg"
        >
          <div className="mx-auto flex max-w-7xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-foreground">
                {t("landing.pages.consent.title")}
              </p>
              <p className="mt-1 text-sm leading-relaxed text-muted">
                {t("landing.pages.consent.body")}{" "}
                <Link
                  to="/cookies"
                  className="font-medium text-accent hover:underline focus-visible:rounded focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
                >
                  {t("landing.nav.legal.cookies")}
                </Link>
                .
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-3">
              <Button
                variant="secondary"
                className="min-h-11"
                onPress={() => chooseConsent(false)}
              >
                {t("landing.pages.consent.decline")}
              </Button>
              <Button
                variant="primary"
                className="min-h-11"
                onPress={() => chooseConsent(true)}
              >
                {t("landing.pages.consent.accept")}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default MarketingLayout;
