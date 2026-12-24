import users from '../test-data/users.json';

export const BASE_URL = process.env.BASE_URL || 'http://localhost:3100';
export const ADMIN = users.find((u) => u.role === 'admin')!;
export const SALES = users.find((u) => u.role === 'sales')!;
export const ADMIN_STATE = '.auth/admin.json';
