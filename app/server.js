// Small in-memory CRM used as the application under test. No dependencies.
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = Number(process.env.PORT) || 3100;
const users = require('../test-data/users.json');
const STAGES = ['New', 'Contacted', 'Qualified', 'Won', 'Lost'];
const sessions = new Map(); // token -> user
const contacts = new Map(); // id -> contact
let nextId = 1;

function addContact(data) {
  const contact = { id: nextId++, phone: '', stage: 'New', value: 0, ...data };
  contacts.set(contact.id, contact);
  return contact;
}
addContact({ name: 'Asha Rao', email: 'asha@acme.test', company: 'Acme', stage: 'Qualified', value: 5000 });
addContact({ name: 'Vikram Shah', email: 'vikram@globex.test', company: 'Globex', stage: 'Won', value: 12000 });
addContact({ name: 'Meera Nair', email: 'meera@initech.test', company: 'Initech' });

function send(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(body === undefined ? '' : JSON.stringify(body));
}

function readJson(req) {
  return new Promise((resolve) => {
    let raw = '';
    req.on('data', (chunk) => (raw += chunk));
    req.on('end', () => {
      try {
        const parsed = JSON.parse(raw || '{}');
        resolve(parsed && typeof parsed === 'object' ? parsed : null);
      } catch {
        resolve(null);
      }
    });
  });
}

function validate(c, id) {
  for (const field of ['name', 'email', 'company']) {
    if (typeof c[field] !== 'string' || !c[field].trim()) return [400, `${field} is required`];
  }
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(c.email)) return [400, 'email is invalid'];
  if (!STAGES.includes(c.stage)) return [400, 'stage is invalid'];
  if (typeof c.value !== 'number' || !Number.isFinite(c.value) || c.value < 0) return [400, 'value must be zero or more'];
  for (const other of contacts.values()) {
    if (other.id !== id && other.email.toLowerCase() === c.email.toLowerCase()) return [409, 'email already exists'];
  }
  return null;
}

function pick(body) {
  const out = {};
  for (const key of ['name', 'email', 'company', 'phone', 'stage', 'value']) {
    if (body[key] !== undefined) out[key] = body[key];
  }
  return out;
}

async function api(req, res, url) {
  if (req.method === 'POST' && url.pathname === '/api/login') {
    const body = await readJson(req);
    const user = users.find((u) => u.email === body?.email && u.password === body?.password);
    if (!user) return send(res, 401, { error: 'Invalid email or password' });
    const token = crypto.randomUUID();
    sessions.set(token, user);
    return send(res, 200, { token, name: user.name, role: user.role });
  }

  const user = sessions.get((req.headers.authorization || '').replace('Bearer ', ''));
  if (!user) return send(res, 401, { error: 'Unauthorized' });

  if (url.pathname === '/api/stats' && req.method === 'GET') {
    const all = [...contacts.values()];
    return send(res, 200, {
      total: all.length,
      won: all.filter((c) => c.stage === 'Won').length,
      pipelineValue: all.filter((c) => !['Won', 'Lost'].includes(c.stage)).reduce((sum, c) => sum + c.value, 0),
    });
  }

  if (url.pathname === '/api/contacts') {
    if (req.method === 'GET') {
      const q = (url.searchParams.get('q') || '').toLowerCase();
      const stage = url.searchParams.get('stage');
      const list = [...contacts.values()].filter(
        (c) => (!q || `${c.name} ${c.email} ${c.company}`.toLowerCase().includes(q)) && (!stage || c.stage === stage),
      );
      return send(res, 200, list);
    }
    if (req.method === 'POST') {
      const body = await readJson(req);
      if (!body) return send(res, 400, { error: 'invalid JSON' });
      const data = { phone: '', stage: 'New', value: 0, ...pick(body) };
      const error = validate(data);
      return error ? send(res, error[0], { error: error[1] }) : send(res, 201, addContact(data));
    }
  }

  const match = url.pathname.match(/^\/api\/contacts\/(\d+)$/);
  if (match) {
    const id = Number(match[1]);
    const contact = contacts.get(id);
    if (!contact) return send(res, 404, { error: 'Contact not found' });
    if (req.method === 'GET') return send(res, 200, contact);
    if (req.method === 'PATCH') {
      const body = await readJson(req);
      if (!body) return send(res, 400, { error: 'invalid JSON' });
      const updated = { ...contact, ...pick(body) };
      const error = validate(updated, id);
      if (error) return send(res, error[0], { error: error[1] });
      contacts.set(id, updated);
      return send(res, 200, updated);
    }
    if (req.method === 'DELETE') {
      if (user.role !== 'admin') return send(res, 403, { error: 'Only admins can delete contacts' });
      contacts.delete(id);
      return send(res, 204);
    }
  }
  return send(res, 404, { error: 'Not found' });
}

const files = { '/': ['index.html', 'text/html'], '/app.js': ['app.js', 'text/javascript'] };

http
  .createServer((req, res) => {
    const url = new URL(req.url, 'http://localhost');
    if (url.pathname.startsWith('/api/')) return api(req, res, url);
    const file = files[url.pathname];
    if (!file) return send(res, 404, { error: 'Not found' });
    res.writeHead(200, { 'Content-Type': `${file[1]}; charset=utf-8` });
    fs.createReadStream(path.join(__dirname, 'public', file[0])).pipe(res);
  })
  .listen(PORT, () => console.log(`CRM app on http://localhost:${PORT}`));
