import { expect, test as setup } from '../../fixtures';
import { ADMIN, ADMIN_STATE } from '../../utils/env';

// Log in once and reuse the saved session in every UI test.
setup('authenticate as admin', async ({ page, loginPage, contactsPage }) => {
  await loginPage.goto();
  await loginPage.login(ADMIN.email, ADMIN.password);
  await expect(contactsPage.currentUser).toContainText(ADMIN.name);
  await page.context().storageState({ path: ADMIN_STATE });
});
