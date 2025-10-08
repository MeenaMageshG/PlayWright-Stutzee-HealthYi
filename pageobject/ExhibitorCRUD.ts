import { Page, Locator, expect } from '@playwright/test';
import { WaitHelper } from '../utils/waitHelper';

export class ExhibitorCRUD {
  readonly page: Page;
  readonly waitHelper: WaitHelper;

  // Menu locators
  readonly organisersMenu: Locator;
  readonly impersonateButton: Locator;
  readonly eventsMenu: Locator;
  readonly healthyEvent: Locator;
  readonly participantsMenu: Locator;
  readonly exhibitorsMenu: Locator;

  // Form locators
  readonly addButton: Locator;
  readonly industryField: Locator;
  readonly chooseIndustry: Locator;
  readonly exhibitorNameField: Locator;
  readonly exhibitorCompanyField: Locator;
  readonly exhibitorEmailField: Locator;
  readonly exhibitorPhoneField: Locator;
  readonly selectStall: Locator;
  readonly selectStallType: Locator;
  readonly createButton: Locator;
  readonly updateButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.waitHelper = new WaitHelper(page);

    // Menu locators
    this.organisersMenu = page.locator("(//div[@class='MuiListItemIcon-root css-1m6nznw'])[1]");
    this.impersonateButton = page.locator("(//button[@aria-label='Impersonate'])[4]");
    this.eventsMenu = page.locator("a[href='/event'], a:has-text('Events')");
    this.healthyEvent = page.locator("//p[normalize-space()='HEALTHYi']");
    this.participantsMenu = page.locator("(//div[@class='MuiListItemIcon-root css-1m6nznw'])[2]");
    this.exhibitorsMenu = page.locator("//h6[normalize-space()='Exhibitors']");
    
    // Form locators
    this.addButton = page.locator("(//button[normalize-space()='Add'])[1]");
    this.industryField = page.locator("//label[contains(normalize-space(), 'Industry')]/following-sibling::div//input");
    this.chooseIndustry = page.locator("//li[normalize-space()='IT & Software']");
    this.exhibitorNameField = page.locator("//input[@id='name']");
    this.exhibitorCompanyField = page.locator("//input[@id='companyName']");
    this.exhibitorEmailField = page.locator("//input[@id='email']");
    this.exhibitorPhoneField = page.locator("//input[@id='phone']");
    this.selectStall = page.locator("//input[@id='stall']");
    this.selectStallType = page.locator("//li[@id='stall-option-1']");
    this.createButton = page.locator("//button[normalize-space()='Create']");
    this.updateButton = page.locator("//button[normalize-space()='Update']");
  }

  // Navigate to Exhibitors section
  async navigateToExhibitors() {
    await this.waitHelper.waitForElement(this.organisersMenu);
    await this.organisersMenu.click();
    await this.waitHelper.waitForElement(this.impersonateButton);
    await this.impersonateButton.click();
    await this.waitHelper.waitForElement(this.eventsMenu);
    await this.eventsMenu.click();
    await this.waitHelper.waitForElement(this.healthyEvent);
    await this.healthyEvent.click();
    await this.waitHelper.waitForElement(this.participantsMenu);
    await this.participantsMenu.click();
    await this.waitHelper.waitForElement(this.exhibitorsMenu);
    await this.exhibitorsMenu.click();
  }

  // Create new Exhibitor
  async createExhibitor(name: string, company: string, email: string, phone: string) {
    await this.waitHelper.waitForElement(this.addButton);
    await this.addButton.click();

    await this.waitHelper.waitForElement(this.industryField);
    await this.industryField.click();
    await this.chooseIndustry.click();

    await this.exhibitorNameField.fill(name);
    await this.exhibitorCompanyField.fill(company);
    await this.exhibitorEmailField.fill(email);
    await this.exhibitorPhoneField.fill(phone);

    await this.selectStall.click();
    await this.selectStallType.click();

    await this.createButton.click();

    const successMessage = this.page.locator("text=Exhibitor added successfully");
    await expect(successMessage).toBeVisible({ timeout: 5000 });
  }

  // Update Exhibitor by name
  async updateExhibitor(oldName: string, newName: string) {
  const exhibitorRow = this.page.locator('tr', { hasText: 'NextGen Solutions' });
    const editButton = exhibitorRow.locator("//button[@aria-label='Edit']");
    await this.waitHelper.waitForElement(editButton);
    await editButton.click();

    await this.waitHelper.waitForElement(this.exhibitorNameField);
    await this.exhibitorNameField.fill(newName);

    await this.updateButton.click();

    const updateMsg = this.page.locator("text=Exhibitor updated successfully");
    await expect(updateMsg).toBeVisible({ timeout: 5000 });
    await this.waitHelper.waitForElement(this.participantsMenu);
    await this.participantsMenu.click();
    await this.waitHelper.waitForElement(this.exhibitorsMenu);
    await this.exhibitorsMenu.click();
  }

  // Delete Exhibitor by name
  async deleteExhibitorByName(name: string) {
     const exhibitorRow = this.page.locator('tr', { hasText: 'NextGen Solutions' });
    const deleteButton = exhibitorRow.locator("button[aria-label='Delete']");
    await this.waitHelper.waitForElement(deleteButton);
    await deleteButton.click();

    const confirmDelete = this.page.locator("(//button[normalize-space()='Delete'])[1]");
    await this.waitHelper.waitForElement(confirmDelete);
    await confirmDelete.click();

    const deleteMsg = this.page.locator("text=Exhibitor deleted successfully");
    await expect(deleteMsg).toBeVisible({ timeout: 5000 });
  }
}
