import { test } from '@playwright/test';
import { LoginPage } from '../pageobject/LoginPage';
import { SpeakerCRUD } from '../pageobject/SpeakerCRUD';

test('Create, Edit, and Delete Speaker', async ({ page }) => {
  const login = new LoginPage(page);
  const speaker = new SpeakerCRUD(page);

  // Step 1: Login
  await login.open('https://dev-crm.stutzee.com/login');
  await login.login('admin@stutzee.com', '123456789');

  // Step 2: Navigate to Speakers section
  await speaker.navigateToSpeakers();

  // Step 3: Create Speaker
  await speaker.createSpeaker(
    'Speaker Test 1',
    'Test Organization',
    'testspekhnkjaer@gmail.com',
    '906006512',
    'Lead Engineer'
  );

  // Step 4: Update Speaker
  await speaker.updateSpeaker('NextGen Solutions', 'John D. Updated');

  // Step 5: Delete the updated Speaker
  await speaker.deleteSpeakerByName('NextGen Solutions');
});
