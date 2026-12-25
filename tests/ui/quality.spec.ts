import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '../../fixtures';

const wcag = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

test.describe('Accessibility and security', () => {
  test('contacts screen has no WCAG A/AA violations @a11y', async ({ page, contactsPage }) => {
    await contactsPage.goto();
    await expect(contactsPage.row('Asha Rao')).toBeVisible();
    const { violations } = await new AxeBuilder({ page }).withTags(wcag).analyze();
    expect(violations).toEqual([]);
  });

  test.describe('signed out', () => {
    test.use({ storageState: { cookies: [], origins: [] } });

    test('sign-in screen is accessible and keeps its structure @a11y', async ({ page, loginPage }) => {
      await loginPage.goto();
      await expect(loginPage.signIn).toBeVisible();
      await expect(page.locator('#login-view')).toMatchAriaSnapshot(`
        - text: Email
        - textbox "Email"
        - text: Password
        - textbox "Password"
        - button "Sign in"
      `);
      const { violations } = await new AxeBuilder({ page }).withTags(wcag).analyze();
      expect(violations).toEqual([]);
    });
  });

  test('markup in a contact name is shown as text, not run @security', async ({ page, contactsPage, seedContact }) => {
    const payload = '<img src=x onerror="window.injected=true">';
    const contact = await seedContact({ name: payload });
    await contactsPage.goto();
    await expect(contactsPage.row(contact.email)).toContainText(payload);
    await expect(contactsPage.rows.locator('img')).toHaveCount(0);
    expect(await page.evaluate(() => 'injected' in window)).toBe(false);
  });
});
