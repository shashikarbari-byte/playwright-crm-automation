import { Locator, Page } from '@playwright/test';
import { NewContact } from '../utils/contact-factory';

export class ContactsPage {
  readonly currentUser: Locator;
  readonly rows: Locator;
  readonly search: Locator;
  readonly stageFilter: Locator;
  readonly formError: Locator;
  readonly emptyState: Locator;

  constructor(private readonly page: Page) {
    this.currentUser = page.getByTestId('current-user');
    this.rows = page.getByTestId('contact-rows').getByRole('row');
    this.search = page.getByLabel('Search');
    this.stageFilter = page.getByLabel('Filter by stage');
    this.formError = page.getByTestId('form-error');
    this.emptyState = page.getByTestId('empty-state');
  }

  async goto() {
    await this.page.goto('/');
  }

  row(text: string) {
    return this.rows.filter({ hasText: text });
  }

  async fillForm(contact: Partial<NewContact>) {
    if (contact.name !== undefined) await this.page.getByLabel('Name').fill(contact.name);
    if (contact.email !== undefined) await this.page.getByLabel('Work email').fill(contact.email);
    if (contact.company !== undefined) await this.page.getByLabel('Company').fill(contact.company);
    if (contact.stage !== undefined) await this.page.getByLabel('Stage', { exact: true }).selectOption(contact.stage);
    if (contact.value !== undefined) await this.page.getByLabel('Deal value').fill(String(contact.value));
  }

  async save() {
    await this.page.getByRole('button', { name: 'Save contact' }).click();
  }

  async edit(text: string) {
    await this.row(text).getByRole('button', { name: 'Edit' }).click();
  }

  async delete(text: string) {
    await this.row(text).getByRole('button', { name: 'Delete' }).click();
  }

  async logout() {
    await this.page.getByRole('button', { name: 'Log out' }).click();
  }
}
