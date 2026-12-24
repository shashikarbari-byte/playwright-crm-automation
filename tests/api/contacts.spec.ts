import { CrmClient } from '../../api/CrmClient';
import { expect, test } from '../../fixtures';
import { buildContact } from '../../utils/contact-factory';
import { SALES } from '../../utils/env';

test.describe('Contacts API', () => {
  test('create then read a contact @smoke', async ({ crm }) => {
    const data = buildContact();
    const created = await crm.seed(data);
    expect(created).toMatchObject({ ...data, id: expect.any(Number) });
    const response = await crm.get(created.id);
    expect(response.status()).toBe(200);
    expect(await response.json()).toEqual(created);
  });

  test('update the stage @regression', async ({ crm }) => {
    const { id } = await crm.seed(buildContact());
    const response = await crm.update(id, { stage: 'Contacted' });
    expect(response.status()).toBe(200);
    expect((await response.json()).stage).toBe('Contacted');
  });

  test('delete removes the contact @regression', async ({ crm }) => {
    const { id } = await crm.seed(buildContact());
    expect((await crm.remove(id)).status()).toBe(204);
    expect((await crm.get(id)).status()).toBe(404);
  });

  test('search returns only matches @regression', async ({ crm }) => {
    const contact = await crm.seed(buildContact());
    const response = await crm.list({ q: contact.company });
    expect(await response.json()).toEqual([contact]);
  });

  for (const { title, data, status } of [
    { title: 'missing company', data: { company: '' }, status: 400 },
    { title: 'invalid email', data: { email: 'bad' }, status: 400 },
    { title: 'negative value', data: { value: -1 }, status: 400 },
    { title: 'duplicate email', data: { email: 'asha@acme.test' }, status: 409 },
  ]) {
    test(`create is rejected: ${title} @regression`, async ({ crm }) => {
      const response = await crm.create({ ...buildContact(), ...data });
      expect(response.status()).toBe(status);
    });
  }

  test('request without a token is unauthorised @smoke', async ({ request }) => {
    expect((await request.get('/api/contacts')).status()).toBe(401);
  });

  test('sales role cannot delete @regression', async ({ crm, request }) => {
    const { id } = await crm.seed(buildContact());
    const sales = await CrmClient.login(request, SALES);
    expect((await sales.remove(id)).status()).toBe(403);
    expect((await crm.get(id)).status()).toBe(200);
  });
});
