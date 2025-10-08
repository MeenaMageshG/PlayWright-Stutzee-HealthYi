import { Page, Locator, expect } from '@playwright/test';
 import { WaitHelper } from '../utils/waitHelper';
export class SpeakerCRUD {
  readonly page: Page;
  readonly waitHelper: WaitHelper;

  // Menu locators
  readonly organisersMenu: Locator;
  readonly impersonateButton: Locator;
  readonly eventsMenu: Locator;
  readonly healthyEvent: Locator;
  readonly participantsMenu: Locator;
  readonly speakersMenu: Locator;

  // Form locators
  readonly addButton: Locator;
  readonly speakerNameField: Locator;
  readonly speakerorganizationField: Locator;
  readonly speakerEmailField: Locator;
  readonly speakerPhoneField: Locator;
  readonly speakerDesignationField: Locator;
  readonly createButton: Locator;
  readonly searchField: Locator;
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
    this.speakersMenu = page.locator("//h6[normalize-space()='Speakers']");

    // Form locators
    this.addButton = page.locator("(//button[normalize-space()='Add'])[1]");
    this.speakerNameField = page.locator("(//input[@id='name'])[1]");
    this.speakerorganizationField = page.locator("(//input[@id='organisation'])[1]");
    this.speakerEmailField = page.locator("(//input[@id='email'])[1]");
    this.speakerPhoneField = page.locator("(//input[@id='phone'])[1]");
    this.speakerDesignationField = page.locator("(//input[@id='designation'])[1]");
    this.createButton = page.locator("(//button[normalize-space()='Create'])[1]");
    this.searchField = page.locator("input[placeholder^='Search']");
    this.updateButton = page.locator("//button[normalize-space()='Update']");
  }

  // Navigate to Speakers section
  async navigateToSpeakers() {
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
    await this.waitHelper.waitForElement(this.speakersMenu);
    await this.speakersMenu.click();
  }

  // Create a new Speaker
  async createSpeaker(name: string, organization: string, email: string, phone: string, designation: string) {
    await this.waitHelper.waitForElement(this.addButton);
    await this.addButton.click();

    await this.waitHelper.waitForElement(this.speakerNameField);
    await this.speakerNameField.fill(name);
    await this.speakerorganizationField.fill(organization);
    await this.speakerEmailField.fill(email);
    await this.speakerPhoneField.fill(phone);
    await this.speakerDesignationField.fill(designation);

    await this.createButton.click();

    // Search after creation
    await this.waitHelper.waitForElement(this.searchField);
    await this.searchField.fill(name);
  }

  // 🔹 Helper: Search and return speaker row
  private async getSpeakerRowByName(name: string) {
    await this.waitHelper.waitForElement(this.searchField);
    await this.searchField.fill(name);

    const speakerRow = this.page.locator('tr', { hasText: name });
    await this.waitHelper.waitForElement(speakerRow);
    return speakerRow;
  }

  // Update Speaker by name
  async updateSpeaker(oldName: string, newName: string) {
    const speakerRow = await this.getSpeakerRowByName(oldName);
    const editButton = speakerRow.locator("button[aria-label='Edit']");
    await this.waitHelper.waitForElement(editButton);
    await editButton.click();

    await this.waitHelper.waitForElement(this.speakerNameField);
    await this.speakerNameField.fill(newName);
    await this.updateButton.click();

 }

  async deleteSpeakerByName(name: string) {
    const speakerRow = await this.getSpeakerRowByName(name);
    const deleteButton = speakerRow.locator("button[aria-label='Delete']");
    await this.waitHelper.waitForElement(deleteButton);
    await deleteButton.click();

    const confirmDelete = this.page.locator("(//button[normalize-space()='Delete'])[1]");
    await this.waitHelper.waitForElement(confirmDelete);
    await confirmDelete.click();

   
}
}