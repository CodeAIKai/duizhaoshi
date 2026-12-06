import { createReadStream } from 'node:fs';
import { realpath, stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { ApiError, createAnalysisLimiter, createAnalysisService, MAX_API_BODY_BYTES } from './analysis.mjs';

const siteDirectory = fileURLToPath(new URL('./dist/', import.meta.url));
const mimeTypes = {
  '.avif': 'image/avif',
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.jpeg': 'image/jpeg',
  '.jpg': 'image/jpeg',
  '.js': 'application/javascript; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
};

function json(response, status, value) {
  const body = JSON.stringify(value);
  response.writeHead(status, {
    'Cache-Control': 'no-store',
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
  });
  response.end(body);
}

function readJson(request) {
  if (request.headers['content-type']?.split(';')[0].trim().toLowerCase() !== 'application/json') {
    request.resume();
    throw new ApiError(415, 'json_required', '请以 JSON 发送分析请求。');
  }
  if (Number(request.headers['content-length']) > MAX_API_BODY_BYTES) {
    request.resume();
    throw new ApiError(413, 'body_too_large', '请求内容过长，请缩短问题。');
  }
  return new Promise((resolveBody, reject) => {
    const chunks = [];
    let bytes = 0;
    request.on('data', (chunk) => {
      bytes += chunk.length;
      if (bytes > MAX_API_BODY_BYTES) {
        reject(new ApiError(413, 'body_too_large', '请求内容过长，请缩短问题。'));
        return;
      }
      chunks.push(chunk);
    });
    request.on('error', reject);
    request.on('end', () => {
      if (bytes > MAX_API_BODY_BYTES) return;
      try {
        resolveBody(JSON.parse(Buffer.concat(chunks).toString('utf-8')));
      } catch {
        reject(new ApiError(400, 'invalid_json', '分析请求的 JSON 格式有误。'));
      }
    });
  });
}

function sameOrigin(request, appOrigin) {
  if (request.headers['sec-fetch-site'] === 'cross-site') return false;
  const origin = request.headers.origin;
  if (!origin) return true;
  try {
    const parsed = new URL(origin);
    return appOrigin ? parsed.origin === appOrigin : parsed.host === request.headers.host;
  } catch {
    return false;
  }
}

async function staticFile(pathname, method, response, root) {
  const decoded = decodeURIComponent(pathname);
  const relative = decoded === '/' ? '/index.html' : decoded;
  if (relative.split('/').some((segment) => segment.startsWith('.'))) return false;
  const target = resolve(root, `.${relative}`);
  const type = mimeTypes[extname(target).toLowerCase()];
  if (!target.startsWith(root + sep) || !type) return false;
  let path;
  let info;
  try {
    path = await realpath(target);
    if (!path.startsWith(root + sep)) return false;
    info = await stat(path);
  } catch {
    return false;
  }
  if (!info.isFile()) return false;

  response.writeHead(200, {
    'Cache-Control': relative.startsWith('/assets/') ? 'public, max-age=3600' : 'no-cache',
    'Content-Type': type,
    'Content-Length': info.size,
  });
  if (method === 'HEAD') response.end();
  else {
    const stream = createReadStream(path);
    response.once('close', () => stream.destroy());
    stream.on('error', () => response.destroy());
    stream.pipe(response);
  }
  return true;
}

export function createAppServer({ cases, env = process.env, fetchImpl = fetch } = {}) {
  const service = createAnalysisService({ cases, env, fetchImpl });
  const acquire = createAnalysisLimiter();
  const root = resolve(siteDirectory);
  const appOrigin = env.APP_ORIGIN ? new URL(env.APP_ORIGIN).origin : null;

  return createServer({ requestTimeout: 10_000, headersTimeout: 8000 }, async (request, response) => {
    response.setHeader('X-Content-Type-Options', 'nosniff');
    response.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    response.setHeader('Content-Security-Policy', "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'");
    try {
      const { pathname } = new URL(request.url, 'http://localhost');
      if (pathname === '/api/status' && request.method === 'GET') {
        json(response, 200, service.status());
        return;
      }
      if (pathname === '/api/analyze' && request.method === 'POST') {
        if (!sameOrigin(request, appOrigin)) {
          throw new ApiError(403, 'origin_denied', '请从作品页面发起分析。');
        }
        const body = await readJson(request);
        const release = acquire(request.socket.remoteAddress);
        try {
          json(response, 200, await service.analyze(body));
        } finally {
          release();
        }
        return;
      }
      if (pathname === '/api/analyze' || pathname === '/api/status') {
        response.setHeader('Allow', pathname === '/api/analyze' ? 'POST' : 'GET');
        throw new ApiError(405, 'method_not_allowed', '不支持此请求方法。');
      }
      if (['GET', 'HEAD'].includes(request.method) && !pathname.startsWith('/api/') &&
        await staticFile(pathname, request.method, response, root)) return;
      throw new ApiError(404, 'not_found', '找不到这个页面。');
    } catch (error) {
      if (response.destroyed) return;
      if (error instanceof ApiError) {
        if (error.status === 429) response.setHeader('Retry-After', '30');
        json(response, error.status, { error: { code: error.code, message: error.message } });
      } else if (error instanceof URIError) {
        json(response, 400, { error: { code: 'invalid_url', message: '请求地址格式有误。' } });
      } else {
        json(response, 500, { error: { code: 'internal_error', message: '服务暂时不可用。' } });
      }
    }
  });
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  const { CASES } = await import('./dist/cases.js');
  const host = process.env.HOST || '127.0.0.1';
  const port = Number(process.env.PORT || 8787);
  if (!Number.isInteger(port) || port < 0 || port > 65_535) throw new Error('PORT must be a valid TCP port.');
  const server = createAppServer({ cases: CASES });
  server.listen(port, host, () => {
    const address = server.address();
    const urlHost = address.family === 'IPv6' ? `[${address.address}]` : address.address;
    console.log(`Local: http://${urlHost}:${address.port}`);
  });
}
