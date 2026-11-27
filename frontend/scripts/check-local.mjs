// Prueba la API de main a través del proxy del frontend, con datos exclusivos de esta ejecución.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';

const base = (process.env.LOCAL_API_URL || 'http://127.0.0.1:3000/api/v1').replace(/\/$/, '');
if (!['127.0.0.1', 'localhost', '[::1]'].includes(new URL(base).hostname)) {
  throw new Error('Esta verificación solo puede ejecutarse contra localhost.');
}
const run = randomUUID().slice(0, 8);
const password = `PruebaLocal-${randomUUID()}`;
let checks = 0;
async function request(path, { token, method = 'GET', body, status = 200 } = {}) {
  const response = await fetch(`${base}${path}`, {
    method,
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(body ? { 'Content-Type': 'application/json' } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
    signal: AbortSignal.timeout(15000),
  });
  const data = response.status === 204 ? null : await response.json();
  assert.equal(response.status, status, `${method} ${path}: ${data?.detail || response.status}`);
  checks++;
  return data;
}
async function account(role) {
  const email = `qa-front-${run}-${role}@example.test`;
  const auth = await request('/auth/register', {
    method: 'POST',
    body: { name: `Prueba ${role}`, email, password },
    status: 201,
  });
  return { email, token: auth.accessToken };
}

const owner = await account('propietario');
const guest = await account('invitado');
const outsider = await account('ajeno');
let pet;
try {
  await request('/auth/login', { method: 'POST', body: { email: owner.email, password } });
  await request('/auth/me', { token: owner.token });
  await request('/pets', { status: 401 });
  const caps = await request('/capabilities');
  assert.ok(caps.variants.includes('sharing-roles'));
  pet = await request('/pets', {
    token: owner.token,
    method: 'POST',
    body: { name: `Mascota QA ${run}`, species: 'dog', birthDate: '2022-05-14' },
    status: 201,
  });
  const list = await request('/pets?page=1&limit=8', { token: owner.token });
  assert.equal(list.data[0].id, pet.id);
  assert.equal(list.data[0].role, 'owner');
  assert.equal(list.meta.total, 1);
  const emptyPage = await request('/pets?page=2&limit=8', { token: owner.token });
  assert.equal(emptyPage.data.length, 0);
  await request(`/pets/${pet.id}`, {
    token: owner.token,
    method: 'PATCH',
    body: { breed: 'Mestizo' },
  });
  await request(`/pets/${pet.id}`, { token: outsider.token, status: 404 });
  const share = await request(`/pets/${pet.id}/shares`, {
    token: owner.token,
    method: 'POST',
    body: { targetEmail: guest.email, role: 'viewer' },
    status: 201,
  });
  const guestList = await request('/pets?page=1&limit=8', { token: guest.token });
  assert.equal(guestList.data[0].role, 'viewer');
  await request('/pets/shared', { token: guest.token });
  await request(`/pets/${pet.id}`, {
    token: guest.token,
    method: 'PATCH',
    body: { name: 'No permitido' },
    status: 403,
  });
  await request(`/pets/${pet.id}/commands`, {
    token: guest.token,
    method: 'POST',
    body: { command: 'find_me', value: 5 },
    status: 403,
  });
  await request(`/pets/${pet.id}/shares/${share.id}`, {
    token: owner.token,
    method: 'PATCH',
    body: { role: 'caregiver' },
  });
  const caregiverList = await request('/pets?page=1&limit=8', { token: guest.token });
  assert.equal(caregiverList.data[0].role, 'caregiver');
  const noDevice = await request(`/pets/${pet.id}/commands`, {
    token: guest.token,
    method: 'POST',
    body: { command: 'find_me', value: 5 },
    status: 409,
  });
  assert.equal(noDevice.code, 'PET_WITHOUT_DEVICE');
  await request(`/pets/${pet.id}/shares/${share.id}`, {
    token: owner.token,
    method: 'DELETE',
    status: 204,
  });
  await request(`/pets/${pet.id}`, { token: guest.token, status: 404 });
  const revokedList = await request('/pets', { token: guest.token });
  assert.equal(revokedList.data.length, 0);
  console.log(
    `${checks} comprobaciones HTTP correctas: sesión, CRUD, paginación, roles y revocación.`,
  );
} finally {
  if (pet) await request(`/pets/${pet.id}`, { token: owner.token, method: 'DELETE', status: 204 });
}
console.log(
  `Mascota de prueba eliminada. Quedan 3 cuentas QA identificadas por ${run}; no se contactó Ovenbird.`,
);
