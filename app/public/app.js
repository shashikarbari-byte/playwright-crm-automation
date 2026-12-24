const $ = (selector) => document.querySelector(selector);
const byId = (id) => $(`[data-testid="${id}"]`);
let editingId = null;
let listRequest = 0;

for (const stage of ['New', 'Contacted', 'Qualified', 'Won', 'Lost']) {
  $('#stage').add(new Option(stage));
  $('#filter').add(new Option(stage));
}

async function request(path, options = {}) {
  const res = await fetch(path, {
    ...options,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('token')}` },
  });
  if (res.status === 401 && path !== '/api/login') {
    localStorage.clear();
    showLogin();
  }
  const data = res.status === 204 ? null : await res.json();
  if (!res.ok) throw new Error(data.error);
  return data;
}

function showLogin() {
  $('#app-view').hidden = true;
  $('#login-view').hidden = false;
}

async function showApp() {
  $('#login-view').hidden = true;
  $('#app-view').hidden = false;
  byId('current-user').textContent = `Signed in as ${localStorage.getItem('name')}`;
  await refresh();
}

async function refresh() {
  const current = ++listRequest;
  const params = new URLSearchParams({ q: $('#search').value, stage: $('#filter').value });
  const [list, stats] = await Promise.all([request(`/api/contacts?${params}`), request('/api/stats')]);
  if (current !== listRequest) return; // a newer search has already started
  byId('stat-total').textContent = stats.total;
  byId('stat-won').textContent = stats.won;
  byId('stat-pipeline').textContent = stats.pipelineValue;
  byId('contact-rows').replaceChildren(...list.map(row));
  byId('empty-state').hidden = list.length > 0;
}

function row(contact) {
  const tr = document.createElement('tr');
  for (const key of ['name', 'email', 'company', 'stage', 'value']) tr.insertCell().textContent = contact[key];
  const actions = tr.insertCell();
  actions.append(button('Edit', () => edit(contact)));
  if (localStorage.getItem('role') === 'admin') {
    actions.append(button('Delete', async () => {
      await request(`/api/contacts/${contact.id}`, { method: 'DELETE' });
      await refresh();
    }));
  }
  return tr;
}

function button(label, onClick) {
  const element = document.createElement('button');
  element.type = 'button';
  element.textContent = label;
  element.onclick = onClick;
  return element;
}

function edit(contact) {
  editingId = contact.id;
  $('#name').value = contact.name;
  $('#contact-email').value = contact.email;
  $('#company').value = contact.company;
  $('#stage').value = contact.stage;
  $('#value').value = contact.value;
}

$('#login-form').onsubmit = async (event) => {
  event.preventDefault();
  byId('login-error').textContent = '';
  try {
    const session = await request('/api/login', {
      method: 'POST',
      body: JSON.stringify({ email: $('#email').value, password: $('#password').value }),
    });
    for (const key of ['token', 'name', 'role']) localStorage.setItem(key, session[key]);
    await showApp();
  } catch (error) {
    byId('login-error').textContent = error.message;
  }
};

$('#contact-form').onsubmit = async (event) => {
  event.preventDefault();
  byId('form-error').textContent = '';
  const body = JSON.stringify({
    name: $('#name').value,
    email: $('#contact-email').value,
    company: $('#company').value,
    stage: $('#stage').value,
    value: Number($('#value').value),
  });
  try {
    await request(editingId ? `/api/contacts/${editingId}` : '/api/contacts', { method: editingId ? 'PATCH' : 'POST', body });
    editingId = null;
    event.target.reset();
    await refresh();
  } catch (error) {
    byId('form-error').textContent = error.message;
  }
};

$('#search').oninput = refresh;
$('#filter').onchange = refresh;
$('#logout').onclick = () => {
  localStorage.clear();
  showLogin();
};

if (localStorage.getItem('token')) showApp();
else showLogin();
