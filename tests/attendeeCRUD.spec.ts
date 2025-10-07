import { test } from '@playwright/test';
import { AttendeeCRUD } from '../pageobject/AttendeeCRUD';
import { LoginPage } from '../pageobject/LoginPage';

test('Create, Edit and Delete Attendee', async ({ page }) => {
  const login = new LoginPage(page);
  const attendee = new AttendeeCRUD(page);

  await login.open('https://dev-crm.stutzee.com/login');
  await login.login('admin@stutzee.com', '123456789');

  await attendee.navigateToAttendees();
  await attendee.createAttendee('John Doe', 'john@example.com', '9870032190', 'VIP');
  await attendee.editAttendee('John Doe', 'John D', 'john.doe@example.com', '9998887776', 'General');
  await attendee.deleteAttendee('John D');
});

