import { test } from '@playwright/test';
import { LoginPage } from '../pageobject/LoginPage';
import { ExhibitorCRUD } from '../pageobject/ExhibitorCRUD';

test('Create, Edit, and Delete Exhibitor', async ({ page }) => {
  const login = new LoginPage(page);
  const exhibitor = new ExhibitorCRUD(page);

  await login.open('https://dev-crm.stutzee.com/login');
  await login.login('admin@stutzee.com', '123456789');

  await exhibitor.navigateToExhibitors();

  // Step 1: Create
  await exhibitor.createExhibitor(
    'Arun Kumar',
    'NextGen Solutions',
    'arun.kumar114@example.com',
    '9006543114'
  );

  // Step 2: Update
  await exhibitor.updateExhibitor('Arun Kumar', 'Arun K Updated');

  // Step 3: Delete the updated exhibitor
  await exhibitor.deleteExhibitorByName('Arun K Updated');
});
