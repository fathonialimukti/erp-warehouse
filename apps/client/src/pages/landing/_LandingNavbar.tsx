import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { useIntl } from "react-intl";
import {
  Button,
  Disclosure,
  Drawer,
  ListBox,
  Popover,
  Select,
} from "@heroui/react";
import { HamburgerIcon, ChevronDownIcon } from "./_LandingIcons";
import appLogoUrl from "../../assets/logo.svg?url";
import { navRegistry, type NavGroup } from "../marketing/navRegistry";
import { useLocale } from "../../lib/useLocale";
import { isLocale, localeSymbols, supportedLocales } from "../../lib/i18n";
import {
  trackNavItemClick,
  trackNavMenuOpen,
  trackScrollDepth,
} from "../../lib/analytics";

/**
 * Marketing header (§4A/§6C of the navbar research report).
 *
 * Real-link hubs with separate disclosure buttons (APG disclosure navigation,
 * no menu role). Hover only opens inside a 400 ms intent envelope; click,
 * Enter and Space stay the guaranteed triggers. `panelEligible` in the T1
 * registry is false today, so every dropdown renders flat; the Platform mega
 * panel is the same list with a multi-column layout when G1 flips the flag.
 */

// Dwell before hover opens, grace before hover closes (Baymard 300–500 ms).
const HOVER_OPEN_DELAY = 400;
const HOVER_CLOSE_DELAY = 400;

const focusRing =
  "rounded-md outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background";

/** Registry subclusters that are real destinations today (skip optional + `<slug>` patterns). */
const linkableSubclusters = (group: NavGroup) =>
  (group.subclusters ?? []).filter(
    (item) => !item.optional && !item.href.includes("<"),
  );

const isSectionActive = (pathname: string, href: string) =>
  pathname === href || pathname.startsWith(`${href}/`);

function LocaleSwitch({ touch = false }: { touch?: boolean }) {
  const intl = useIntl();
  const { locale, setLocale } = useLocale();

  return (
    <Select
      selectedKey={locale}
      onSelectionChange={(key) => {
        if (isLocale(key)) setLocale(key);
      }}
      aria-label={intl.formatMessage({ id: "landing.nav.utility.locale" })}
      className="w-auto"
    >
      <Select.Trigger
        className={`${focusRing} min-w-0 gap-1 border-0 bg-transparent py-2 pe-4 ps-0 text-sm font-medium text-muted shadow-none transition-colors hover:bg-transparent hover:text-accent ${touch ? "min-h-11 min-w-11" : ""}`}
      >
        <Select.Value>{localeSymbols[locale]}</Select.Value>
        <Select.Indicator className="end-0 size-3.5 text-current" />
      </Select.Trigger>
      <Select.Popover>
        <ListBox>
          {supportedLocales.map((item) => (
            <ListBox.Item key={item} id={item} textValue={localeSymbols[item]}>
              <span className="font-semibold">{localeSymbols[item]}</span>
              <ListBox.ItemIndicator />
            </ListBox.Item>
          ))}
        </ListBox>
      </Select.Popover>
    </Select>
  );
}

interface DesktopGroupProps {
  group: NavGroup;
  label: string;
  pathname: string;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

function DesktopGroup({
  group,
  label,
  pathname,
  isOpen,
  onOpenChange,
}: DesktopGroupProps) {
  const intl = useIntl();
  const items = linkableSubclusters(group);
  const openTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const openedByHover = useRef(false);
  const panelId = `nav-panel-${group.href.replace(/\W+/g, "-")}`;
  const active = isSectionActive(pathname, group.href);

  useEffect(() => {
    return () => {
      if (openTimer.current) clearTimeout(openTimer.current);
      if (closeTimer.current) clearTimeout(closeTimer.current);
    };
  }, []);

  const scheduleOpen = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    if (isOpen || openTimer.current) return;
    openTimer.current = setTimeout(() => {
      openedByHover.current = true;
      onOpenChange(true);
    }, HOVER_OPEN_DELAY);
  };

  const scheduleClose = () => {
    if (openTimer.current) clearTimeout(openTimer.current);
    openTimer.current = null;
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => {
      if (openedByHover.current) onOpenChange(false);
    }, HOVER_CLOSE_DELAY);
  };

  const cancelClose = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = null;
  };

  return (
    <li
      className="relative flex items-center"
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") scheduleOpen();
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse") scheduleClose();
      }}
    >
      <Link
        to={group.href}
        onClick={() =>
          trackNavItemClick({
            destinationId: group.href,
            navLocation: "header_desktop",
            navLevel: 1,
          })
        }
        aria-current={pathname === group.href ? "page" : undefined}
        className={`${focusRing} px-2 py-2 text-sm font-medium whitespace-nowrap transition-colors xl:px-2.5 ${
          active ? "text-accent" : "text-muted hover:text-accent"
        }`}
      >
        {label}
      </Link>

      {items.length > 0 && (
        <Popover
          isOpen={isOpen}
          onOpenChange={(open) => {
            if (open) {
              trackNavMenuOpen({
                navLocation: "header_desktop",
                navLevel: 1,
                parentId: group.href,
                trigger: openedByHover.current ? "hover" : "click",
              });
            }
            openedByHover.current = false;
            onOpenChange(open);
          }}
        >
          <Popover.Trigger
            aria-label={label}
            aria-expanded={isOpen}
            aria-controls={panelId}
            className={`flex size-5 items-center justify-center rounded text-muted transition-colors hover:text-accent xl:size-6 ${focusRing}`}
          >
            <ChevronDownIcon
              aria-hidden="true"
              className={`size-3.5 transition-transform duration-200 ${
                isOpen ? "rotate-180" : ""
              }`}
            />
          </Popover.Trigger>
          <Popover.Content placement="bottom" offset={4}>
            <Popover.Dialog
              id={panelId}
              aria-label={label}
              className="border border-border bg-surface p-2 shadow-lg"
              onPointerEnter={cancelClose}
              onPointerLeave={(event) => {
                if (event.pointerType === "mouse") scheduleClose();
              }}
            >
              <ul
                className={
                  group.panelEligible
                    ? "grid w-[min(42rem,calc(100vw-3rem))] grid-cols-3 gap-x-6 gap-y-1"
                    : "flex w-56 flex-col"
                }
              >
                {items.map((item) => (
                  <li key={item.href}>
                    <Link
                      to={item.href}
                      aria-current={pathname === item.href ? "page" : undefined}
                      onClick={() => {
                        trackNavItemClick({
                          destinationId: item.href,
                          navLocation: "header_desktop",
                          navLevel: 2,
                          parentId: group.href,
                        });
                        onOpenChange(false);
                      }}
                      className={`${focusRing} block rounded-lg px-3 py-2 text-sm transition-colors hover:bg-default hover:text-foreground ${
                        pathname === item.href ? "text-accent" : "text-muted"
                      }`}
                    >
                      {intl.formatMessage({ id: item.labelKey })}
                    </Link>
                  </li>
                ))}
              </ul>
            </Popover.Dialog>
          </Popover.Content>
        </Popover>
      )}
    </li>
  );
}

interface MobileGroupProps {
  group: NavGroup;
  label: string;
  pathname: string;
  onNavigate: () => void;
}

function MobileGroup({ group, label, pathname, onNavigate }: MobileGroupProps) {
  const intl = useIntl();
  const items = linkableSubclusters(group);

  const hubLink = (
    <Link
      to={group.href}
      onClick={() => {
        trackNavItemClick({
          destinationId: group.href,
          navLocation: "header_mobile",
          navLevel: 1,
        });
        onNavigate();
      }}
      aria-current={pathname === group.href ? "page" : undefined}
      className={`${focusRing} flex min-h-11 flex-1 items-center px-2 text-sm font-medium ${
        isSectionActive(pathname, group.href)
          ? "text-accent"
          : "text-foreground"
      }`}
    >
      {label}
    </Link>
  );

  if (items.length === 0) {
    return <li className="flex items-center">{hubLink}</li>;
  }

  return (
    <li>
      <Disclosure>
        <Disclosure.Heading>
          <div className="flex items-center">
            {hubLink}
            <Disclosure.Trigger
              aria-label={label}
              className={`${focusRing} flex size-11 items-center justify-center rounded-lg text-muted transition-colors hover:text-accent`}
            >
              <Disclosure.Indicator />
            </Disclosure.Trigger>
          </div>
        </Disclosure.Heading>
        <Disclosure.Content>
          <Disclosure.Body className="pb-1 pl-4">
            <ul className="ml-2 flex flex-col border-l border-border/60 pl-2">
              {items.map((item) => (
                <li key={item.href}>
                  <Link
                    to={item.href}
                    onClick={() => {
                      trackNavItemClick({
                        destinationId: item.href,
                        navLocation: "header_mobile",
                        navLevel: 2,
                        parentId: group.href,
                      });
                      onNavigate();
                    }}
                    aria-current={pathname === item.href ? "page" : undefined}
                    className={`${focusRing} flex min-h-11 items-center px-2 text-sm ${
                      pathname === item.href
                        ? "text-accent"
                        : "text-muted-foreground hover:text-accent"
                    }`}
                  >
                    {intl.formatMessage({ id: item.labelKey })}
                  </Link>
                </li>
              ))}
            </ul>
          </Disclosure.Body>
        </Disclosure.Content>
      </Disclosure>
    </li>
  );
}

interface LandingNavbarProps {
  /** Contextual, semantic notice only (never promo chrome, never nav-critical). */
  announcement?: ReactNode;
}

function LandingNavbar({ announcement }: LandingNavbarProps) {
  const intl = useIntl();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const headerRef = useRef<HTMLElement | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  const label = (key: string) => intl.formatMessage({ id: key });
  const brand = label("landing.nav.logo_alt");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // WCAG 2.4.11: anchor targets must clear the sticky header.
  useEffect(() => {
    const element = headerRef.current;
    if (!element) return;
    const apply = () => {
      document.documentElement.style.scrollPaddingTop = `${element.offsetHeight + 8}px`;
    };
    apply();
    const observer =
      typeof ResizeObserver === "undefined" ? null : new ResizeObserver(apply);
    observer?.observe(element);
    return () => {
      observer?.disconnect();
      document.documentElement.style.scrollPaddingTop = "";
    };
  }, []);

  // A navigation always ends in a closed panel.
  useEffect(() => {
    setOpenGroup(null);
  }, [pathname]);

  // Scroll-depth diagnostic (§6H): one event per 25/50/75/90 threshold,
  // reset per page (pathname) so SPA navigations re-measure.
  useEffect(() => {
    const fired = new Set<number>();
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (max <= 0) return;
      const percent = Math.min(100, (window.scrollY / max) * 100);
      for (const threshold of [25, 50, 75, 90]) {
        if (percent >= threshold && !fired.has(threshold)) {
          fired.add(threshold);
          trackScrollDepth(threshold, pathname);
        }
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  const closeMobile = () => setMobileOpen(false);

  return (
    <>
      {announcement ? (
        <div className="border-b border-border bg-surface px-4 py-2 text-center text-xs text-muted-foreground">
          {announcement}
        </div>
      ) : null}

      <header
        ref={headerRef}
        className={`sticky top-0 z-50 border-b transition-all duration-300 ${
          scrolled
            ? "border-border bg-surface/95 shadow-sm backdrop-blur-lg"
            : "border-border/80 bg-surface/90 backdrop-blur-md"
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2.5 sm:px-6 lg:gap-3 lg:px-10 xl:gap-4">
          <Link
            to="/"
            aria-label={brand}
            onClick={() =>
              trackNavItemClick({
                destinationId: "/",
                navLocation: "header_brand",
                navLevel: 0,
              })
            }
            className={`${focusRing} flex items-center gap-2.5`}
          >
            <img src={appLogoUrl} alt="" className="size-8" />
            <span className="hidden text-lg font-bold tracking-tight text-foreground sm:inline">
              {brand}
            </span>
          </Link>

          {/* Desktop groups */}
          <nav aria-label={brand} className="hidden lg:block">
            <ul className="flex items-center xl:gap-0.5">
              {navRegistry.groups.map((group) => (
                <DesktopGroup
                  key={group.href}
                  group={group}
                  label={label(group.labelKey)}
                  pathname={pathname}
                  isOpen={openGroup === group.href}
                  onOpenChange={(open) =>
                    setOpenGroup((current) =>
                      open
                        ? group.href
                        : current === group.href
                          ? null
                          : current,
                    )
                  }
                />
              ))}
              <li className="flex items-center">
                <Link
                  to={navRegistry.utility.contact.href}
                  onClick={() =>
                    trackNavItemClick({
                      destinationId: navRegistry.utility.contact.href,
                      navLocation: "header_desktop",
                      navLevel: 1,
                    })
                  }
                  className={`${focusRing} px-2 py-2 text-sm font-medium whitespace-nowrap text-muted transition-colors hover:text-accent xl:px-2.5`}
                >
                  {label(navRegistry.utility.contact.labelKey)}
                </Link>
              </li>
            </ul>
          </nav>

          {/* Desktop actions: one solid primary + quiet login. */}
          <div className="hidden items-center gap-3 lg:flex xl:gap-4">
            <Link
              to={navRegistry.actions.login.href}
              onClick={() =>
                trackNavItemClick({
                  destinationId: navRegistry.actions.login.href,
                  navLocation: "header_desktop",
                  navLevel: 1,
                })
              }
              className={`${focusRing} text-sm font-medium text-muted transition-colors hover:text-accent`}
            >
              {label(navRegistry.actions.login.labelKey)}
            </Link>
            <LocaleSwitch />
            <Button
              variant="primary"
              size="sm"
              onPress={() => {
                navigate(navRegistry.actions.primaryCta.href);
                trackNavItemClick({
                  destinationId: navRegistry.actions.primaryCta.href,
                  navLocation: "header_desktop",
                  navLevel: 1,
                });
              }}
            >
              {label(navRegistry.actions.primaryCta.labelKey)}
            </Button>
          </div>

          {/* Mobile combo bar: actions stay visible beside the menu button. */}
          <div className="flex items-center gap-1.5 lg:hidden">
            <Link
              to={navRegistry.actions.login.href}
              onClick={() =>
                trackNavItemClick({
                  destinationId: navRegistry.actions.login.href,
                  navLocation: "header_mobile",
                  navLevel: 1,
                })
              }
              className={`${focusRing} inline-flex min-h-11 items-center px-2 py-2 text-sm font-medium text-muted transition-colors hover:text-accent`}
            >
              {label(navRegistry.actions.login.labelKey)}
            </Link>
            <Button
              variant="primary"
              size="sm"
              className="min-h-11 whitespace-nowrap"
              onPress={() => {
                navigate(navRegistry.actions.primaryCta.href);
                trackNavItemClick({
                  destinationId: navRegistry.actions.primaryCta.href,
                  navLocation: "header_mobile",
                  navLevel: 1,
                });
              }}
            >
              {label(navRegistry.actions.primaryCta.labelKey)}
            </Button>
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label={label("nav_menu")}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav"
              className={`${focusRing} flex size-11 items-center justify-center rounded-lg border border-border text-foreground`}
            >
              <HamburgerIcon className="size-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile sheet: stacked disclosures, groups collapsed on open. */}
      <Drawer>
        <Drawer.Backdrop
          isOpen={mobileOpen}
          onOpenChange={(open) => {
            if (open) {
              trackNavMenuOpen({
                navLocation: "mobile_drawer",
                navLevel: 1,
                trigger: "click",
              });
            }
            setMobileOpen(open);
          }}
          variant="opaque"
          aria-label={label("nav_menu")}
        >
          <Drawer.Content placement="right">
            <Drawer.Dialog
              aria-label={label("nav_menu")}
              className="w-88 max-w-[92vw] bg-surface"
            >
              <Drawer.Header>
                <div className="flex items-center justify-between px-5 pt-4 pb-2">
                  <Drawer.Heading className="text-base font-semibold text-foreground">
                    {label("nav_menu")}
                  </Drawer.Heading>
                  <Drawer.CloseTrigger
                    aria-label={label("landing.rag.modal_close")}
                  />
                </div>
              </Drawer.Header>

              <Drawer.Body>
                <nav id="mobile-nav" aria-label={brand}>
                  <ul className="flex flex-col divide-y divide-border/60 px-2">
                    {navRegistry.groups.map((group) => (
                      <MobileGroup
                        key={group.href}
                        group={group}
                        label={label(group.labelKey)}
                        pathname={pathname}
                        onNavigate={closeMobile}
                      />
                    ))}
                  </ul>
                  <div className="mt-4 flex items-center justify-between border-t border-border px-4 py-3">
                    <Link
                      to={navRegistry.utility.contact.href}
                      onClick={() => {
                        trackNavItemClick({
                          destinationId: navRegistry.utility.contact.href,
                          navLocation: "mobile_drawer",
                          navLevel: 1,
                        });
                        closeMobile();
                      }}
                      className={`${focusRing} text-sm text-muted transition-colors hover:text-accent`}
                    >
                      {label(navRegistry.utility.contact.labelKey)}
                    </Link>
                    <LocaleSwitch touch />
                  </div>
                </nav>
              </Drawer.Body>

              <Drawer.Footer>
                <div className="flex flex-col gap-2 px-4 pt-2 pb-4">
                  <Button
                    variant="primary"
                    fullWidth
                    className="min-h-11"
                    onPress={() => {
                      closeMobile();
                      navigate(navRegistry.actions.primaryCta.href);
                      trackNavItemClick({
                        destinationId: navRegistry.actions.primaryCta.href,
                        navLocation: "mobile_drawer",
                        navLevel: 1,
                      });
                    }}
                  >
                    {label(navRegistry.actions.primaryCta.labelKey)}
                  </Button>
                  <Button
                    variant="ghost"
                    fullWidth
                    className="min-h-11"
                    onPress={() => {
                      closeMobile();
                      navigate(navRegistry.actions.login.href);
                      trackNavItemClick({
                        destinationId: navRegistry.actions.login.href,
                        navLocation: "mobile_drawer",
                        navLevel: 1,
                      });
                    }}
                  >
                    {label(navRegistry.actions.login.labelKey)}
                  </Button>
                </div>
              </Drawer.Footer>
            </Drawer.Dialog>
          </Drawer.Content>
        </Drawer.Backdrop>
      </Drawer>
    </>
  );
}

export { LandingNavbar };
