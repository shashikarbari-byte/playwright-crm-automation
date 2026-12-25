import { expect, test } from '../../fixtures';
import { buildContact } from '../../utils/contact-factory';

test.describe('Resilience', () => {
  test('shows the server error and keeps the typed data when save fails @regression', async ({ page, contactsPage }) => {
    await page.route('**/api/contacts', (route) => route.fulfill({ status: 500, json: { error: 'Server unavailable' } }));
    const contact = buildContact();
    await contactsPage.goto();
    await contactsPage.fillForm(contact);
    await contactsPage.save();
    await expect(contactsPage.formError).toHaveText('Server unavailable');
    await expect(page.getByLabel('Name')).toHaveValue(contact.name);
  });

  test('a slow, stale search response does not overwrite a newer one @regression', async ({
    page,
    contactsPage,
    seedContact,
  }) => {
    const older = await seedContact();
    const newer = await seedContact();
    await contactsPage.goto();
    await expect(contactsPage.row(newer.email)).toBeVisible();

    // Hold the first search until the second one has been rendered.
    let release!: () => void;
    const held = new Promise<void>((resolve) => (release = resolve));
    const isOlder = (url: URL) => url.pathname === '/api/contacts' && url.searchParams.get('q') === older.company;
    await page.route(isOlder, async (route) => {
      await held;
      await route.continue();
    });

    await contactsPage.search.fill(older.company);
    await contactsPage.search.fill(newer.company);
    await expect(contactsPage.rows).toHaveCount(1);
    const stale = page.waitForResponse((response) => isOlder(new URL(response.url())));
    release();
    await (await stale).finished();

    await expect(contactsPage.row(newer.email)).toBeVisible();
    await expect(contactsPage.row(older.email)).toHaveCount(0);
  });

  test('an expired session returns the user to sign in @regression', async ({ page, contactsPage, loginPage }) => {
    await page.route('**/api/stats', (route) => route.fulfill({ status: 401, json: { error: 'Unauthorized' } }));
    await contactsPage.goto();
    await expect(loginPage.signIn).toBeVisible();
  });

  test('sends the form values in the save request @regression', async ({ page, contactsPage }) => {
    const contact = buildContact({ stage: 'Contacted', value: 750 });
    await contactsPage.goto();
    await contactsPage.fillForm(contact);
    const request = page.waitForRequest((r) => r.url().endsWith('/api/contacts') && r.method() === 'POST');
    await contactsPage.save();
    expect((await request).postDataJSON()).toEqual(contact);
  });
});
