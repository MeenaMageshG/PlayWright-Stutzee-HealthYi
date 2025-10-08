import { test, expect } from '@playwright/test';
import { LoginPage } from '../pageobject/LoginPage';
import { DashboardPage } from '../pageobject/Dashboard';
import { FloorMap } from '../pageobject/FloorMap';

test.describe('Floor Map & Stall Module', () => {
  let loginPage: LoginPage;
  let dashboardPage: DashboardPage;
  let floorMap: FloorMap;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    dashboardPage = new DashboardPage(page);
    floorMap = new FloorMap(page);

    await loginPage.open('https://dev-crm.stutzee.com/login');
    await loginPage.login('admin@stutzee.com', '123456789');

    await dashboardPage.navigateToHealthyEvent();

    // Navigate to Floor Maps
    await page.getByRole('button', { name: /open drawer/i }).click();
    await page.getByRole('button', { name: /Floor Maps/i }).click();
    await page.getByRole('link', { name: /Map List/i }).click();
  });

  test('Create floor map with stalls', async ({ page }) => {
    await floorMap.createMapWithStalls('Test Map', 'tests/assets/map.png', [
      {
        name: 'Stall A',
        number: '101',
        size: '10x10',
        color: 'Red',
        description: 'First stall',
      },
      {
        name: 'Stall B',
        number: '102',
        size: '12x12',
        color: 'Blue',
        description: 'Second stall',
        eoi: false,
      },
    ]);
  });
});
