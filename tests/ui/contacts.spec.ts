import { expect, test } from '../../fixtures';
import { buildContact } from '../../utils/contact-factory';

test.describe('Contacts', () => {
  test('add a contact @smoke', async ({ contactsPage }) => {
    const contact = buildContact({ stage: 'Qualified', value: 2500 });
    await contactsPage.goto();
    await contactsPage.fillForm(contact);
    await contactsPage.save();
    await expect(contactsPage.row(contact.email)).toContainText('Qualified');
    await expect(contactsPage.row(contact.email)).toContainText('2500');
  });

  test('move a contact to Won @smoke', async ({ crm, contactsPage }) => {
    const contact = await crm.seed(buildContact());
    await contactsPage.goto();
    await contactsPage.edit(contact.email);
    await contactsPage.fillForm({ stage: 'Won' });
    await contactsPage.save();
    await expect(contactsPage.row(contact.email)).toContainText('Won');
  });

  test('delete a contact @regression', async ({ crm, contactsPage }) => {
    const contact = await crm.seed(buildContact());
    await contactsPage.goto();
    await contactsPage.delete(contact.email);
    await expect(contactsPage.row(contact.email)).toHaveCount(0);
  });

  test('search and filter by stage @regression', async ({ crm, contactsPage }) => {
    const contact = await crm.seed(buildContact({ stage: 'Lost' }));
    await contactsPage.goto();
    await contactsPage.search.fill(contact.company);
    await expect(contactsPage.rows).toHaveCount(1);
    await contactsPage.stageFilter.selectOption('Won');
    await expect(contactsPage.emptyState).toBeVisible();
    await contactsPage.stageFilter.selectOption('Lost');
    await expect(contactsPage.rows).toHaveCount(1);
  });

  for (const { title, data, message } of [
    { title: 'missing name', data: { name: '' }, message: 'name is required' },
    { title: 'bad email', data: { email: 'not-an-email' }, message: 'email is invalid' },
    { title: 'duplicate email', data: { email: 'asha@acme.test' }, message: 'email already exists' },
  ]) {
    test(`form validation: ${title} @regression`, async ({ contactsPage }) => {
      await contactsPage.goto();
      await contactsPage.fillForm(buildContact(data));
      await contactsPage.save();
      await expect(contactsPage.formError).toHaveText(message);
    });
  }
});
