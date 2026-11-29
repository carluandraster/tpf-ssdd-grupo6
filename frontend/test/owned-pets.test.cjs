const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');

const source = fs.readFileSync(path.join(__dirname, '../lib/owned-pets.ts'), 'utf8');
const program = new vm.Script(ts.transpileModule(source, {
  compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS },
}).outputText);

function loader(api) {
  const exports = {};
  program.runInNewContext({ exports, require: () => ({ api }) });
  return exports.loadOwnedPets;
}

const own = (id) => ({ id, role: 'owner' });
const shared = (id, role = 'viewer') => ({ id, role });
const page = (number, total, data, limit = 100) => ({ data, meta: { page: number, limit, total } });
const summarize = (pets) => Array.from(pets, ({ id }) => id);

test('recorre las páginas accesibles aunque la primera no contenga mascotas propias', async () => {
  const calls = [];
  const signal = new AbortController().signal;
  const load = loader(async (url, token, options) => {
    calls.push(url);
    assert.equal(token, 'session-fixture');
    assert.equal(options.signal, signal);
    return calls.length === 1
      ? page(1, 102, Array.from({ length: 100 }, (_, i) => shared(String(i))))
      : page(2, 102, [own('owner'), shared('care', 'caregiver')]);
  });
  assert.deepEqual(summarize(await load('/pets', 'session-fixture', { signal })), ['owner']);
  assert.deepEqual(calls, ['/pets?page=1&limit=100', '/pets?page=2&limit=100']);
});

test('deduplica resultados y usa los metadatos más recientes cuando disminuye el total', async () => {
  const replies = [
    page(1, 5, [own('a'), shared('b')], 2),
    page(2, 4, [own('a'), own('c')], 2),
  ];
  const load = loader(async () => {
    assert.ok(replies.length);
    return replies.shift();
  });
  assert.deepEqual(summarize(await load('/pets', '', {})), ['a', 'c']);
  assert.equal(replies.length, 0);
});

test('acepta un listado vacío y exige el rol propietario en la variante', async () => {
  const empty = loader(async () => page(1, 0, []));
  assert.deepEqual(summarize(await empty('/pets', '', {})), []);
  const load = loader(async () => page(1, 3, [shared('a'), { id: 'sin-rol' }, own('b')]));
  assert.deepEqual(summarize(await load('/pets', '', {})), ['b']);
});

test('rechaza el resultado completo si falta la paginación de una respuesta posterior', async () => {
  let calls = 0;
  const load = loader(async () => ++calls === 1 ? page(1, 101, [own('a')]) : { data: [] });
  await assert.rejects(load('/pets', '', {}), /paginación/);
});

test('cancelar la carga impide iniciar las solicitudes restantes', async () => {
  const controller = new AbortController();
  let calls = 0;
  const load = loader(async () => {
    calls++;
    controller.abort();
    return page(1, 101, [own('a')]);
  });
  await assert.rejects(load('/pets', '', { signal: controller.signal }), { name: 'AbortError' });
  assert.equal(calls, 1);
});
