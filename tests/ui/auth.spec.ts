import { expect, test } from '../../fixtures';
import { ADMIN, SALES } from '../../utils/env';

test.describe('Authentication', () => {
  // These tests start signed out.
  test.use({ storageState: { cookies: [], origins: [] } });

  test.beforeEach(async ({ loginPage }) => loginPage.goto());

  test('valid user can sign in and log out @smoke', async ({ loginPage, contactsPage }) => {
    await loginPage.login(ADMIN.email, ADMIN.password);
    await expect(contactsPage.currentUser).toContainText(ADMIN.name);
    await contactsPage.logout();
    await expect(loginPage.signIn).toBeVisible();
  });

  for (const { title, email, password } of [
    { title: 'wrong password', email: ADMIN.email, password: 'wrong' },
    { title: 'unknown user', email: 'nobody@crm.test', password: ADMIN.password },
    { title: 'empty fields', email: '', password: '' },
  ]) {
    test(`sign in is rejected: ${title} @regression`, async ({ loginPage }) => {
      await loginPage.login(email, password);
      await expect(loginPage.error).toHaveText('Invalid email or password');
    });
  }

  test('sales user does not see Delete @regression', async ({ loginPage, contactsPage }) => {
    await loginPage.login(SALES.email, SALES.password);
    await expect(contactsPage.row('Asha Rao').getByRole('button', { name: 'Edit' })).toBeVisible();
    await expect(contactsPage.row('Asha Rao').getByRole('button', { name: 'Delete' })).toHaveCount(0);
  });
});
