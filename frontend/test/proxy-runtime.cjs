const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { createServer } = require('node:http');
const { existsSync } = require('node:fs');
const { join } = require('node:path');

const root = join(__dirname, '..');

async function listen(server) {
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  return server.address().port;
}

async function freePort() {
  const server = createServer();
  const port = await listen(server);
  await new Promise((resolve) => server.close(resolve));
  return port;
}

async function startNext(backendUrl) {
  const port = await freePort();
  const child = spawn(
    process.execPath,
    [join(root, 'node_modules/next/dist/bin/next'), 'start', '-H', '127.0.0.1', '-p', String(port)],
    { cwd: root, env: { ...process.env, BACKEND_INTERNAL_URL: backendUrl }, stdio: ['ignore', 'pipe', 'pipe'] },
  );
  let output = '';
  for (const stream of [child.stdout, child.stderr]) {
    stream.on('data', (chunk) => { output = (output + chunk.toString()).slice(-3000); });
  }

  const base = `http://127.0.0.1:${port}`;
  const deadline = Date.now() + 15000;
  while (Date.now() < deadline && child.exitCode === null) {
    try {
      const response = await fetch(`${base}/api/health`);
      if (response.ok) return { child, base };
    } catch { /* Next está iniciando. */ }
    await new Promise((resolve) => setTimeout(resolve, 150));
  }
  child.kill('SIGTERM');
  throw new Error(`Next no respondió usando ${backendUrl}: ${output}`);
}

async function stopNext(child) {
  if (child.exitCode !== null) return;
  const stopped = new Promise((resolve) => child.once('exit', resolve));
  child.kill('SIGTERM');
  await Promise.race([stopped, new Promise((resolve) => setTimeout(resolve, 3000))]);
  if (child.exitCode === null) child.kill('SIGKILL');
}

function fakeBackend(name) {
  return createServer(async (req, res) => {
    if (req.method === 'OPTIONS') {
      res.statusCode = 204;
      res.setHeader('Access-Control-Allow-Origin', req.headers.origin || '');
      res.end();
      return;
    }
    if (req.url === '/api/health') {
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ backend: name }));
      return;
    }
    if (req.url === '/api/v1/problem') {
      res.statusCode = 403;
      res.setHeader('Content-Type', 'application/problem+json');
      res.setHeader('Retry-After', '3');
      res.end(JSON.stringify({ code: 'FORBIDDEN_ROLE', detail: 'Acceso denegado' }));
      return;
    }
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    res.statusCode = 201;
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('X-Correlation-Id', 'prueba-proxy');
    res.end(JSON.stringify({
      backend: name,
      method: req.method,
      path: req.url,
      authorization: req.headers.authorization,
      body: Buffer.concat(chunks).toString(),
    }));
  });
}

async function main() {
  if (!existsSync(join(root, '.next/BUILD_ID'))) {
    throw new Error('Primero ejecutá npm run build.');
  }
  const first = fakeBackend('primero');
  const second = fakeBackend('segundo');
  const firstPort = await listen(first);
  const secondPort = await listen(second);
  try {
    for (const [name, port] of [['primero', firstPort], ['segundo', secondPort]]) {
      const { child, base } = await startNext(`http://127.0.0.1:${port}`);
      try {
        const page = await fetch(`${base}/`);
        assert.equal(page.status, 200);

        const health = await fetch(`${base}/api/health`);
        assert.equal((await health.json()).backend, name);

        const preflight = await fetch(`${base}/api/v1/capabilities`, {
          method: 'OPTIONS',
          headers: {
            Origin: 'http://192.168.1.42:3000',
            'Access-Control-Request-Method': 'GET',
          },
        });
        assert.equal(preflight.status, 204);
        assert.equal(preflight.headers.get('access-control-allow-origin'), 'http://192.168.1.42:3000');

        const response = await fetch(`${base}/api/v1/echo?pagina=2`, {
          method: 'POST',
          headers: { Authorization: 'Bearer prueba', 'Content-Type': 'application/json' },
          body: JSON.stringify({ nombre: 'Luna' }),
        });
        assert.equal(response.status, 201);
        assert.equal(response.headers.get('x-correlation-id'), 'prueba-proxy');
        assert.deepEqual(await response.json(), {
          backend: name,
          method: 'POST',
          path: '/api/v1/echo?pagina=2',
          authorization: 'Bearer prueba',
          body: '{"nombre":"Luna"}',
        });

        const problem = await fetch(`${base}/api/v1/problem`);
        assert.equal(problem.status, 403);
        assert.match(problem.headers.get('content-type'), /application\/problem\+json/);
        assert.equal(problem.headers.get('retry-after'), '3');
        assert.equal((await problem.json()).code, 'FORBIDDEN_ROLE');
      } finally {
        await stopNext(child);
      }
    }
    console.log('Proxy correcto: mismo build, dos backends, cuerpo, Bearer, query y errores.');
  } finally {
    await Promise.all([first, second].map((server) => new Promise((resolve) => server.close(resolve))));
  }
}

main().catch((error) => { console.error(error); process.exitCode = 1; });
