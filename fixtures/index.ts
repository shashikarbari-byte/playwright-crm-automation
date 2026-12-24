import { test as base } from '@playwright/test';
import { CrmClient } from '../api/CrmClient';
import { ContactsPage } from '../pages/ContactsPage';
import { LoginPage } from '../pages/LoginPage';
import { ADMIN } from '../utils/env';

type Fixtures = {
  loginPage: LoginPage;
  contactsPage: ContactsPage;
  crm: CrmClient;
};

export const test = base.extend<Fixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  contactsPage: async ({ page }, use) => {
    await use(new ContactsPage(page));
  },
  crm: async ({ request }, use) => {
    await use(await CrmClient.login(request, ADMIN));
  },
});

export { expect } from '@playwright/test';
