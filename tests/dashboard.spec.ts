import { test, expect } from '@playwright/test';
import { LoginPage } from '../pageobject/LoginPage';
import { DashboardPage } from '../pageobject/Dashboard';

test.describe('Dashboard Tests', () => {
  let loginPage: LoginPage;
  let dashboardPage: DashboardPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    dashboardPage = new DashboardPage(page);
  });

  test('Navigate to HEALTHYi event', async ({ page }) => {
    // Step 1: Open login page
    await loginPage.open('https://dev-crm.stutzee.com/login');

    // Step 2: Login
    await loginPage.login('admin@stutzee.com', '123456789');

    // Step 3: Navigate to HEALTHYi event
    await dashboardPage.navigateToHealthyEvent();

    // Step 4: Verify HEALTHYi event page is opened
    const participantsHeader = page.locator("(//div[@class='MuiListItemIcon-root css-1m6nznw'])[2]");
    await expect(participantsHeader).toBeVisible();

    console.log('✅ Successfully navigated to HEALTHYi event.');
  });
});
