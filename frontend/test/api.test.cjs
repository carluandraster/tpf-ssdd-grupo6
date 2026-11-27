const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');

function loadClient(fetch, extra = {}) {
  const exports = {};
  const events = [];
  const source = fs.readFileSync(path.join(__dirname, '../lib/api.ts'), 'utf8');
  const code = ts.transpileModule(source, {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS },
  }).outputText;
  vm.runInNewContext(code, {
    exports,
    fetch,
    Headers,
    AbortController,
    CustomEvent,
    setTimeout,
    clearTimeout,
    process: { env: { NEXT_PUBLIC_API_URL: 'https://api.example.test/api/v1/' } },
    window: { dispatchEvent: (event) => events.push(event) },
    ...extra,
  });
  return { ...exports, events };
}

test('envía JSON y Bearer a la API configurada, conservando las cabeceras adicionales', async () => {
  let request;
  const client = loadClient(async (url, options) => {
    request = { url, ...options };
    return new Response(JSON.stringify({ id: 'mascota' }), { status: 201 });
  });
  const result = await client.api('/pets', 'token-de-prueba', {
    ...client.json('POST', { name: 'Luna', species: 'dog' }),
    headers: { 'X-Test': 'uno' },
  });
  assert.equal(request.url, 'https://api.example.test/api/v1/pets');
  assert.equal(request.headers.get('Authorization'), 'Bearer token-de-prueba');
  assert.equal(request.headers.get('Content-Type'), 'application/json');
  assert.equal(request.headers.get('X-Test'), 'uno');
  assert.deepEqual(JSON.parse(request.body), { name: 'Luna', species: 'dog' });
  assert.equal(result.id, 'mascota');
});

test('acepta DELETE 204 sin intentar leer un cuerpo JSON', async () => {
  const client = loadClient(async () => new Response(null, { status: 204 }));
  assert.equal(await client.api('/pets/uno', 'token', client.json('DELETE')), undefined);
});

test('preserva el detalle RFC 9457 y los errores de campos', async () => {
  const client = loadClient(
    async () =>
      new Response(
        JSON.stringify({
          detail: 'Fecha inválida',
          code: 'VALIDATION_ERROR',
          errors: [{ field: 'birthDate', message: 'No existe esa fecha' }],
        }),
        { status: 400 },
      ),
  );
  await assert.rejects(
    client.api('/pets', 'token'),
    (error) =>
      error.status === 400 &&
      error.code === 'VALIDATION_ERROR' &&
      error.message === 'Fecha inválida' &&
      error.fields[0].field === 'birthDate',
  );
  assert.equal(client.events.length, 0);
});

test('un 401 protegido invalida solo la sesión que originó esa petición', async () => {
  const client = loadClient(async () => new Response('{}', { status: 401 }));
  await assert.rejects(client.api('/auth/me', 'token-vencido'));
  assert.equal(client.events.length, 1);
  assert.equal(client.events[0].type, 'session-expired');
  assert.equal(client.events[0].detail, 'token-vencido');
});

test('un login incorrecto no dispara una expiración de sesión', async () => {
  const client = loadClient(async () => new Response('{}', { status: 401 }));
  await assert.rejects(client.api('/auth/login', null, client.json('POST', {})));
  assert.equal(client.events.length, 0);
});

test('una cancelación de navegación se propaga sin convertirla en un error de red', async () => {
  const controller = new AbortController();
  controller.abort();
  const abortError = new DOMException('Aborted', 'AbortError');
  const client = loadClient(async (_url, options) => {
    assert.equal(options.signal.aborted, true);
    throw abortError;
  });
  await assert.rejects(
    client.api('/pets', 'token', { signal: controller.signal }),
    (error) => error === abortError,
  );
});

test('un fallo de red usa un mensaje legible y nunca reintenta un alta automáticamente', async () => {
  let calls = 0;
  const client = loadClient(async () => {
    calls += 1;
    throw new TypeError('Failed to fetch');
  });
  await assert.rejects(
    client.api('/pets', 'token', client.json('POST', {})),
    (error) => error.status === 0 && error.message.includes('conectar'),
  );
  assert.equal(calls, 1);
});

test('un timeout aborta la petición y termina con un mensaje de demora', async () => {
  const client = loadClient(
    (_url, options) =>
      new Promise((_resolve, reject) => {
        options.signal.addEventListener('abort', () =>
          reject(new DOMException('Aborted', 'AbortError')),
        );
      }),
    { setTimeout: (callback) => setTimeout(callback, 5) },
  );
  await assert.rejects(
    client.api('/pets', 'token'),
    (error) => error.status === 0 && error.message.includes('tardando'),
  );
});
