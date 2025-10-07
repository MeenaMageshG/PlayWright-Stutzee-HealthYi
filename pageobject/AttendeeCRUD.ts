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

      // 🟢 Click Primary Group
  await this.waitHelper.waitForElement(this.primarygroup);
  await this.primarygroup.click();

    // 🟢 Select Ticket
  await this.waitHelper.waitForElement(this.selectTicket);
  await this.selectTicket.click();

  // 🟢 Choose Ticket
  await this.waitHelper.waitForElement(this.chooseTicket);
  await this.chooseTicket.click();


    await this.waitHelper.waitForElement(this.createButton);
    await this.createButton.click();

    // Return to attendee list
    //await this.waitHelper.waitForElement(this.attendeesMenu);
    //await this.attendeesMenu.click();
  }

 // Edit attendee details
async editAttendee(
  existingName: string,
  newName: string,
  newEmail: string,
  newPhone: string,
  newGroup: string,
  reselectTicket: boolean = false
) {
  // 1️⃣ Locate the row dynamically by existingName
  const row = this.page.locator('table tr', { hasText: existingName });
  const editBtn = row.getByRole('button', { name: 'Edit' });

  // Wait for the Edit button to be visible
  await expect(editBtn).toBeVisible({ timeout: 30000 });
  await editBtn.click();

  // 2️⃣ Wait for the modal/dialog to appear
  await this.waitHelper.waitForElement(this.updateButton);

  // 3️⃣ Update text fields
  await this.clearAndType(this.nameField, newName);
  await this.clearAndType(this.emailField, newEmail);
  await this.clearAndType(this.phoneField, newPhone);

  // 4️⃣ Select the new group from dropdown
  //await this.waitHelper.waitForElement(this.primarygroup);
 // await this.primarygroup.click();

  //const groupOption = this.page.locator(`//li[normalize-space()='${newGroup}']`);
  //await this.waitHelper.waitForElement(groupOption);
  //await groupOption.click();

  // 5️⃣ Optionally reselect ticket (if needed by UI)
  //if (reselectTicket) {
   // await this.waitHelper.waitForElement(this.selectTicket);
   // await this.selectTicket.click();

   // await this.waitHelper.waitForElement(this.chooseTicket);
   // await this.chooseTicket.click();
//  }

  // 6️⃣ Click Update button to save changes
  await this.waitHelper.waitForElement(this.updateButton);
  await this.updateButton.click();
  // ✅ Wait for Participants menu to be visible & click
await expect(this.participantsMenu).toBeVisible({ timeout: 10000 });
await this.participantsMenu.click();

// ✅ Wait for Attendees menu to be visible & click
await expect(this.attendeesMenu).toBeVisible({ timeout: 10000 });
await this.attendeesMenu.click();
}

// ✅ Delete attendee robustly
async deleteAttendee(name: string) {
  // 1️⃣ Locate the attendee row dynamically
  const row = this.page.locator('table tr', { hasText: name });
  const deleteBtn = row.getByRole('button', { name: 'Delete' });

  // 2️⃣ Wait for Delete button to be visible, scroll & click
  await expect(deleteBtn).toBeVisible({ timeout: 10000 });
  await deleteBtn.scrollIntoViewIfNeeded();
  await deleteBtn.click();

  // 3️⃣ Confirm deletion in modal
  const confirmDelete = this.page.locator("//button[normalize-space()='Delete']");
  await expect(confirmDelete).toBeVisible({ timeout: 10000 });
  await confirmDelete.click();

  // 4️⃣ Wait until the row is gone
  await expect(row).toBeHidden({ timeout: 15000 });

  // 5️⃣ Return to Attendees menu robustly
  await expect(this.participantsMenu).toBeVisible({ timeout: 10000 });
  await this.participantsMenu.click();

  // Use a robust locator for Attendees heading
  const attendeesMenuHeading = this.page.getByRole('heading', { name: 'Attendees' });
  await expect(attendeesMenuHeading).toBeVisible({ timeout: 10000 });
  await attendeesMenuHeading.scrollIntoViewIfNeeded();
  await attendeesMenuHeading.click();

  // Optional: small wait to stabilize UI
  await this.page.waitForTimeout(500);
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
