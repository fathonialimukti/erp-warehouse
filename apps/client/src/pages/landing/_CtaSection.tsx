import { Link } from "react-router";
import { useIntl } from "react-intl";
import { buttonVariants } from "@heroui/react";
import { motion } from "framer-motion";
import { PlayIcon, ArrowRightIcon, CheckCircleIcon } from "./_LandingIcons";
import { useDemoLoginEnabled } from "../../lib/useDemoLoginEnabled";

const fadeUp = {
  hidden: { opacity: 0, y: 32 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
};

const PRICING_ANATOMY = [
  {
    key: "landing.hub.pricing_core",
    fallback: "Core — full application + source code",
  },
  {
    key: "landing.hub.pricing_modules",
    fallback: "Modules — pipelines, approvals and roles you run",
  },
  {
    key: "landing.hub.pricing_volume",
    fallback: "Volume — how many warehouses and users",
  },
  {
    key: "landing.hub.pricing_onboarding",
    fallback: "Onboarding — deployment, data setup, handover",
  },
];

const QUESTIONS = [
  { q: "landing.hub.q1", a: "landing.hub.a1" },
  { q: "landing.hub.q2", a: "landing.hub.a2" },
  { q: "landing.hub.q3", a: "landing.hub.a3" },
];

export function CtaSection() {
  const intl = useIntl();
  // Only advertise a credential when this deployment really has demo login on.
  const demoEnabled = useDemoLoginEnabled();

  return (
    <div className="bg-background">
      {/* Pricing teaser — anatomy only, never a fake price */}
      <section className="py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
            className="grid gap-8 rounded-3xl border border-border bg-surface p-8 shadow-sm lg:grid-cols-[1.1fr_1fr] lg:p-12"
          >
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-accent">
                {intl.formatMessage({
                  id: "landing.hub.pricing_eyebrow",
                  defaultMessage: "What it costs",
                })}
              </p>
              <h2 className="mt-2 text-2xl font-bold text-foreground lg:text-3xl">
                {intl.formatMessage({
                  id: "landing.hub.pricing_title",
                  defaultMessage: "One-time buyout. You own it.",
                })}
              </h2>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">
                {intl.formatMessage({
                  id: "landing.hub.pricing_desc",
                  defaultMessage:
                    "No monthly fee. The anatomy is the same at every size:",
                })}
              </p>
              <Link
                to="/pricing"
                className={`${buttonVariants({ variant: "secondary" })} mt-6`}
              >
                {intl.formatMessage({
                  id: "landing.hub.pricing_link",
                  defaultMessage: "See pricing",
                })}
                <ArrowRightIcon className="size-4" />
              </Link>
            </div>
            <ul className="space-y-3 lg:border-l lg:border-border lg:pl-8">
              {PRICING_ANATOMY.map((item) => (
                <li key={item.key} className="flex items-start gap-2.5">
                  <CheckCircleIcon className="mt-0.5 size-4 shrink-0 text-success" />
                  <span className="text-sm leading-relaxed text-foreground">
                    {intl.formatMessage({
                      id: item.key,
                      defaultMessage: item.fallback,
                    })}
                  </span>
                </li>
              ))}
            </ul>
          </motion.div>
        </div>
      </section>

      {/* Buyer questions preview — never labelled FAQ */}
      <section className="border-y border-border bg-surface-secondary py-16 lg:py-20">
        <div className="mx-auto max-w-4xl px-6 lg:px-10">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
          >
            <h2 className="text-2xl font-bold text-foreground lg:text-3xl">
              {intl.formatMessage({
                id: "landing.hub.questions_title",
                defaultMessage: "Questions buyers ask",
              })}
            </h2>
            <dl className="mt-6 divide-y divide-border">
              {QUESTIONS.map((item) => (
                <div key={item.q} className="py-4">
                  <dt className="text-sm font-semibold text-foreground">
                    {intl.formatMessage({
                      id: item.q,
                      defaultMessage: item.q,
                    })}
                  </dt>
                  <dd className="mt-1 text-sm leading-relaxed text-muted">
                    {intl.formatMessage({
                      id: item.a,
                      defaultMessage: item.a,
                    })}
                  </dd>
                </div>
              ))}
            </dl>
            <Link
              to="/faq"
              className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:underline"
            >
              {intl.formatMessage({
                id: "landing.hub.questions_link",
                defaultMessage: "See all questions",
              })}
              <ArrowRightIcon className="size-3.5" />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Closing demo — the identical CTA */}
      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
            className="relative overflow-hidden rounded-3xl bg-accent px-8 py-16 text-center text-accent-foreground shadow-xl lg:px-16 lg:py-20"
          >
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.16),transparent_60%)]" />
            <div className="relative mx-auto max-w-2xl space-y-6">
              <p className="text-xs font-bold uppercase tracking-widest text-accent-foreground/70">
                {intl.formatMessage({
                  id: "landing.cta.title",
                  defaultMessage: "Live Demo",
                })}
              </p>
              <h2 className="text-3xl font-bold leading-tight lg:text-4xl">
                {intl.formatMessage({
                  id: "landing.cta.headline_line1",
                  defaultMessage: "Explore the",
                })}
                <span className="block text-accent-foreground/70">
                  {intl.formatMessage({
                    id: "landing.cta.headline_line2",
                    defaultMessage: "Full System.",
                  })}
                </span>
              </h2>
              <p className="mx-auto max-w-lg text-accent-foreground/80">
                {intl.formatMessage({
                  id: "landing.cta.description",
                  defaultMessage:
                    "Fully seeded demo environment — 3 warehouses, a year of transactions, every role from admin to finance.",
                })}
              </p>
              <div className="flex flex-col items-center gap-4">
                <Link
                  to="/demo"
                  className={`${buttonVariants({ variant: "primary", size: "lg" })} bg-white text-accent hover:bg-white/90`}
                >
                  {intl.formatMessage({
                    id: "landing.nav.actions.bookDemo",
                    defaultMessage: "Book a Demo",
                  })}
                  <ArrowRightIcon className="size-4" />
                </Link>
                {demoEnabled && (
                  <Link
                    to="/login"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-accent-foreground/80 hover:underline"
                  >
                    <PlayIcon className="size-4" />
                    {intl.formatMessage({
                      id: "landing.cta.button",
                      defaultMessage: "Open the Demo",
                    })}
                  </Link>
                )}
              </div>
              {demoEnabled && (
                <p className="font-mono text-xs text-accent-foreground/70">
                  {intl.formatMessage({
                    id: "landing.cta.credentials",
                    defaultMessage:
                      "Demo login: admin@aetherglo.com / password",
                  })}
                </p>
              )}
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
