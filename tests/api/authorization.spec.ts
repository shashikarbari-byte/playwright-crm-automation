import { expect, test } from '../../fixtures';
import { buildContact } from '../../utils/contact-factory';

// Role and permission matrix: add a row to cover a new rule.
const matrix = [
  { role: 'admin', action: 'create', status: 201 },
  { role: 'admin', action: 'update', status: 200 },
  { role: 'admin', action: 'delete', status: 204 },
  { role: 'sales', action: 'create', status: 201 },
  { role: 'sales', action: 'update', status: 200 },
  { role: 'sales', action: 'delete', status: 403 },
] as const;

test.describe('Authorization', () => {
  for (const { role, action, status } of matrix) {
    test(`${role} ${action} returns ${status} @regression`, async ({ crm, salesCrm, seedContact }) => {
      const client = { admin: crm, sales: salesCrm }[role];
      const run = {
        create: () => client.create(buildContact()),
        update: async () => client.update((await seedContact()).id, { stage: 'Won' }),
        delete: async () => client.remove((await seedContact()).id),
      };
      expect((await run[action]()).status()).toBe(status);
    });
  }

  for (const { method, url } of [
    { method: 'get', url: '/api/contacts' },
    { method: 'post', url: '/api/contacts' },
    { method: 'get', url: '/api/contacts/1' },
    { method: 'patch', url: '/api/contacts/1' },
    { method: 'delete', url: '/api/contacts/1' },
    { method: 'get', url: '/api/stats' },
  ] as const) {
    test(`forged token is refused: ${method.toUpperCase()} ${url} @regression`, async ({ request }) => {
      const response = await request[method](url, { headers: { Authorization: 'Bearer forged' } });
      expect(response.status()).toBe(401);
    });
  }
});
