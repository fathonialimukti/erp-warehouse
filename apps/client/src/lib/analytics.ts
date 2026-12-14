/**
 * Marketing analytics — consent-gated GA4 singleton (report §6H).
 *
 * No tracking existed in this codebase before this file, so this is the
 * minimal client-side pattern: one module singleton (mirrors `lib/trpc.ts`),
 * events are stable IDs only — never rendered display text. No tag loads and
 * no event reaches GA4 until the visitor grants analytics consent; earlier
 * events are bucketed in memory and flushed on grant (§6H: consent gates,
 * never silently drops). With no `VITE_GA_MEASUREMENT_ID` set every call is
 * a no-op, so call sites stay unconditional.
 *
 * Consent is recorded under CONSENT_STORAGE_KEY by a future consent UI via
 * `setAnalyticsConsent`; until then consent defaults to denied.
 */

export type AnalyticsParamValue = string | number | boolean;

type GtagFn = (...args: unknown[]) => void;

interface AnalyticsWindow extends Window {
  dataLayer?: unknown[][];
  gtag?: GtagFn;
}

const measurementId = import.meta.env.VITE_GA_MEASUREMENT_ID;
const CONSENT_STORAGE_KEY = "wms-analytics-consent";
const MAX_QUEUED_EVENTS = 100;

let consented = readStoredConsent();
let gtagLoaded = false;
let queuedEvents: Array<[string, Record<string, AnalyticsParamValue>]> = [];

function readStoredConsent(): boolean {
  try {
    return window.localStorage.getItem(CONSENT_STORAGE_KEY) === "granted";
  } catch {
    return false;
  }
}

const analyticsWindow = () => window as AnalyticsWindow;

function pushGtag(...args: unknown[]) {
  // The gtag stub installed by loadGtag queues onto dataLayer (standard
  // snippet shape); loadGtag always runs before any push.
  analyticsWindow().gtag?.(...args);
}

/** Load gtag.js once, with consent-mode defaults denied before config. */
function loadGtag() {
  if (!measurementId || gtagLoaded) return;
  gtagLoaded = true;

  const win = analyticsWindow();
  win.dataLayer = win.dataLayer ?? [];
  win.gtag = (...args: unknown[]) => {
    win.dataLayer?.push(args);
  };

  pushGtag("consent", "default", {
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    analytics_storage: "denied",
    functionality_storage: "granted",
    security_storage: "granted",
  });
  pushGtag("js", new Date());
  // send_page_view off: this SPA owns no router-level pageview wiring yet,
  // and a stale config-time pageview would misattribute every route to "/".
  pushGtag("config", measurementId, { send_page_view: false });

  const alreadyPresent = document.querySelector(
    'script[src*="googletagmanager.com/gtag/js"]',
  );
  if (!alreadyPresent) {
    const script = document.createElement("script");
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
    document.head.appendChild(script);
  }
}

/** True when the visitor has granted analytics consent. */
export function hasAnalyticsConsent(): boolean {
  return consented;
}

/**
 * Record the visitor's consent choice. Granting loads GA4 (analytics only —
 * ad storage stays denied) and flushes events bucketed before the grant.
 */
export function setAnalyticsConsent(granted: boolean) {
  consented = granted;
  try {
    window.localStorage.setItem(
      CONSENT_STORAGE_KEY,
      granted ? "granted" : "denied",
    );
  } catch {
    // Storage unavailable (private mode): keep the in-memory choice only.
  }
  if (!granted || !measurementId) return;

  loadGtag();
  pushGtag("consent", "update", {
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    analytics_storage: "granted",
  });
  const pending = queuedEvents;
  queuedEvents = [];
  for (const [name, params] of pending) pushGtag("event", name, params);
}

/** Fire one GA4 event, or bucket it until consent is granted. */
export function trackEvent(
  name: string,
  params: Record<string, AnalyticsParamValue> = {},
) {
  if (!measurementId || typeof window === "undefined") return;
  if (!consented) {
    queuedEvents.push([name, params]);
    if (queuedEvents.length > MAX_QUEUED_EVENTS) queuedEvents.shift();
    return;
  }
  loadGtag();
  pushGtag("event", name, params);
}

// ── Stable-ID nav events (§6H) ───────────────────────────────────────────────
// IDs come from navRegistry hrefs/labelKeys, never from rendered text.

/** Where in the header the interaction happened (stable location id). */
export type NavLocation =
  | "header_desktop"
  | "header_mobile"
  | "header_brand"
  | "utility_row"
  | "mobile_drawer";

/** Marketing route vs funnel/app destination, derived from the registry href. */
export type DestinationType = "marketing" | "conversion" | "app" | "external";

export function destinationTypeFor(href: string): DestinationType {
  if (/^https?:\/\//.test(href)) return "external";
  if (href === "/login") return "app";
  if (href === "/demo" || href === "/contact") return "conversion";
  return "marketing";
}

export function trackNavMenuOpen(params: {
  navLocation: NavLocation;
  navLevel: number;
  /** Parent hub href when a group disclosure opened; level 2 = subcluster group. */
  parentId?: string;
  trigger: "click" | "hover" | "keyboard";
}) {
  trackEvent("nav_menu_open", {
    nav_location: params.navLocation,
    nav_level: params.navLevel,
    ...(params.parentId ? { parent_id: params.parentId } : {}),
    trigger: params.trigger,
  });
}

export function trackNavItemClick(params: {
  /** Stable destination id: the registry href (e.g. "/features/receive"). */
  destinationId: string;
  navLocation: NavLocation;
  navLevel: number;
  parentId?: string;
}) {
  trackEvent("nav_item_click", {
    destination_id: params.destinationId,
    nav_location: params.navLocation,
    nav_level: params.navLevel,
    destination_type: destinationTypeFor(params.destinationId),
    ...(params.parentId ? { parent_id: params.parentId } : {}),
  });
}

// ── Lead funnel: generate_lead → qualify_lead → close_convert_lead ───────────
// generate fires on a server-accepted submit; qualify on the work-email /
// qualified-topic signal the forms enforce before submit; close_convert on
// the outbound booking click after a generated lead (the only client-visible
// conversion). Sales acceptance itself stays server-side.

export function trackGenerateLead(params: {
  formId: string;
  leadType: string;
  topic?: string;
}) {
  trackEvent("generate_lead", {
    form_id: params.formId,
    lead_type: params.leadType,
    ...(params.topic ? { topic: params.topic } : {}),
  });
}

export function trackQualifyLead(params: {
  formId: string;
  reason: string;
  topic?: string;
}) {
  trackEvent("qualify_lead", {
    form_id: params.formId,
    qualification_reason: params.reason,
    ...(params.topic ? { topic: params.topic } : {}),
  });
}

export function trackCloseConvertLead(params: {
  formId: string;
  conversionType: string;
  topic?: string;
}) {
  trackEvent("close_convert_lead", {
    form_id: params.formId,
    conversion_type: params.conversionType,
    ...(params.topic ? { topic: params.topic } : {}),
  });
}

/** Scroll-depth diagnostic (§6H): custom 25/50/75/90 thresholds, once each. */
export function trackScrollDepth(percent: number, pagePath: string) {
  trackEvent("scroll_depth_pct", {
    percent,
    page_path: pagePath,
  });
}
