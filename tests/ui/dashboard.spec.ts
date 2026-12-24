import { expect, test } from '../../fixtures';

test.describe('Dashboard', () => {
  test('shows the figures returned by the stats API @regression', async ({ page, contactsPage }) => {
    // Mock the response: the real totals change while other tests run in parallel.
    await page.route('**/api/stats', (route) => route.fulfill({ json: { total: 42, won: 7, pipelineValue: 98000 } }));
    await contactsPage.goto();
    await expect(page.getByTestId('stat-total')).toHaveText('42');
    await expect(page.getByTestId('stat-won')).toHaveText('7');
    await expect(page.getByTestId('stat-pipeline')).toHaveText('98000');
  });

  test('shows the empty state when there are no contacts @regression', async ({ page, contactsPage }) => {
    await page.route('**/api/contacts?*', (route) => route.fulfill({ json: [] }));
    await contactsPage.goto();
    await expect(contactsPage.emptyState).toBeVisible();
  });
});
