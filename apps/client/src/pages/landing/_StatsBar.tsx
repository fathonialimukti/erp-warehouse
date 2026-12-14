import { Link } from "react-router";
import { useIntl } from "react-intl";
import { motion } from "framer-motion";
import { ArrowRightIcon } from "./_LandingIcons";
import { useDemoLoginEnabled } from "../../lib/useDemoLoginEnabled";

const STATS = [
  { value: "3", labelKey: "landing.stats.warehouses" },
  { value: "15", labelKey: "landing.stats.demo_skus" },
  { value: "12", labelKey: "landing.stats.demo_months" },
  { value: "38", labelKey: "landing.stats.ai_tools" },
];

export function StatsBar() {
  const intl = useIntl();
  // Only advertise demo sign-in when this deployment really has it on.
  const demoEnabled = useDemoLoginEnabled();

  return (
    <section className="border-y border-border bg-surface-secondary">
      <div className="mx-auto max-w-7xl px-6 py-10 lg:px-10">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs font-bold uppercase tracking-widest text-accent">
            {intl.formatMessage({
              id: "landing.hub.proof_eyebrow",
              defaultMessage: "Proof, not promises",
            })}
          </p>
          {demoEnabled && (
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline"
            >
              {intl.formatMessage({
                id: "landing.cta.button",
                defaultMessage: "Open the Demo",
              })}
              <ArrowRightIcon className="size-3.5" />
            </Link>
          )}
        </div>
        <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
          {STATS.map((stat, i) => (
            <motion.div
              key={stat.labelKey}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={{
                hidden: { opacity: 0, y: 16 },
                visible: {
                  opacity: 1,
                  y: 0,
                  transition: { duration: 0.5, delay: i * 0.08 },
                },
              }}
              className="text-center"
            >
              <div className="text-3xl font-bold text-accent tabular-nums lg:text-4xl">
                {stat.value}
              </div>
              <div className="mt-1 text-sm text-muted">
                {intl.formatMessage({
                  id: stat.labelKey,
                  defaultMessage: stat.labelKey,
                })}
              </div>
            </motion.div>
          ))}
        </div>
        <p className="mt-6 text-center text-xs text-muted md:text-left">
          {intl.formatMessage({
            id: "landing.hub.proof_note",
            defaultMessage:
              "Counted in the seeded demo environment, not a sales deck.",
          })}
        </p>
      </div>
    </section>
  );
}
