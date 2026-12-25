import { z } from 'zod';
import { expect, test } from '../../fixtures';
import { contactSchema, errorSchema, sessionSchema, statsSchema } from '../../schemas';
import { ADMIN } from '../../utils/env';

test.describe('API contract', () => {
  test('login response @smoke', async ({ request }) => {
    const response = await request.post('/api/login', { data: { email: ADMIN.email, password: ADMIN.password } });
    expect(sessionSchema.safeParse(await response.json()).error).toBeUndefined();
  });

  test('contact and contact list @regression', async ({ crm, seedContact }) => {
    const { id } = await seedContact();
    expect(contactSchema.safeParse(await (await crm.get(id)).json()).error).toBeUndefined();
    expect(z.array(contactSchema).min(1).safeParse(await (await crm.list()).json()).error).toBeUndefined();
  });

  test('stats @regression', async ({ request, tokens }) => {
    const response = await request.get('/api/stats', { headers: { Authorization: `Bearer ${tokens.admin}` } });
    expect(statsSchema.safeParse(await response.json()).error).toBeUndefined();
  });

  test('error body @regression', async ({ crm }) => {
    const response = await crm.create({});
    expect(response.status()).toBe(400);
    expect(errorSchema.safeParse(await response.json()).error).toBeUndefined();
  });
});
