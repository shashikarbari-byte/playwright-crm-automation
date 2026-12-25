import { test as base } from '@playwright/test';
import { CrmClient, Contact } from '../api/CrmClient';
import { ContactsPage } from '../pages/ContactsPage';
import { LoginPage } from '../pages/LoginPage';
import { buildContact, NewContact } from '../utils/contact-factory';
import { ADMIN, BASE_URL, SALES } from '../utils/env';

type TestFixtures = {
  loginPage: LoginPage;
  contactsPage: ContactsPage;
  crm: CrmClient;
  salesCrm: CrmClient;
  /** Creates a contact through the API and removes it after the test. */
  seedContact: (overrides?: Partial<NewContact>) => Promise<Contact>;
};

type WorkerFixtures = { tokens: { admin: string; sales: string } };

export const test = base.extend<TestFixtures, WorkerFixtures>({
  // Log in once per worker, not once per test.
  tokens: [
    async ({ playwright }, use) => {
      const request = await playwright.request.newContext({ baseURL: BASE_URL });
      const admin = await CrmClient.login(request, ADMIN);
      const sales = await CrmClient.login(request, SALES);
      await use({ admin: admin.token, sales: sales.token });
      await request.dispose();
    },
    { scope: 'worker' },
  ],
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  contactsPage: async ({ page }, use) => {
    await use(new ContactsPage(page));
  },
  crm: async ({ request, tokens }, use) => {
    await use(new CrmClient(request, tokens.admin));
  },
  salesCrm: async ({ request, tokens }, use) => {
    await use(new CrmClient(request, tokens.sales));
  },
  seedContact: async ({ crm }, use) => {
    const created: number[] = [];
    await use(async (overrides) => {
      const contact = await crm.seed(buildContact(overrides));
      created.push(contact.id);
      return contact;
    });
    // Teardown runs even when the test fails. A 404 means the test already deleted it.
    for (const id of created) await crm.remove(id);
  },
});

export { expect } from '@playwright/test';
