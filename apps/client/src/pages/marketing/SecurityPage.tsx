import { useIntl } from "react-intl";
import { Card, Chip } from "@heroui/react";
import { LetterIcon, ShieldCheckIcon } from "../landing/_LandingIcons";
import {
  ContactEmailLink,
  CtaBand,
  PageHero,
  SectionHeading,
} from "./MarketingPageKit";
import { usePageTitle } from "./usePageTitle";

/**
 * Security hub (report §5B): an inventory of what the product actually does,
 * what depends on the deployment, and what does not exist yet. No badge is
 * shown for an attestation that has not been earned.
 */

type SecurityStatus = "built" | "deployment" | "planned";

const STATUS_COLOR: Record<SecurityStatus, "success" | "warning" | "default"> =
  {
    built: "success",
    deployment: "warning",
    planned: "default",
  };

const ITEMS: { id: string; status: SecurityStatus }[] = [
  { id: "rbac", status: "built" },
  { id: "session", status: "built" },
  { id: "passwords", status: "built" },
  { id: "audit", status: "built" },
  { id: "sod", status: "built" },
  { id: "transit", status: "built" },
  { id: "backups", status: "deployment" },
  { id: "residency", status: "deployment" },
  { id: "mfa", status: "planned" },
  { id: "sso", status: "planned" },
  { id: "soc2", status: "planned" },
  { id: "sla", status: "planned" },
];

const SECTIONS = [
  { id: "access", itemIds: ["rbac", "session", "passwords"] },
  { id: "accountability", itemIds: ["audit", "sod"] },
  { id: "data", itemIds: ["transit", "backups", "residency"] },
  { id: "identity", itemIds: ["mfa", "sso"] },
  { id: "assurance", itemIds: ["soc2", "sla"] },
];

function SecurityStatusChip({ status }: { status: SecurityStatus }) {
  const intl = useIntl();
  return (
    <Chip color={STATUS_COLOR[status]} variant="soft" size="sm">
      {intl.formatMessage({ id: `landing.pages.security.status.${status}` })}
    </Chip>
  );
}

function SecurityPage() {
  const intl = useIntl();
  const t = (id: string) => intl.formatMessage({ id });
  const statusOf = (id: string) =>
    ITEMS.find((item) => item.id === id)?.status ?? "planned";

  usePageTitle(t("landing.pages.security.meta.title"), {
    description: t("landing.pages.security.meta.description"),
  });

  return (
    <div data-ai-context={JSON.stringify({ section: "marketing-security" })}>
      <PageHero
        eyebrowKey="landing.pages.security.hero.eyebrow"
        titleKey="landing.pages.security.hero.title"
        leadKey="landing.pages.security.hero.lead"
      />

      <section className="bg-background py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="mb-10 flex flex-wrap items-center gap-3 rounded-2xl border border-border bg-surface p-5">
            <ShieldCheckIcon className="size-5 text-success" />
            <p className="text-sm text-foreground">
              {t("landing.pages.security.legend")}
            </p>
            <div className="flex flex-wrap gap-2">
              {(["built", "deployment", "planned"] as SecurityStatus[]).map(
                (status) => (
                  <SecurityStatusChip key={status} status={status} />
                ),
              )}
            </div>
          </div>

          <div className="space-y-12">
            {SECTIONS.map((section) => (
              <div key={section.id}>
                <SectionHeading
                  eyebrowKey={`landing.pages.security.groups.${section.id}.eyebrow`}
                  titleKey={`landing.pages.security.groups.${section.id}.title`}
                  leadKey={`landing.pages.security.groups.${section.id}.lead`}
                />
                <ul className="grid gap-4 md:grid-cols-2">
                  {section.itemIds.map((itemId) => (
                    <li
                      key={itemId}
                      className="rounded-2xl border border-border bg-surface p-5"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="text-sm font-semibold text-foreground">
                          {t(`landing.pages.security.items.${itemId}.title`)}
                        </h3>
                        <SecurityStatusChip status={statusOf(itemId)} />
                      </div>
                      <p className="mt-2 text-sm leading-relaxed text-muted">
                        {t(`landing.pages.security.items.${itemId}.body`)}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <Card className="mt-12 border border-border shadow-sm">
            <Card.Header>
              <div className="mb-2 flex size-11 items-center justify-center rounded-xl bg-accent/10 text-accent">
                <LetterIcon className="size-5" />
              </div>
              <Card.Title className="text-base font-semibold text-foreground">
                {t("landing.pages.security.report.title")}
              </Card.Title>
              <Card.Description className="text-sm text-muted">
                {t("landing.pages.security.report.body")}
              </Card.Description>
            </Card.Header>
            <Card.Content>
              <ContactEmailLink
                sentenceStart
                className="text-sm font-medium text-accent hover:underline"
              />
            </Card.Content>
          </Card>
        </div>
      </section>

      <CtaBand
        titleKey="landing.pages.security.cta.title"
        bodyKey="landing.pages.security.cta.body"
      />
    </div>
  );
}

export default SecurityPage;
