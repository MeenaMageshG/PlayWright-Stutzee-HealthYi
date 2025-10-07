import { test, expect } from '@playwright/test';
import { LoginPage } from '../pageobject/LoginPage';

// test.describe('Login Tests', () => {
  let login: LoginPage;

  test.beforeEach(async ({ page }) => {
    login = new LoginPage(page);
  });

  test('Successful login', async ({ page }) => {
    await login.open('https://dev-crm.stutzee.com/login');
    await login.login('admin@stutzee.com', '123456789');
    await expect(page).toHaveURL(/dashboard/);
  });

 
