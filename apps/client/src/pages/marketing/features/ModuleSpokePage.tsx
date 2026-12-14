import { useState } from "react";
import { useIntl } from "react-intl";
import { Link, Navigate, useParams } from "react-router";
import { Button, Card, Chip } from "@heroui/react";
import { CheckCircleIcon } from "../../landing/_LandingIcons";
import { CtaBand, PageHero, SectionHeading } from "../MarketingPageKit";
import { usePageTitle } from "../usePageTitle";
import {
  marketingModules,
  moduleBySlug,
  moduleKey,
  type MarketingModule,
} from "./moduleRegistry";

/**
 * Shared module spoke (report §5B `/features/<module>`): problem → mechanism →
 * interactive-demo fallback → proof → objections → one identical CTA.
 *
 * Routed at `/features/:module`; an unknown slug returns to the hub rather than
 * rendering a thin page (depth discipline, §5B).
 */

type ApprovalState = "draft" | "proposed" | "approved" | "rejected";

const APPROVAL_ORDER: ApprovalState[] = [
  "draft",
  "proposed",
  "approved",
  "rejected",
];

const CHIP_COLOR: Record<
  ApprovalState,
  "default" | "accent" | "success" | "danger"
> = {
  draft: "default",
  proposed: "accent",
  approved: "success",
  rejected: "danger",
};

/**
 * Interactive-demo fallback (§5A4): a keyboard-operable, motion-free walk
 * through the approval state machine every transaction shares. Screenshots are
 * not shipped; this explains the mechanism instead of faking one.
 */
function ApprovalFlowDemo({ moduleNote }: { moduleNote: string }) {
  const intl = useIntl();
  const t = (id: string) => intl.formatMessage({ id });
  const [state, setState] = useState<ApprovalState>("draft");

  return (
    <div className="rounded-2xl border border-border bg-surface p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-base font-semibold text-foreground">
          {t("landing.pages.spoke.demo.title")}
        </h3>
        <Chip color={CHIP_COLOR[state]} variant="soft" size="sm">
          {t(`landing.pages.spoke.demo.state.${state}`)}
        </Chip>
      </div>
      <p className="mt-2 text-sm leading-relaxed text-muted" aria-live="polite">
        {t(`landing.pages.spoke.demo.${state}`)}
      </p>
      <p className="mt-3 text-sm leading-relaxed text-foreground">
        {moduleNote}
      </p>

      <div className="mt-5 flex flex-wrap gap-2">
        {state === "draft" && (
          <Button
            variant="primary"
            size="sm"
            onPress={() => setState("proposed")}
          >
            {t("landing.pages.spoke.demo.action.propose")}
          </Button>
        )}
        {state === "proposed" && (
          <>
            <Button
              variant="primary"
              size="sm"
              onPress={() => setState("approved")}
            >
              {t("landing.pages.spoke.demo.action.approve")}
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onPress={() => setState("rejected")}
            >
              {t("landing.pages.spoke.demo.action.reject")}
            </Button>
          </>
        )}
        {(state === "approved" || state === "rejected") && (
          <Button
            variant="secondary"
            size="sm"
            onPress={() => setState("draft")}
          >
            {t("landing.pages.spoke.demo.action.reset")}
          </Button>
        )}
      </div>

      <ol
        className="mt-6 grid gap-2 text-xs sm:grid-cols-4"
        aria-label={t("landing.pages.spoke.demo.states")}
      >
        {APPROVAL_ORDER.map((item, index) => (
          <li
            key={item}
            aria-current={item === state ? "step" : undefined}
            className={`rounded-lg border px-3 py-2 ${
              item === state
                ? "border-accent bg-accent/10 font-semibold text-foreground"
                : "border-border text-muted"
            }`}
          >
            <span className="mr-1 tabular-nums">{index + 1}.</span>
            {t(`landing.pages.spoke.demo.state.${item}`)}
          </li>
        ))}
      </ol>
    </div>
  );
}

function ModuleSpoke({ entry }: { entry: MarketingModule }) {
  const intl = useIntl();
  const t = (id: string) => intl.formatMessage({ id });
  const key = (suffix: string) => moduleKey(entry, suffix);

  usePageTitle(`${t(entry.labelKey)} — WMS`, {
    description: t(key("tagline")),
  });

  const index = marketingModules.findIndex((item) => item.id === entry.id);
  const next = marketingModules[(index + 1) % marketingModules.length];
  const Icon = entry.icon;

  return (
    <div
      data-ai-context={JSON.stringify({
        section: "marketing-feature-spoke",
        module: entry.id,
      })}
    >
      <PageHero
        crumbs={[
          { labelKey: "landing.nav.platform", href: "/features" },
          { labelKey: entry.labelKey },
        ]}
        eyebrowKey={entry.labelKey}
        titleKey={key("title")}
        leadKey={key("tagline")}
      />

      <section className="bg-background py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
            <SectionHeading
              eyebrowKey="landing.pages.spoke.problem.eyebrow"
              titleKey="landing.pages.spoke.problem.title"
            />
            <div className="rounded-2xl border border-border bg-surface p-6">
              <p className="text-base leading-relaxed text-foreground">
                {t(key("problem"))}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-border bg-surface py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <SectionHeading
            eyebrowKey="landing.pages.spoke.mechanism.eyebrow"
            titleKey="landing.pages.spoke.mechanism.title"
            leadKey={key("mechanismLead")}
          />
          <div className="grid gap-6 md:grid-cols-3">
            {[1, 2, 3].map((step) => (
              <Card key={step} className="border border-border shadow-sm">
                <Card.Header>
                  <div className="mb-3 flex size-11 items-center justify-center rounded-xl bg-accent/10 text-accent">
                    <Icon className="size-5" />
                  </div>
                  <Card.Title className="text-base font-semibold text-foreground">
                    {t(key(`mechanism.${step}.title`))}
                  </Card.Title>
                </Card.Header>
                <Card.Content>
                  <p className="text-sm leading-relaxed text-muted">
                    {t(key(`mechanism.${step}.body`))}
                  </p>
                </Card.Content>
              </Card>
            ))}
          </div>

          <div className="mt-10">
            <ApprovalFlowDemo moduleNote={t(key("demoNote"))} />
          </div>
        </div>
      </section>

      <section className="bg-background py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="grid gap-10 lg:grid-cols-2">
            <div>
              <SectionHeading
                eyebrowKey="landing.pages.spoke.proof.eyebrow"
                titleKey="landing.pages.spoke.proof.title"
              />
              <ul className="space-y-4">
                {[1, 2, 3].map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <CheckCircleIcon className="mt-0.5 size-5 shrink-0 text-success" />
                    <span className="text-sm leading-relaxed text-foreground">
                      {t(key(`proof.${item}`))}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <SectionHeading
                eyebrowKey="landing.pages.spoke.objections.eyebrow"
                titleKey="landing.pages.spoke.objections.title"
              />
              <dl className="space-y-4">
                {[1, 2].map((item) => (
                  <div
                    key={item}
                    className="rounded-xl border border-border bg-surface p-5"
                  >
                    <dt className="text-sm font-semibold text-foreground">
                      {t(key(`objection.${item}.q`))}
                    </dt>
                    <dd className="mt-1.5 text-sm leading-relaxed text-muted">
                      {t(key(`objection.${item}.a`))}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          <div className="mt-12 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-surface px-5 py-4">
            <span className="text-xs font-semibold tracking-widest text-muted uppercase">
              {t("landing.pages.spoke.next")}
            </span>
            <Link
              to={`/features/${next.slug}`}
              className="rounded text-sm font-medium text-accent hover:underline focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
            >
              {t(next.labelKey)} →
            </Link>
          </div>
        </div>
      </section>

      <CtaBand
        titleKey="landing.pages.spoke.cta.title"
        bodyKey="landing.pages.spoke.cta.body"
      />
    </div>
  );
}

function ModuleSpokePage() {
  const params = useParams<{ module?: string; slug?: string }>();
  const slug = params.module ?? params.slug;
  const entry = slug ? moduleBySlug(slug) : undefined;
  if (!entry) return <Navigate to="/features" replace />;
  return <ModuleSpoke entry={entry} />;
}

export default ModuleSpokePage;
