import { useIntl } from "react-intl";
import { Link, Navigate, useParams } from "react-router";
import { Card } from "@heroui/react";
import { CtaBand, PageHero, SectionHeading } from "../MarketingPageKit";
import { usePageTitle } from "../usePageTitle";
import {
  segmentBySlug,
  segmentKey,
  type MarketingSegment,
} from "./segmentRegistry";

/**
 * Segment spoke (report §5B `/solutions/<segment>`): only where the proof
 * genuinely differs. Same spine as the module spoke: pain → fit → honest
 * boundary → routed next steps → one identical CTA.
 */
export function SegmentSpoke({ entry }: { entry: MarketingSegment }) {
  const intl = useIntl();
  const t = (id: string) => intl.formatMessage({ id });
  const key = (suffix: string) => segmentKey(entry, suffix);
  const Icon = entry.icon;

  usePageTitle(`${t(entry.labelKey)} — WMS`, {
    description: t(key("lead")),
  });

  return (
    <div
      data-ai-context={JSON.stringify({
        section: "marketing-solution-spoke",
        segment: entry.id,
      })}
    >
      <PageHero
        crumbs={[
          { labelKey: "landing.nav.solutions", href: "/solutions" },
          { labelKey: entry.labelKey },
        ]}
        eyebrowKey={entry.labelKey}
        titleKey={key("title")}
        leadKey={key("lead")}
      />

      <section className="bg-background py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
            <SectionHeading
              eyebrowKey="landing.pages.segment.pain.eyebrow"
              titleKey="landing.pages.segment.pain.title"
            />
            <div className="flex items-start gap-5 rounded-2xl border border-border bg-surface p-6">
              <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-warning/10 text-warning">
                <Icon className="size-6" />
              </div>
              <p className="text-base leading-relaxed text-foreground">
                {t(key("pain"))}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-border bg-surface py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <SectionHeading
            eyebrowKey="landing.pages.segment.fits.eyebrow"
            titleKey="landing.pages.segment.fits.title"
          />
          <div className="grid gap-6 md:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <Card key={item} className="border border-border shadow-sm">
                <Card.Header>
                  <span className="mb-2 text-xs font-semibold text-accent tabular-nums">
                    {String(item).padStart(2, "0")}
                  </span>
                  <Card.Title className="text-base font-semibold text-foreground">
                    {t(key(`fit.${item}.title`))}
                  </Card.Title>
                </Card.Header>
                <Card.Content>
                  <p className="text-sm leading-relaxed text-muted">
                    {t(key(`fit.${item}.body`))}
                  </p>
                </Card.Content>
              </Card>
            ))}
          </div>

          <div className="mt-8 rounded-2xl border border-border bg-background p-6">
            <p className="text-xs font-bold tracking-widest text-muted uppercase">
              {t("landing.pages.segment.limit.eyebrow")}
            </p>
            <h3 className="mt-2 text-base font-semibold text-foreground">
              {t("landing.pages.segment.limit.title")}
            </h3>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted">
              {t(key("limit"))}
            </p>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 rounded-2xl border border-border bg-background px-6 py-5">
            <span className="text-xs font-bold tracking-widest text-muted uppercase">
              {t("landing.pages.segment.next.title")}
            </span>
            <Link
              to="/features"
              className="rounded text-sm font-medium text-accent hover:underline focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
            >
              {t("landing.nav.features")}
            </Link>
            <Link
              to="/security"
              className="rounded text-sm font-medium text-accent hover:underline focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
            >
              {t("landing.nav.resources.security")}
            </Link>
            <Link
              to="/pricing"
              className="rounded text-sm font-medium text-accent hover:underline focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
            >
              {t("landing.nav.pricing")}
            </Link>
          </div>
        </div>
      </section>

      <CtaBand
        titleKey="landing.pages.segment.cta.title"
        bodyKey="landing.pages.segment.cta.body"
      />
    </div>
  );
}

function SegmentSpokePage() {
  const params = useParams<{ segment?: string; slug?: string }>();
  const slug = params.segment ?? params.slug;
  const entry = slug ? segmentBySlug(slug) : undefined;
  if (!entry) return <Navigate to="/solutions" replace />;
  return <SegmentSpoke entry={entry} />;
}

export default SegmentSpokePage;
