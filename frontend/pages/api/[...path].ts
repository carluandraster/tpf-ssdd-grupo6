import { request as httpRequest, IncomingHttpHeaders, OutgoingHttpHeaders } from 'node:http';
import { request as httpsRequest } from 'node:https';
import type { NextApiRequest, NextApiResponse } from 'next';

export const config = { api: { bodyParser: false, responseLimit: false } };

const HOP_BY_HOP = new Set([
  'connection',
  'keep-alive',
  'proxy-authenticate',
  'proxy-authorization',
  'te',
  'trailer',
  'transfer-encoding',
  'upgrade',
]);

function forwardedHeaders(source: IncomingHttpHeaders, omitHost: boolean): OutgoingHttpHeaders {
  const excluded = new Set(HOP_BY_HOP);
  if (omitHost) excluded.add('host');
  for (const name of String(source.connection || '').split(',')) {
    excluded.add(name.trim().toLowerCase());
  }

  const headers: OutgoingHttpHeaders = {};
  for (const [name, value] of Object.entries(source)) {
    if (value !== undefined && !excluded.has(name.toLowerCase())) {
      headers[name] = value;
    }
  }
  return headers;
}

function backendOrigin(): URL {
  const value = process.env.BACKEND_INTERNAL_URL?.trim() || 'http://backend:3001';
  const url = new URL(value);
  if (
    !['http:', 'https:'].includes(url.protocol) ||
    url.username ||
    url.password ||
    url.pathname !== '/' ||
    url.search ||
    url.hash
  ) {
    throw new Error('BACKEND_INTERNAL_URL debe ser un origen HTTP(S) sin ruta ni credenciales');
  }
  return url;
}

function problem(res: NextApiResponse, status: number, detail: string): void {
  if (res.destroyed) return;
  if (res.headersSent) {
    res.destroy();
    return;
  }
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/problem+json');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify({
    type: 'about:blank',
    title: status === 500 ? 'Error de configuración' : 'Backend no disponible',
    status,
    detail,
    code: status === 500 ? 'BACKEND_NOT_CONFIGURED' : 'BACKEND_UNAVAILABLE',
  }));
}

export default function handler(req: NextApiRequest, res: NextApiResponse): Promise<void> {
  return new Promise((resolve) => {
    res.once('finish', resolve);
    res.once('close', resolve);

    const path = req.url || '';
    if (!path.startsWith('/api/')) {
      problem(res, 500, 'La ruta de la API no es válida.');
      return;
    }

    let target: URL;
    try {
      target = new URL(path, backendOrigin());
    } catch {
      problem(res, 500, 'El destino del backend no está configurado correctamente.');
      return;
    }

    const request = (target.protocol === 'https:' ? httpsRequest : httpRequest)(
      target,
      { method: req.method, headers: forwardedHeaders(req.headers, true) },
      (upstream) => {
        res.statusCode = upstream.statusCode || 502;
        for (const [name, value] of Object.entries(forwardedHeaders(upstream.headers, false))) {
          if (value !== undefined) res.setHeader(name, value);
        }
        upstream.on('error', () => res.destroy());
        upstream.pipe(res);
      },
    );

    request.setTimeout(30_000, () => request.destroy(new Error('Backend timeout')));
    request.on('error', () => problem(res, 502, 'No se pudo contactar al backend configurado.'));
    req.once('aborted', () => request.destroy());
    res.once('close', () => request.destroy());
    req.pipe(request);
  });
}
