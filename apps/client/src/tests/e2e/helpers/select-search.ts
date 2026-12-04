import { Page } from "@playwright/test";

/**
 * Open a SelectSearch dropdown by its aria-label and select the first available option.
 * The SelectSearch is a server-backed dropdown with a search field inside a popover.
 * HeroUI Select renders as a button, not a combobox.
 *
 * Structure inside Select.Popover:
 *   <div> <SearchField (aria-label="Search …")> </div> <ListBox role="listbox"> …
 * so the search input is a SIBLING of the listbox, never a descendant.
 */
export async function selectSearchOption(
  page: Page,
  ariaLabel: string | RegExp,
  searchTerm: string,
): Promise<void> {
  // Scope to main content: sidebar/nav buttons can share the same name
  // (e.g. 'Warehouses') and a page-wide match navigates away mid-flow.
  const trigger = page
    .locator("main")
    .getByRole("button", { name: ariaLabel })
    .first();
  await trigger.click();

  // Scope to HeroUI's Select popover. The page also has a sidebar menu search
  // (`aria-label="Search menu..."`), so a page-wide `input[aria-label*=
  // "Search"]` locator could type into the wrong field and never populate the
  // listbox. The popover is portalled to <body>.
  const popover = page.locator('[data-slot="select-popover"]:visible').last();
  await popover.waitFor({ state: "visible", timeout: 8000 });

  // Type a search term to trigger the debounced query.
  const term = searchTerm || "a";
  const searchInput = popover
    .locator('input[data-slot="search-field-input"]')
    .first();
  await searchInput.fill(term);

  // Pick the first option of this popover. Waiting on the option replaces the
  // old fixed 2.5s sleep and absorbs debounce + network latency.
  const option = popover.locator('[role="option"]').first();
  await option.waitFor({ state: "visible", timeout: 10000 });
  await option.click({ timeout: 8000 });

  // HeroUI can keep the popover mounted through its close animation. Escape
  // makes the dismissal deterministic before the caller targets another field.
  await page.keyboard.press("Escape").catch(() => undefined);
  await page
    .locator('[role="listbox"]:visible')
    .first()
    .waitFor({ state: "hidden", timeout: 5000 })
    .catch(() => undefined);
  await page.waitForTimeout(300);
}
