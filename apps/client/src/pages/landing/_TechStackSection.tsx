import { Link } from "react-router";
import { useIntl } from "react-intl";
import { motion } from "framer-motion";
import { BrandIcon, type BrandName } from "../../components/BrandIcon";
import { ArrowRightIcon, CheckCircleIcon } from "./_LandingIcons";

const fadeUp = {
  hidden: { opacity: 0, y: 32 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
};

const TECH_STACK: { label: string; icon: BrandName }[] = [
  { label: "React 19", icon: "react" },
  { label: "Three.js / R3F", icon: "threejs" },
  { label: "TypeScript", icon: "typescript" },
  { label: "tRPC", icon: "trpc" },
  { label: "Prisma", icon: "prisma" },
  { label: "Tauri", icon: "tauri" },
  { label: "HeroUI", icon: "heroui" },
  { label: "AI SDK", icon: "ai-sdk" },
  { label: "Tailwind CSS", icon: "tailwind" },
  { label: "PostgreSQL", icon: "postgresql" },
];

/** Surfaces the product already speaks, so the strip stays honest. */
const INTERFACES = [
  { key: "landing.hub.integration_xlsx", fallback: "XLSX import & export" },
  { key: "landing.hub.integration_qr", fallback: "QR labels for pallets" },
  {
    key: "landing.hub.integration_notifications",
    fallback: "Live notifications",
  },
  { key: "landing.hub.integration_desktop", fallback: "Desktop + browser" },
  {
    key: "landing.hub.integration_locale",
    fallback: "English & Indonesian",
  },
];

export function TechStackSection() {
  const intl = useIntl();

  return (
    <section id="tech-stack" className="bg-surface-secondary py-16 lg:py-20">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeUp}
          className="mb-10 text-center"
        >
          <p className="text-xs font-bold uppercase tracking-widest text-accent">
            {intl.formatMessage({
              id: "landing.tech_stack.title",
              defaultMessage: "Why You Can Trust It",
            })}
          </p>
          <h2 className="mt-2 text-2xl font-bold text-foreground">
            {intl.formatMessage({
              id: "landing.tech_stack.headline",
              defaultMessage: "Your Data Stays Yours",
            })}
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-muted">
            {intl.formatMessage({
              id: "landing.tech_stack.description",
              defaultMessage:
                "Self-hosted database, role-based access, full audit trail — and a modern foundation that runs on desktop and in your browser.",
            })}
          </p>
        </motion.div>

        {/* Interfaces strip, routed to the platform hub */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeUp}
          className="mb-10 flex flex-wrap items-center justify-center gap-2"
        >
          {INTERFACES.map((item) => (
            <span
              key={item.key}
              className="flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-medium text-foreground"
            >
              <CheckCircleIcon className="size-3.5 text-success" />
              {intl.formatMessage({
                id: item.key,
                defaultMessage: item.fallback,
              })}
            </span>
          ))}
          <Link
            to="/features"
            className="inline-flex items-center gap-1.5 px-2 text-xs font-semibold text-accent hover:underline"
          >
            {intl.formatMessage({
              id: "landing.hub.integrations_link",
              defaultMessage: "See the platform",
            })}
            <ArrowRightIcon className="size-3.5" />
          </Link>
        </motion.div>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeUp}
          className="border-t border-border pt-8"
        >
          <p className="mb-4 text-center text-xs font-bold uppercase tracking-widest text-muted">
            {intl.formatMessage({
              id: "landing.hub.built_on",
              defaultMessage: "Built on",
            })}
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            {TECH_STACK.map((t) => (
              <div
                key={t.label}
                className="flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-2 text-sm font-medium text-foreground shadow-sm"
              >
                <BrandIcon name={t.icon} size={16} />
                {t.label}
              </div>
            ))}
          </div>
          <p className="mt-8 text-center">
            <Link
              to="/about"
              className="text-sm font-medium text-accent hover:underline"
            >
              {intl.formatMessage({
                id: "landing.hub.trust_link",
                defaultMessage: "How we handle your data",
              })}
            </Link>
          </p>
        </motion.div>
      </div>
    </section>
  );
}
