import { Page, Locator } from '@playwright/test';
import { WaitHelper } from '../utils/waitHelper';

export class LoginPage {
  readonly page: Page;
  readonly waitHelper: WaitHelper;

  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly errorMessage: Locator;

  constructor(page: Page) {
    this.page = page;
    this.waitHelper = new WaitHelper(page);

    // Updated locators from Selenium code
    this.usernameInput = page.locator("(//input[@id='username-login'])[1]");
    this.passwordInput = page.locator("(//input[@id='-password-login'])[1]");
    this.loginButton = page.locator("(//button[normalize-space()='Login'])[1]");
    this.errorMessage = page.locator('.error-message'); // Keep as is, update if needed
  }

  async open(url: string) {
    await this.page.goto(url);
    await this.waitHelper.waitForPageLoad();
  }

  async login(username: string, password: string) {
    await this.waitHelper.waitForElement(this.usernameInput);
    await this.usernameInput.fill(username);

    await this.waitHelper.waitForElement(this.passwordInput);
    await this.passwordInput.fill(password);

    await this.waitHelper.waitForElement(this.loginButton);
    await this.loginButton.click();

    await this.waitHelper.waitForNetworkIdle();
  }

  async getErrorMessage(): Promise<string> {
    await this.waitHelper.waitForElement(this.errorMessage);
    return (await this.errorMessage.textContent()) || '';
  }
}
