import { APIRequestContext, expect } from '@playwright/test';
import { NewContact } from '../utils/contact-factory';

export type Contact = NewContact & { id: number; phone: string };

export class CrmClient {
  constructor(
    private readonly request: APIRequestContext,
    readonly token: string,
  ) {}

  static async login(request: APIRequestContext, user: { email: string; password: string }) {
    const response = await request.post('/api/login', { data: { email: user.email, password: user.password } });
    expect(response.status(), 'login').toBe(200);
    return new CrmClient(request, ((await response.json()) as { token: string }).token);
  }

  private get headers() {
    return { Authorization: `Bearer ${this.token}` };
  }

  list(params: Record<string, string> = {}) {
    return this.request.get('/api/contacts', { headers: this.headers, params });
  }

  get(id: number) {
    return this.request.get(`/api/contacts/${id}`, { headers: this.headers });
  }

  create(data: object) {
    return this.request.post('/api/contacts', { headers: this.headers, data });
  }

  update(id: number, data: object) {
    return this.request.patch(`/api/contacts/${id}`, { headers: this.headers, data });
  }

  remove(id: number) {
    return this.request.delete(`/api/contacts/${id}`, { headers: this.headers });
  }

  /** Creates a contact for test setup and fails fast if that does not work. */
  async seed(data: NewContact): Promise<Contact> {
    const response = await this.create(data);
    expect(response.status(), 'seed contact').toBe(201);
    return response.json();
  }
}
