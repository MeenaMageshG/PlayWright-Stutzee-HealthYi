import { Page, Locator, expect } from '@playwright/test';
import { WaitHelper } from '../utils/waitHelper';

export class AttendeeCRUD {
  readonly page: Page;
  readonly waitHelper: WaitHelper;

  readonly organisersMenu: Locator;
  readonly impersonateButton: Locator;
  readonly eventsMenu: Locator;
  readonly healthyEvent: Locator;
  readonly participantsMenu: Locator;
  readonly attendeesMenu: Locator;
  readonly addButton: Locator;
  readonly nameField: Locator;
   readonly phoneField: Locator;
  readonly emailField: Locator;
 readonly primarygroup: Locator;
 readonly selectTicket: Locator;
 readonly chooseTicket: Locator;
  readonly createButton: Locator;
  readonly updateButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.waitHelper = new WaitHelper(page);

    this.organisersMenu = page.locator("(//div[@class='MuiListItemIcon-root css-1m6nznw'])[1]");
    this.impersonateButton = page.locator("(//button[@aria-label='Impersonate'])[4]");
    this.eventsMenu = page.locator("a[href='/event'], a:has-text('Events')");
    this.healthyEvent = page.locator("//p[text()='HEALTHYi']");
    this.participantsMenu = page.locator("(//div[@class='MuiListItemIcon-root css-1m6nznw'])[2]");
    this.attendeesMenu = page.locator("//h6[normalize-space()='Attendees']");
    this.addButton = page.locator("(//button[normalize-space()='Add'])[1]");
    this.nameField = page.locator('#name');
    this.phoneField = page.locator('#phone');
    this.emailField = page.locator('#email');
    this.primarygroup = page.locator("(//span[normalize-space()='DELEGATE'])[1]");
    this.selectTicket = page.locator("(//button[normalize-space()='FRONT ROWS PREMIUM FOR YI KOLKATA'])[1]");
    this.chooseTicket = page.locator("(//span[normalize-space()='Individual'])[1]");
    
    this.createButton = page.locator("(//button[normalize-space()='Save'])[1]");
    this.updateButton = page.locator("//button[normalize-space()='Update']");
  }

  // ✅ Navigation flow
  async navigateToAttendees() {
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

    await this.waitHelper.waitForElement(this.attendeesMenu);
    await this.attendeesMenu.click();
  }

  // ✅ Create new attendee
  async createAttendee(name: string, email: string, phone: string, primaryGroup: string) {
    await this.waitHelper.waitForElement(this.addButton);
    await this.addButton.click();

    await this.waitHelper.waitForElement(this.nameField);
    await this.nameField.fill(name);
    await this.emailField.fill(email);
    await this.phoneField.fill(phone);

    await this.selectDropdownOption('primaryGroup', primaryGroup);

    await this.waitHelper.waitForElement(this.createButton);
    await this.createButton.click();

    // Return to attendee list
    await this.waitHelper.waitForElement(this.attendeesMenu);
    await this.attendeesMenu.click();
  }

  // ✅ Edit attendee details
  async editAttendee(existingName: string, newName: string, newEmail: string, newPhone: string, newGroup: string) {
    const editButton = this.page.locator(
      `//td[normalize-space()='${existingName}']/following-sibling::td//button[@aria-label='Edit']`
    );
    await this.waitHelper.waitForElement(editButton);
    await editButton.click();

    await this.clearAndType(this.nameField, newName);
    await this.clearAndType(this.emailField, newEmail);
    await this.clearAndType(this.phoneField, newPhone);
    await this.selectDropdownOption('primaryGroup', newGroup);

    await this.waitHelper.waitForElement(this.updateButton);
    await this.updateButton.click();

    await this.waitHelper.waitForElement(this.attendeesMenu);
    await this.attendeesMenu.click();
  }

  // ✅ Delete attendee
  async deleteAttendee(name: string) {
    const attendeeCell = this.page.locator(`//td[normalize-space()='${name}']`);
    await this.waitHelper.waitForElement(attendeeCell);

    const deleteButton = this.page.locator(
      `//td[normalize-space()='${name}']/following-sibling::td//button[@aria-label='Delete']`
    );

    // Scroll into view
    await deleteButton.scrollIntoViewIfNeeded();
    await this.page.waitForTimeout(1000);

    // Click delete button
    await deleteButton.click();

    // Confirm delete
    const confirmDelete = this.page.locator("//button[normalize-space()='Delete']");
    await this.waitHelper.waitForElement(confirmDelete);
    await confirmDelete.click();

    // Wait until deleted attendee row is gone
    await expect(attendeeCell).toBeHidden({ timeout: 10000 });
  }

  // ✅ Utility: clear and type new value
  async clearAndType(locator: Locator, text: string) {
    await this.waitHelper.waitForElement(locator);
    await locator.click();
    await locator.fill('');
    await locator.type(text);
  }

  // ✅ Utility: select dropdown by visible text
  async selectDropdownOption(inputId: string, visibleText: string) {
    const dropdownInput = this.page.locator(`#${inputId}`);
    await this.waitHelper.waitForElement(dropdownInput);
    await dropdownInput.click();

    const option = this.page.locator(`//li[normalize-space()='${visibleText}']`);
    await this.waitHelper.waitForElement(option);
    await option.click();
  }
}
