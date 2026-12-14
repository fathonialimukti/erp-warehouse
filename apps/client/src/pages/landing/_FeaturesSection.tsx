import { Link } from "react-router";
import { useIntl } from "react-intl";
import { motion } from "framer-motion";
import { buttonVariants } from "@heroui/react";
import {
  DocumentIcon,
  CubeIcon,
  ShieldCheckIcon,
  ChecklistIcon,
  DeliveryIcon,
  ChartIcon,
  RobotIcon,
  BrainIcon,
  BoxIcon,
  MagnifierIcon,
  RefreshIcon,
  ArrowRightIcon,
} from "./_LandingIcons";

const fadeUp = {
  hidden: { opacity: 0, y: 32 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
};

const FEATURES = [
  {
    icon: DocumentIcon,
    titleKey: "landing.features.f1_title",
    descKey: "landing.features.f1_desc",
    color: "bg-accent/10 text-accent",
  },
  {
    icon: CubeIcon,
    titleKey: "landing.features.f2_title",
    descKey: "landing.features.f2_desc",
    color: "bg-success/10 text-success",
  },
  {
    icon: ShieldCheckIcon,
    titleKey: "landing.features.f3_title",
    descKey: "landing.features.f3_desc",
    color: "bg-warning/10 text-warning",
  },
  {
    icon: ChecklistIcon,
    titleKey: "landing.features.f4_title",
    descKey: "landing.features.f4_desc",
    color: "bg-accent/10 text-accent",
  },
  {
    icon: DeliveryIcon,
    titleKey: "landing.features.f5_title",
    descKey: "landing.features.f5_desc",
    color: "bg-success/10 text-success",
  },
  {
    icon: ChartIcon,
    titleKey: "landing.features.f6_title",
    descKey: "landing.features.f6_desc",
    color: "bg-warning/10 text-warning",
  },
  {
    icon: RobotIcon,
    titleKey: "landing.features.f7_title",
    descKey: "landing.features.f7_desc",
    color: "bg-accent/10 text-accent",
  },
  {
    icon: BrainIcon,
    titleKey: "landing.features.f8_title",
    descKey: "landing.features.f8_desc",
    color: "bg-success/10 text-success",
  },
];

/** The five moments every pallet passes through, in buyer order. */
const WORKFLOW = [
  {
    icon: BoxIcon,
    labelKey: "landing.nav.platform.receive",
    descKey: "landing.hub.step.receive_desc",
    color: "bg-accent/10 text-accent",
  },
  {
    icon: CubeIcon,
    labelKey: "landing.nav.platform.putaway",
    descKey: "landing.hub.step.putaway_desc",
    color: "bg-success/10 text-success",
  },
  {
    icon: MagnifierIcon,
    labelKey: "landing.nav.platform.pick",
    descKey: "landing.hub.step.pick_desc",
    color: "bg-warning/10 text-warning",
  },
  {
    icon: DeliveryIcon,
    labelKey: "landing.nav.platform.packShip",
    descKey: "landing.hub.step.pack_ship_desc",
    color: "bg-accent/10 text-accent",
  },
  {
    icon: RefreshIcon,
    labelKey: "landing.nav.platform.returns",
    descKey: "landing.hub.step.returns_desc",
    color: "bg-success/10 text-success",
  },
];

export function FeaturesSection() {
  const intl = useIntl();

  return (
    <section id="features" className="bg-background py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        {/* Pain, in buyer vocabulary */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeUp}
          className="mx-auto mb-14 max-w-3xl text-center"
        >
          <p className="text-xs font-bold uppercase tracking-widest text-accent">
            {intl.formatMessage({
              id: "landing.hub.workflow_eyebrow",
              defaultMessage: "The workflow",
            })}
          </p>
          <h2 className="mt-2 text-3xl font-bold text-foreground lg:text-4xl">
            {intl.formatMessage({
              id: "landing.hub.pain_title",
              defaultMessage: "Stock says one thing. The floor says another.",
            })}
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-muted">
            {intl.formatMessage({
              id: "landing.hub.pain_desc",
              defaultMessage:
                "Every pallet moves through five moments. When each one is recorded in the same system, the number on the screen and the pallet on the rack agree.",
            })}
          </p>
        </motion.div>

        {/* Mechanism previews — each ends at a routed page */}
        <ol className="mx-auto max-w-4xl space-y-4">
          {WORKFLOW.map((step, i) => (
            <motion.li
              key={step.labelKey}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={{
                hidden: { opacity: 0, y: 20 },
                visible: {
                  opacity: 1,
                  y: 0,
                  transition: { duration: 0.45, delay: i * 0.06 },
                },
              }}
              className="rounded-2xl border border-border bg-surface p-5 shadow-sm transition hover:border-accent/40 sm:p-6"
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <div className="flex items-center gap-3 sm:w-60 sm:shrink-0">
                  <span className="text-xs font-bold text-muted tabular-nums">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div
                    className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${step.color}`}
                  >
                    <step.icon className="size-5" />
                  </div>
                  <h3 className="text-base font-semibold text-foreground">
                    {intl.formatMessage({
                      id: step.labelKey,
                      defaultMessage: step.labelKey,
                    })}
                  </h3>
                </div>
                <p className="flex-1 text-sm leading-relaxed text-muted">
                  {intl.formatMessage({
                    id: step.descKey,
                    defaultMessage: step.descKey,
                  })}
                </p>
                <Link
                  to="/features"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:underline sm:shrink-0"
                >
                  {intl.formatMessage(
                    {
                      id: "landing.hub.see_feature",
                      defaultMessage: "See {feature}",
                    },
                    {
                      feature: intl.formatMessage({
                        id: step.labelKey,
                        defaultMessage: step.labelKey,
                      }),
                    },
                  )}
                  <ArrowRightIcon className="size-3.5" />
                </Link>
              </div>
            </motion.li>
          ))}
        </ol>

        {/* The identical action, repeated after the mechanism */}
        <div className="mt-12 flex justify-center">
          <Link to="/demo" className={buttonVariants({ variant: "primary" })}>
            {intl.formatMessage({
              id: "landing.nav.actions.bookDemo",
              defaultMessage: "Book a Demo",
            })}
            <ArrowRightIcon className="size-4" />
          </Link>
        </div>

        {/* Existing capability grid, kept as the depth behind the previews */}
        <div className="mt-20">
          <h3 className="mb-8 text-center text-2xl font-bold text-foreground">
            {intl.formatMessage({
              id: "landing.features.title",
              defaultMessage: "What's Inside",
            })}
          </h3>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((feature, i) => (
              <motion.div
                key={feature.titleKey}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={{
                  hidden: { opacity: 0, y: 24 },
                  visible: {
                    opacity: 1,
                    y: 0,
                    transition: { duration: 0.5, delay: (i % 4) * 0.08 },
                  },
                }}
                className="rounded-2xl border border-border bg-surface p-6 shadow-sm"
              >
                <div
                  className={`mb-4 flex size-12 items-center justify-center rounded-xl ${feature.color}`}
                >
                  <feature.icon className="size-6" />
                </div>
                <h3 className="mb-2 text-base font-semibold text-foreground">
                  {intl.formatMessage({
                    id: feature.titleKey,
                    defaultMessage: feature.titleKey,
                  })}
                </h3>
                <p className="text-sm leading-relaxed text-muted">
                  {intl.formatMessage({
                    id: feature.descKey,
                    defaultMessage: feature.descKey,
                  })}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
