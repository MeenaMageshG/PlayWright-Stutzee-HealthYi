import { Page, Locator } from '@playwright/test';
import { WaitHelper } from '../utils/waitHelper';

export class DashboardPage {
  readonly page: Page;
  readonly waitHelper: WaitHelper;

  readonly organiserHeader: Locator;
  readonly impersonateBtn: Locator;
  readonly eventsMenu: Locator;
  readonly healthyEvent: Locator;

  constructor(page: Page) {
    this.page = page;
    this.waitHelper = new WaitHelper(page);

    // Organisers sidebar menu icon or section
    this.organiserHeader = page.locator("(//div[@class='MuiListItemIcon-root css-1m6nznw'])[1]");

    // Impersonate button (5th instance based on your earlier locator)
    this.impersonateBtn = page.locator("(//button[@aria-label='Impersonate'])[4]");

    // ✅ Corrected Events menu — matches actual clickable anchor link
    this.eventsMenu = page.locator('a[href="/event"], a:has-text("Events")');

    // HEALTHYi event card or title
    this.healthyEvent = page.locator("//p[text()='HEALTHYi']");
  }

  async goToOrganisers() {
    await this.waitHelper.waitForElement(this.organiserHeader);
    await this.organiserHeader.click();
  }

  async impersonateOrganiser() {
    await this.waitHelper.waitForElement(this.organiserHeader);
    await this.organiserHeader.click();

    await this.waitHelper.waitForElement(this.impersonateBtn);
    await this.impersonateBtn.click();

    // Optional: wait for impersonation navigation to complete
    await this.page.waitForLoadState('networkidle');
  }

  async goToEvents() {
    await this.waitHelper.waitForElement(this.eventsMenu);
    await this.eventsMenu.click();
    // ✅ Ensure navigation to Events page completes before proceeding
    await this.page.waitForURL('**/event', { timeout: 10000 });
  }

  async openHealthyEvent() {
    await this.waitHelper.waitForElement(this.healthyEvent);
    await this.healthyEvent.click();
  }

  // ✅ Combined flow with reliable waits
  async navigateToHealthyEvent() {
    await this.goToOrganisers();
    await this.impersonateOrganiser();
    await this.goToEvents();
    await this.openHealthyEvent();
  }
}
