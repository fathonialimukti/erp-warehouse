# Build Plan — Marketing Landing & Navbar Redesign (full-feature spec)

Source of truth: `research/notes/final_report_marketing-landing-navbar-ef8404.md`
(ship-gate passed; §5 page specs, §6 requirements A–J, §7 sequence + gates G1–G5).
Stack: React 19 + Vite · HeroUI v3 (`Popover`, `Disclosure`, `Sheet` primitives — no Navbar
primitive exists in free v3; menu-role `Dropdown` is prohibited semantics for nav panels) ·
Tailwind v4 tokens in `apps/client/src/index.css` · react-intl (en/id) · existing routes in
`apps/client/src/routes.tsx`.

Current state (verified): home `/` = `apps/client/src/pages/LandingPage.tsx` with its own
inline navbar/footer, NOT wrapped by `MarketingLayout`; marketing group today =
`/features /pricing /about /contact /faq /privacy /terms` via `MarketingLayout`.
Spec adds routed destinations: `/features/<module>`, `/solutions/<segment>`,
`/customers[/<slug>]`, `/security`, `/integrations`, `/compare`, `/demo`, `/cookies`, `/dpa`.

Rules for every task: extend existing behavior — never delete/disable app routes, auth flow,
or existing content without replacing it with the spec equivalent. Permission strings n/a
(public pages); i18n keys en.json + id.json; mirror the nearest existing file named per task.

---

## Phase 0 — Pre-build decision gates (no code; owner: product/user, defaults pre-filled)

| Gate | Decision | Default if undecided |
|---|---|---|
| G1 Destination inventory | Count credible header destinations + subclusters per top-level item; apply §2B thresholds | Flat/grouped-dropdown header, NO mega panel until counted inventory crosses ≥8-in-≥3-subclusters (one item) or ≥16 header-wide |
| G2 Pricing model | Publishable prices (Model T) vs negotiated (Model N) | Model N: routed price-explainer anatomy page, no top-level Pricing slot, no fake tiers |
| G3 Trial confirmation | Confirm no self-serve trial exists | One solid header CTA only; second solid CTA blocked until trial ships |
| G4 Segment dimension | Solutions slicing dimension | 3PL / brand-ecommerce (tree-test validated before spokes duplicate) |
| G5 Registry strings | "Login" / "Book a Demo" default; challengers "Sign In" / "Speak to a Warehouse Expert" registered for A/B | Ship defaults; judge any change on qualified booked demos, never clicks |

Exit: G1 count sheet + G2 model recorded in this file's decision log (bottom). G4/G5 may ship on defaults.

## Task DAG (frontend-only; no schema/router work — public marketing surface)

### Layer 1 — Foundation (sequential)
- **T1 Nav registry + IA data** (frontend-engineer)
  - Create: `apps/client/src/pages/marketing/navRegistry.ts` — single source of truth:
    groups, destinations, hrefs (one label → one href; zero fragment hrefs in nav/footer),
    subclusters, per-item panel-eligibility flag (from G1 count), announcement-slot type.
  - Mirror: `apps/client/src/pages/marketing/marketingConfig.ts`.
  - Self-check: `bun run check-types`.
- **T2 i18n foundation keys** (frontend-engineer) — depends T1 key naming
  - Modify: `apps/client/src/locales/en.json`, `apps/client/src/locales/id.json`
    (`landing.nav.*` group/item labels, utility labels, CTA strings; remove reliance on
    hardcoded English literals currently in `_LandingNavbar.tsx`).
  - Self-check: `bun run check-types`.

### Layer 2 — Header & shell (parallel after Layer 1)
- **T3 Navbar rewrite — desktop + mobile** (frontend-engineer) — depends T1, T2
  - Modify: `apps/client/src/pages/landing/_LandingNavbar.tsx` (whole file incl. mobile):
    utility row (Contact, language switch if served) · 4–6 scope-determined groups ·
    real-link hub + separate disclosure button (`aria-expanded`), click/focus primary,
    hover only inside 300–500 ms intent envelope · ONE Popover mega panel on Platform
    ONLY if registry flag set by G1 (default off) · flat/single-column dropdowns elsewhere ·
    compact sticky + `scroll-padding-top` (WCAG 2.4.11) · `aria-current` active state ·
    one solid "Book a Demo" + quiet "Login" · mobile: combo bar (actions visible) + Sheet
    with stacked Disclosure groups top-level on open, ≥44px primary targets ·
    announcement slot: semantic/contextual only, never promo chrome, never nav-critical.
  - Mirror: APG disclosure navigation pattern (vault note `example-disclosure-navigation-menu-with-top-level-links-apg-wai-w3c`); keep existing scroll-shadow behavior.
  - Verify literal `aria-expanded` in rendered DOM (cc-7 residual) during QA.
  - Self-check: `bun run check-types`.
- **T6 Landing hub sections** (frontend-engineer) — parallel with T3 (disjoint files)
  - Modify: `_HeroSection.tsx`, `_FeaturesSection.tsx`, `_AiWorkflowShowcase.tsx`,
    `_RagShowcase.tsx`, `_StatsBar.tsx`, `_TechStackSection.tsx`, `_CtaSection.tsx`,
    `_LandingHeroScene.tsx` (under `apps/client/src/pages/landing/`):
    reorder to §5A lean hub — Hero (qualify) → proof strip → pain → mechanism previews
    (each ends "See <feature>" routed) → named outcome → integrations strip → pricing teaser
    → ≤3-question preview (never labeled FAQ) → closing demo; same "Book a Demo" repeated
    after proof blocks; anchors become intra-hub orientation only.
  - Self-check: `bun run check-types`.
- **T7 Footer IA** (frontend-engineer) — parallel (owns `_FooterSection.tsx` only)
  - Modify: `apps/client/src/pages/landing/_FooterSection.tsx` → routed sitemap columns
    (Platform, Solutions, Resources, Company, Legal; support vs resources/trust split),
    zero fragment hrefs, mirrors registry from T1.
  - Self-check: `bun run check-types`.

### Layer 3 — Shell unification + routed pages (parallel groups, disjoint files)
- **T5 Shell unification** (frontend-engineer) — depends T3
  - Modify: `apps/client/src/pages/LandingPage.tsx` (wrap in `MarketingLayout`, delete
    inline navbar/footer duplication), `apps/client/src/pages/marketing/MarketingLayout.tsx`
    (skip-link already present — verify sticky offset + focus visibility).
  - Self-check: `bun run check-types` + public-pages e2e (see T14).
- **T8 Features hub + module spokes** (frontend-engineer) — depends T1
  - Modify: `apps/client/src/pages/marketing/FeaturesPage.tsx` → workflow-grouped hub
    (receiving → putaway/inventory → picking → packing/shipping → returns).
  - Create: `apps/client/src/pages/marketing/features/ModuleSpokePage.tsx` (shared spoke
    template: problem → mechanism → interactive-demo fallback → proof → objections → 1 CTA)
    + per-module entries wired to routes `/features/<module>` (5 modules above).
- **T9a Solutions + Customers** (frontend-engineer) — depends T1, G4 default
  - Create: `apps/client/src/pages/marketing/SolutionsPage.tsx` (+ `/solutions/<segment>`
    spokes for G4 segments where proof genuinely differs),
    `CustomersPage.tsx` + customer story template (`/customers[/<slug>]`, dated ratings).
- **T9b Security / Integrations / Compare / Demo** (frontend-engineer) — depends T1
  - Create: `SecurityPage.tsx` (SOC 2/MFA-SSO/RBAC/audit inventory), `IntegrationsPage.tsx`,
    `ComparePage.tsx`, `DemoPage.tsx` (minimal fields, calendar, next step stated;
    campaign variant may strip nav per §7 boundary table).
- **T10a Pricing page** (frontend-engineer) — depends G2 decision
  - Modify: `apps/client/src/pages/marketing/PricingPage.tsx` → Model T transparent tiers
    OR Model N four-part explainer anatomy (core/modules/volume/onboarding), per G2.
- **T10b About / FAQ / Contact upgrade** (frontend-engineer) — parallel disjoint files
  - Modify: `AboutPage.tsx` (trust stack), `FaqPage.tsx` (sales-sourced grouped Q&A linking
    to owning pages), `ContactPage.tsx` (enquiry-type routing, work-email validation,
    phone/office alternatives).
- **T10c Legal set** (frontend-engineer) — parallel disjoint files
  - Modify: `PrivacyPage.tsx`, `TermsPage.tsx` (summary-first, ≥14pt sentence case, TOC,
    dates/changes) · Create: `CookiesPage.tsx`, `DpaPage.tsx` (routes `/cookies`, `/dpa`).
- **T11 Analytics instrumentation** (frontend-engineer) — depends T1 (stable IDs) + T3
  - Discover existing tracking util first (grep analytics/GTM in `apps/client/src`).
  - Create/modify per discovery: stable-ID `nav_menu_open` / `nav_item_click`
    (`nav_location`, `nav_level`, `destination_type`), GA4 recommended-event chain
    `generate_lead → qualify_lead → close_convert_lead`, consent-mode + server-side tagging
    primaries applied (Google docs fetched step 13), scroll-depth diagnostic.
    NO visible-text event IDs.
  - Self-check: `bun run check-types`.

### Layer 4 — Registration & i18n completion (parallel, disjoint shared files)
- **T12 Routes registration** (frontend-engineer) — depends T5, T8, T9a, T9b, T10a–c paths fixed
  - Modify ONLY: `apps/client/src/routes.tsx` — register new marketing routes under
    `MarketingLayout` group; home `/` keeps `LandingPage` element (now shell-wrapped internally).
- **T13 i18n completion sweep** (frontend-engineer) — depends T6–T10 page copy defined
  - Modify ONLY: `apps/client/src/locales/en.json` + `id.json` — all new page/section keys,
    en/id parity check (no hardcoded literals left in changed files).

### Layer 5 — Verification (once, after all implementers report)
- **T14 Tests + checks** (frontend-engineer, then single code-reviewer pass)
  - Extend: `apps/client/src/tests/e2e/public-pages.spec.ts` (new routes render, nav links
    resolve to real hrefs, mobile sheet opens/closes, aria-expanded present in DOM,
    skip-link works, no fragment hrefs in header/footer).
  - Run: `bun run check-types` + scoped `bunx vitest run` / playwright public-pages only.
  - Manual QA list: keyboard-only pass, hover/focus pass, 375px mobile pass,
    en + id locale pass, Lighthouse DOM/INP spot-check (single markup source).

## Sequencing (implementation order ≠ scope cuts)
Phase 0 gates → T1 → T2 → {T3, T6, T7} → {T5, T8, T9a, T9b, T10a, T10b, T10c, T11} → {T12, T13} → T14.
Full-feature scope ships whole; phases only order the work. Pre-launch validation
(card sort → moderated pilots → two-set tree test, n≈50/group) runs against the T1 registry
labels BEFORE T3 panel contents freeze; verdict metric = sales-accepted demo rate over
1–2 business cycles (report §6H).

## Risks / open items carried from research
- G1 count and G2 pricing model are user/product decisions — defaults above unblock build.
- Manhattan/Blue Yonder headers unobservable (auth-walled): census rests on Tecsys; do not
  copy competitor headers wholesale.
- Mega thresholds (≥8-in-≥3 / ≥16) are derived, Baymard-anchored (~10/group), NOT measured law —
  tree-test flip condition attached in report §7.
- HeroUI v3: no Navbar primitive; `aria-expanded` rendering must be verified in DOM at build.
- Performance: single responsive markup (no duplicated mobile DOM); panel DOM budget per §6I.

## Decision log
- G1: flat/grouped-dropdown header shipped (all panelEligible=false); mega panel flips only if counted inventory crosses thresholds. · G2: Model N explainer shipped on /pricing (config tiers are reference anatomy only, no fake checkout). · G3: one solid header CTA (Book a Demo); live-demo /login links gated by useDemoLoginEnabled. · G4: 3PL + brand-ecommerce spokes; retail-wholesale built but optional in nav/footer. · G5: defaults shipped (Login / Book a Demo), challengers A/B-bound per report §6H.
