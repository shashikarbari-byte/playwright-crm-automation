import { z } from 'zod';

// strictObject fails on unexpected fields, so a leaked property breaks the contract test.
export const contactSchema = z.strictObject({
  id: z.number().int().positive(),
  name: z.string().min(1),
  email: z.email(),
  company: z.string().min(1),
  phone: z.string(),
  stage: z.enum(['New', 'Contacted', 'Qualified', 'Won', 'Lost']),
  value: z.number().nonnegative(),
});

export const statsSchema = z.strictObject({
  total: z.number().int().nonnegative(),
  won: z.number().int().nonnegative(),
  pipelineValue: z.number().nonnegative(),
});

export const sessionSchema = z.strictObject({
  token: z.uuid(),
  name: z.string(),
  role: z.enum(['admin', 'sales']),
});

export const errorSchema = z.strictObject({ error: z.string().min(1) });
