import { randomUUID } from 'crypto';

export type Stage = 'New' | 'Contacted' | 'Qualified' | 'Won' | 'Lost';

export interface NewContact {
  name: string;
  email: string;
  company: string;
  stage: Stage;
  value: number;
}

/** Unique data for every call, so tests can run in parallel without clashing. */
export function buildContact(overrides: Partial<NewContact> = {}): NewContact {
  const id = randomUUID().slice(0, 8);
  return {
    name: `Contact ${id}`,
    email: `contact.${id}@example.test`,
    company: `Company ${id}`,
    stage: 'New',
    value: 1000,
    ...overrides,
  };
}
