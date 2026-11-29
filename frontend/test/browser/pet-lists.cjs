const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');

const site = 'http://localhost:3000';

function installFixtures({ owned = 0, shared = 0, variant = 'sharing-roles' }) {
  const makeOwned = (index) => ({
    id: 'own-' + index, name: 'Propia ' + index, species: 'dog', deviceId: null,
    ...(variant === 'sharing-roles' ? { role: 'owner' } : {}),
  });
  const received = Array.from({ length: shared }, (_, i) => ({
    id: 'shared-' + (i + 1), name: 'Compartida ' + (i + 1), species: 'cat', deviceId: null,
    role: i % 2 === 0 ? 'caregiver' : 'viewer',
    expiresAt: i % 2 === 0 ? new Date(Date.now() + 3600000).toISOString() : null,
    ownerName: i % 2 === 0 ? 'Ana QA' : undefined,
    ownerEmail: 'owner@example.test',
  }));
  const state = {
    owned: Array.from({ length: owned }, (_, i) => makeOwned(i + 1)),
    received,
    revoked: [],
    requests: [],
  };
  window.petListsQa = state;
  sessionStorage.setItem('sdtp-session:/api/v1', JSON.stringify({
    token: 'fixture-session', expiresAt: Date.now() + 600000,
  }));
  const networkFetch = window.fetch.bind(window);
  const json = (data, status = 200) => new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
  const notFound = () => json({
    code: 'PET_NOT_FOUND', detail: 'La mascota solicitada no existe o no tienes acceso vigente.',
  }, 404);

  window.fetch = async (input, init = {}) => {
    const url = new URL(input instanceof Request ? input.url : input, location.href);
    if (!url.pathname.startsWith('/api/v1/')) return networkFetch(input, init);
    const path = url.pathname.slice('/api/v1'.length);
    const method = init.method ?? 'GET';
    state.requests.push(method + ' ' + path + url.search);
    if (path === '/auth/me') return json({ id: 'qa-user', name: 'QA' });
    if (path === '/capabilities') {
      return variant === 'missing'
        ? json({ code: 'NOT_FOUND' }, 404)
        : json({ apiVersion: '1', variants: [variant] });
    }

    // Modela una respuesta HTTP asíncrona y deja que React ejecute sus efectos.
    await new Promise((resolve) => setTimeout(resolve, 15));
    const active = received.filter((pet) => !state.revoked.includes(pet.id) &&
      (!pet.expiresAt || Date.parse(pet.expiresAt) > Date.now()));
    if (path === '/pets' && method === 'POST') {
      const created = { ...makeOwned('new'), ...JSON.parse(init.body) };
      state.owned.unshift(created);
      return json(created, 201);
    }
    if (path === '/pets' || path === '/pets/shared') {
      if (path === '/pets/shared' && variant !== 'sharing-roles') return notFound();
      const page = Number(url.searchParams.get('page'));
      const limit = Number(url.searchParams.get('limit'));
      const pets = path === '/pets' ? [...active, ...state.owned] : active;
      return json({
        data: pets.slice((page - 1) * limit, page * limit),
        meta: { page, limit, total: pets.length },
      });
    }
    if (path.endsWith('/shares')) return json([]);
    if (path.startsWith('/pets/')) {
      const id = path.slice('/pets/'.length);
      const pet = [...active, ...state.owned].find((item) => item.id === id);
      if (!pet) return notFound();
      if (method === 'GET') return json(pet);
      if (!state.owned.includes(pet)) return json({ code: 'FORBIDDEN_ROLE' }, 403);
      if (method === 'PATCH') return json(Object.assign(pet, JSON.parse(init.body)));
      if (method === 'DELETE') {
        state.owned = state.owned.filter((item) => item !== pet);
        return new Response(null, { status: 204 });
      }
    }
    return notFound();
  };
}

const heading = (page, name) => page.getByRole('heading', { name, exact: true });
const open = (page, path) => page.goto(site + path, { timeout: 90000 });
const wait = (locator) => locator.waitFor({ timeout: 15000 });
const button = (page, name) => page.getByRole('button', { name, exact: true });
const names = (prefix, count) => Array.from({ length: count }, (_, i) => prefix + ' ' + (i + 1));

async function waitForTexts(page, selector, expected) {
  await page.waitForFunction(({ selector, expected }) => {
    const elements = [...document.querySelectorAll(selector)];
    return elements.length === expected.length &&
      elements.every((element, i) => element.textContent === expected[i]);
  }, { selector, expected }, { timeout: 15000 });
}

const cards = (page, selector, expected) => waitForTexts(page, selector + ' h2', expected);
const selectors = (page, expected) => waitForTexts(page, '.pet-selector button', expected);

const cases = [
  ['Cuenta sin mascotas', {}, async (page) => {
    await open(page, '/');
    await wait(heading(page, 'Todo empieza con una mascota'));
    await open(page, '/mascotas');
    await wait(heading(page, 'Tu primera mascota te espera'));
    await wait(button(page, 'Agregar mascota').first());
    await open(page, '/compartidas');
    await wait(heading(page, 'El cuidado se comparte'));
  }],
  ['Solo propias y alta, edición y eliminación', { owned: 1 }, async (page) => {
    await open(page, '/');
    await selectors(page, ['Propia 1']);
    await open(page, '/compartidas');
    await wait(heading(page, 'El cuidado se comparte'));
    await open(page, '/mascotas');
    await cards(page, '.pet-card', ['Propia 1']);
    await button(page, 'Agregar mascota').click();
    const dialog = page.getByRole('dialog');
    await dialog.getByLabel('Nombre').fill('Mascota creada');
    await dialog.getByRole('button', { name: 'Agregar mascota' }).click();
    await cards(page, '.pet-card', ['Mascota creada', 'Propia 1']);
    await page.locator('.pet-card').filter({ has: heading(page, 'Mascota creada') }).click();
    await button(page, 'Editar').click();
    await dialog.getByLabel('Nombre').fill('Mascota editada');
    await dialog.getByRole('button', { name: 'Guardar cambios' }).click();
    await wait(heading(page, 'Mascota editada'));
    await button(page, 'Eliminar mascota').click();
    await dialog.locator('input').fill('Mascota editada');
    await dialog.getByRole('button', { name: 'Eliminar mascota' }).click();
    await page.waitForURL('**/mascotas');
    await cards(page, '.pet-card', ['Propia 1']);
  }],
  ['Solo compartidas, metadatos y acceso directo', { shared: 2 }, async (page) => {
    await open(page, '/mascotas');
    await wait(heading(page, 'Tu primera mascota te espera'));
    await wait(button(page, 'Agregar mascota').first());
    await open(page, '/');
    await selectors(page, ['Compartida 1', 'Compartida 2']);
    await open(page, '/compartidas');
    await cards(page, '.shared-card', ['Compartida 1', 'Compartida 2']);
    const [care, viewer] = [page.locator('.shared-card').first(), page.locator('.shared-card').last()];
    await wait(care.getByText('Cuidador', { exact: true }));
    await wait(care.getByText('Compartida por Ana QA.', { exact: true }));
    await wait(care.getByText(/^Hasta /));
    await wait(viewer.getByText('Observador', { exact: true }));
    await wait(viewer.getByText('Compartida por owner@example.test.', { exact: true }));
    await wait(viewer.getByText('Sin vencimiento', { exact: true }));
    await care.getByRole('link', { name: 'Ver seguimiento' }).click();
    await page.waitForURL('**/mascotas/shared-1');
    await wait(heading(page, 'Compartida 1'));
    await wait(button(page, 'Hacer sonar'));
    assert.equal(await button(page, 'Editar').count(), 0);
    await open(page, '/mascotas/shared-2');
    await wait(heading(page, 'Compartida 2'));
    assert.equal(await button(page, 'Hacer sonar').count(), 0);
    assert.equal(await button(page, 'Eliminar mascota').count(), 0);
    await open(page, '/mascotas/fuera-de-alcance');
    await wait(page.getByText('La mascota solicitada no existe o no tienes acceso vigente.'));
    assert.equal(await page.locator('#pet-title').count(), 0);
  }],
  ['Propietario, cuidador y observador en una misma cuenta', { owned: 1, shared: 2 }, async (page) => {
    await open(page, '/');
    await selectors(page, ['Compartida 1', 'Compartida 2', 'Propia 1']);
    await open(page, '/mascotas');
    await cards(page, '.pet-card', ['Propia 1']);
    await open(page, '/compartidas');
    await cards(page, '.shared-card', ['Compartida 1', 'Compartida 2']);
  }],
  ['Paginación de propias después de 100 compartidas', { owned: 13, shared: 100 }, async (page) => {
    await open(page, '/mascotas');
    await cards(page, '.pet-card', names('Propia', 12));
    await wait(page.getByText('Página 1 de 2', { exact: true }));
    const queried = await page.evaluate(() => window.petListsQa.requests.filter((item) => item.startsWith('GET /pets?')));
    assert.deepEqual(queried, ['GET /pets?page=1&limit=100', 'GET /pets?page=2&limit=100']);
    await button(page, 'Siguiente').click();
    await cards(page, '.pet-card', ['Propia 13']);
    await wait(page.getByText('Página 2 de 2', { exact: true }));
    assert.deepEqual(await page.evaluate(() => window.petListsQa.requests.filter(
      (item) => item.startsWith('GET /pets?'),
    )), queried);
    await page.evaluate(() => {
      window.petListsQa.owned.pop();
      window.dispatchEvent(new Event('focus'));
    });
    await cards(page, '.pet-card', names('Propia', 12));
    assert.equal(await page.locator('.pagination').count(), 0);
  }],
  ['Revocación en la última página de Compartidas', { shared: 13 }, async (page) => {
    await open(page, '/compartidas');
    await cards(page, '.shared-card', names('Compartida', 12));
    await button(page, 'Siguiente').click();
    await cards(page, '.shared-card', ['Compartida 13']);
    await page.evaluate(() => window.petListsQa.revoked.push('shared-13'));
    await cards(page, '.shared-card', names('Compartida', 12));
    assert.equal(await page.locator('.pagination').count(), 0);
  }],
  ['Revocación de la mascota seleccionada en el Panel', { owned: 1, shared: 1 }, async (page) => {
    await open(page, '/');
    await wait(heading(page, 'Compartida 1'));
    await page.evaluate(() => window.petListsQa.revoked.push('shared-1'));
    await wait(heading(page, 'Propia 1'));
    await selectors(page, ['Propia 1']);
  }],
  ['Vencimiento mientras se visualiza la ficha', { shared: 1 }, async (page) => {
    await open(page, '/mascotas/shared-1');
    await wait(heading(page, 'Compartida 1'));
    await page.evaluate(() => {
      window.petListsQa.received[0].expiresAt = new Date(Date.now() + 100).toISOString();
    });
    await wait(page.getByText('La mascota solicitada no existe o no tienes acceso vigente.'));
    assert.equal(await page.locator('#pet-title').count(), 0);
  }],
  ...['missing', 'power-saving'].map((variant) => [
    'Backend base con capabilities ' + (variant === 'missing' ? '404' : 'de otro grupo'),
    { owned: 13, variant },
    async (page) => {
      await open(page, '/mascotas');
      await cards(page, '.pet-card', names('Propia', 12));
      assert.equal(await page.getByRole('link', { name: 'Compartidas', exact: true }).count(), 0);
      await button(page, 'Siguiente').click();
      await cards(page, '.pet-card', ['Propia 13']);
      assert.deepEqual(await page.evaluate(() => window.petListsQa.requests.filter(
        (item) => item.startsWith('GET /pets'),
      )), ['GET /pets?page=1&limit=12', 'GET /pets?page=2&limit=12']);
      await open(page, '/compartidas');
      await wait(heading(page, 'Función no disponible'));
      assert.ok(await page.evaluate(() => !window.petListsQa.requests.some(
        (item) => item.startsWith('GET /pets/shared'),
      )));
    },
  ]),
];

async function main() {
  const executablePath = process.env.MAP_TEST_BROWSER_PATH;
  const browser = await chromium.launch({
    ...(executablePath ? { executablePath } : process.platform === 'win32' ? { channel: 'msedge' } : {}),
    headless: true,
  });
  try {
    for (const [name, options, check] of cases) {
      const context = await browser.newContext();
      try {
        const page = await context.newPage();
        const errors = [];
        page.on('pageerror', (error) => errors.push(error));
        await page.addInitScript(installFixtures, options);
        await check(page);
        assert.deepEqual(errors, []);
        console.log('OK ' + name);
      } finally {
        await context.close();
      }
    }
    console.log(cases.length + ' regresiones de mascotas correctas.');
  } finally {
    await browser.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
