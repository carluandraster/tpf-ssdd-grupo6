const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');

const site = 'http://localhost:3000';
const tile = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jR2sAAAAASUVORK5CYII=',
  'base64',
);

function installFixtures({ holdToken = false } = {}) {
  const qa = {
    revoked: false,
    expiresAt: null,
    holdStatus: false,
    pending: { token: 0, status: 0 },
    aborted: { token: 0, status: 0 },
    streams: new Map(),
    closed: [],
    location: { lat: -38.0001, lon: -57.5351, fix: '3d' },
  };
  window.mapQa = qa;

  const makePet = (suffix, role) => ({
    id: 'qa-pet-' + suffix.toLowerCase(),
    deviceId: 'qa-device-' + suffix.toLowerCase(),
    name: 'Mapa QA ' + suffix,
    role,
    species: 'dog',
    photoUrl: null,
  });
  const pets = [makePet('A', 'caregiver'), makePet('B', 'owner')];
  sessionStorage.setItem('sdtp-session:/api/v1', JSON.stringify({
    token: 'fixture-session', expiresAt: Date.now() + 600000,
  }));
  const networkFetch = window.fetch.bind(window);
  const json = (data, status = 200) => new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
  const allowed = () => !qa.revoked && (qa.expiresAt === null || qa.expiresAt > Date.now());

  function hold(kind, signal) {
    qa.pending[kind]++;
    return new Promise((_resolve, reject) => {
      const cancel = () => {
        qa.pending[kind]--;
        qa.aborted[kind]++;
        reject(new DOMException('Aborted', 'AbortError'));
      };
      if (signal?.aborted) cancel();
      else signal?.addEventListener('abort', cancel, { once: true });
    });
  }

  qa.report = (lat, lon) => {
    qa.location = { lat, lon, fix: '3d' };
    const report = JSON.stringify({
      deviceId: pets[0].deviceId,
      ts: new Date().toISOString(),
      dps: { location: qa.location, battery_pct: 82 },
    });
    qa.streams.get(pets[0].deviceId)?.enqueue(
      new TextEncoder().encode('event: device.report\ndata: ' + report + '\n\n'),
    );
  };

  window.fetch = async (input, init = {}) => {
    const url = new URL(input instanceof Request ? input.url : input, location.href);
    const path = url.pathname;
    if (path === '/api/v1/auth/me') return json({ id: 'qa-user', name: 'QA' });
    if (path === '/api/v1/capabilities') return json({ apiVersion: '1', variants: ['sharing-roles'] });
    if (path === '/api/v1/pets') {
      await new Promise((resolve) => setTimeout(resolve, 15));
      const data = allowed() ? pets : [pets[1]];
      return json({ data, meta: { page: 1, limit: 8, total: data.length } });
    }
    if (path.endsWith('/shares')) return json([]);
    if (path === '/api/v1/pets/qa-pet-a') {
      await new Promise((resolve) => setTimeout(resolve, 15));
      return allowed() ? json(pets[0]) : json({ code: 'PET_NOT_FOUND', detail: 'Acceso finalizado' }, 404);
    }
    if (path === '/api/v1/embed-token') {
      return holdToken ? hold('token', init.signal) : json({ token: 'fixture-embed' });
    }
    if (path === '/v1/embed/devices') {
      return json({ items: pets.map(({ deviceId, name }) => ({ deviceId, name, productId: 'ob.lora.unit' })) });
    }
    const device = pets.find(({ deviceId }) => path === '/v1/embed/devices/' + deviceId + '/status');
    if (device) {
      if (qa.holdStatus) return hold('status', init.signal);
      return json({
        deviceId: device.deviceId,
        lastSeenAt: new Date().toISOString(),
        online: true,
        dps: {
          location: { value: device === pets[0] ? qa.location : { lat: -38.0083, lon: -57.542 } },
          battery_pct: { value: 75 },
        },
      });
    }
    if (path === '/v1/embed/stream') {
      init.signal.throwIfAborted();
      const deviceId = url.searchParams.get('deviceId');
      const stream = new ReadableStream({
        start(controller) {
          qa.streams.set(deviceId, controller);
          init.signal.addEventListener('abort', () => {
            qa.streams.delete(deviceId);
            qa.closed.push(deviceId);
            controller.error(new DOMException('Aborted', 'AbortError'));
          }, { once: true });
        },
      });
      return new Response(stream, { headers: { 'Content-Type': 'text/event-stream' } });
    }
    return networkFetch(input, init);
  };
}

const pin = (page) => page.locator('.live-map .ob-pin');
const until = (page, predicate, arg) => page.waitForFunction(predicate, arg, { timeout: 12000 });
const settled = (page) => until(page, () =>
  !document.querySelector('.leaflet-zoom-anim, .leaflet-pan-anim'));

async function ready(page) {
  await pin(page).waitFor({ timeout: 45000 });
  await until(page, () => window.mapQa.streams.has('qa-device-a'));
  await settled(page);
}

async function duringZoom(page, action) {
  const active = await page.evaluate(async (mode) => {
    document.querySelector('.leaflet-control-zoom-in').click();
    await new Promise((resolve) => requestAnimationFrame(resolve));
    const zooming = Boolean(document.querySelector('.leaflet-zoom-anim'));
    if (mode === 'center') {
      [...document.querySelectorAll('button')].find((node) => node.textContent.trim() === 'Centrar').click();
    } else if (mode === 'selection') {
      [...document.querySelectorAll('.pet-selector button')].find((node) => node.textContent.trim() === 'Mapa QA B').click();
    } else if (mode === 'navigation') {
      document.querySelector('a[href="/mascotas"]').click();
    } else {
      if (mode === 'revoke') window.mapQa.revoked = true;
      else window.mapQa.expiresAt = Date.now() - 1;
      window.dispatchEvent(new Event('focus'));
    }
    return zooming;
  }, action);
  assert.equal(active, true, 'Leaflet debe iniciar el zoom animado');
}

async function centerAndUpdate(page) {
  await page.evaluate(() => { window.mapQa.pane = document.querySelector('.leaflet-map-pane'); });
  await duringZoom(page, 'center');
  await settled(page);
  await page.locator('.live-map .leaflet-tile[src*="/14/"]').first().waitFor();
  assert.equal(await page.evaluate(() => window.mapQa.pane === document.querySelector('.leaflet-map-pane')), true);

  const map = page.locator('.live-map .ob-map');
  await map.scrollIntoViewIfNeeded();
  const box = await map.boundingBox();
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.mouse.move(x, y + 35);
  await page.mouse.down();
  await page.mouse.move(x + 110, y + 35, { steps: 10 });
  await page.mouse.up();
  await settled(page);
  const markerDistance = () => {
    const area = document.querySelector('.live-map .ob-map').getBoundingClientRect();
    const marker = document.querySelector('.live-map .ob-pin').getBoundingClientRect();
    return Math.abs((area.left + area.width / 2) - (marker.left + marker.width / 2));
  };
  assert.ok(await page.evaluate(markerDistance) > 65, 'El arrastre debe desplazar el centro');
  await page.getByRole('button', { name: 'Centrar', exact: true }).click();
  await settled(page);
  assert.ok(await page.evaluate(markerDistance) < 18, 'Centrar debe volver a la posición del collar');
  await page.locator('.leaflet-control-zoom-out').click();
  await settled(page);
  await page.locator('.live-map .leaflet-tile[src*="/13/"]').first().waitFor();

  const previous = await pin(page).evaluate((node) => node.style.transform);
  await page.evaluate(() => window.mapQa.report(-38.0019, -57.5327));
  await page.getByText('82%', { exact: true }).waitFor();
  await until(page, (position) => document.querySelector('.ob-pin')?.style.transform !== position, previous);
  assert.equal(await page.evaluate(() => window.mapQa.pane === document.querySelector('.leaflet-map-pane')), true);
}

async function closed(page, expectOther = false) {
  await until(page, (other) => {
    const { streams, closed } = window.mapQa;
    return closed.includes('qa-device-a') && !streams.has('qa-device-a') &&
      (other ? streams.has('qa-device-b') : streams.size === 0);
  }, expectOther);
}

const cases = [
  ['Centrar durante zoom, controles y actualización de ubicación', '/', centerAndUpdate],
  ['Cambio de mascota y reemplazo de la suscripción', '/', async (page) => {
    await duringZoom(page, 'selection');
    await closed(page, true);
    await page.locator('.ob-pin[title="Mapa QA B"]').waitFor();
  }],
  ['Cambio de mascota con zoom de rueda pendiente', '/', async (page) => {
    await page.evaluate(() => {
      document.querySelector('.live-map .ob-map').dispatchEvent(new WheelEvent('wheel', {
        deltaY: -120, bubbles: true, cancelable: true,
      }));
      [...document.querySelectorAll('.pet-selector button')].find((node) => node.textContent.trim() === 'Mapa QA B').click();
    });
    await closed(page, true);
    await page.locator('.ob-pin[title="Mapa QA B"]').waitFor();
  }],
  ['Navegación durante zoom y cancelación de SSE', '/', async (page) => {
    await duringZoom(page, 'navigation');
    await page.waitForURL('**/mascotas');
    await closed(page);
    await page.locator('.live-map').waitFor({ state: 'detached' });
    await page.goBack();
    await ready(page);
  }],
  ['Revocación durante zoom en el panel', '/', async (page) => {
    await duringZoom(page, 'revoke');
    await closed(page, true);
    await page.getByRole('button', { name: 'Mapa QA A' }).waitFor({ state: 'detached' });
  }],
  ['Vencimiento durante zoom en la ficha', '/mascotas/qa-pet-a', async (page) => {
    await duringZoom(page, 'expire');
    await page.locator('.live-map').waitFor({ state: 'detached' });
    await closed(page);
  }],
  ['Vencimiento por revalidación automática con un estado pendiente', '/mascotas/qa-pet-a', async (page) => {
    await page.evaluate(() => { window.mapQa.holdStatus = true; });
    await until(page, () => window.mapQa.pending.status > 0);
    await page.evaluate(() => { window.mapQa.expiresAt = Date.now() + 80; });
    await page.locator('.live-map').waitFor({ state: 'detached', timeout: 12000 });
    await closed(page);
    await until(page, () => window.mapQa.pending.status === 0 && window.mapQa.aborted.status > 0);
  }],
  ['Navegación con una solicitud de token pendiente', '/', async (page) => {
    await until(page, () => window.mapQa.pending.token > 0);
    await page.locator('a[href="/mascotas"]').first().click();
    await page.waitForURL('**/mascotas');
    await until(page, () => window.mapQa.pending.token === 0 && window.mapQa.aborted.token === 1);
    assert.equal(await page.evaluate(() => window.mapQa.streams.size), 0);
  }, { holdToken: true }],
];

async function main() {
  const executablePath = process.env.MAP_TEST_BROWSER_PATH;
  const browser = await chromium.launch({
    ...(executablePath ? { executablePath } : process.platform === 'win32' ? { channel: 'msedge' } : {}),
    headless: true,
  });
  try {
    for (const [name, path, check, options] of cases) {
      const context = await browser.newContext();
      try {
        const page = await context.newPage();
        const errors = [];
        page.on('pageerror', (error) => errors.push(error));
        await page.route('https://tile.openstreetmap.org/**', (route) =>
          route.fulfill({ status: 200, contentType: 'image/png', body: tile }),
        );
        await page.addInitScript(installFixtures, options);
        await page.goto(site + path, { timeout: 60000 });
        if (!options?.holdToken) await ready(page);
        await check(page);
        // Supera los 250 ms del callback de respaldo de Leaflet.
        await page.waitForTimeout(350);
        assert.deepEqual(errors, []);
        console.log('OK ' + name);
      } finally {
        await context.close();
      }
    }
    console.log(cases.length + ' regresiones de mapa correctas.');
  } finally {
    await browser.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
