import { ApiError, createAnalysisLimiter, createAnalysisService, MAX_API_BODY_BYTES } from './analysis.mjs';
import { CASES } from './dist/cases.js';

const services = new WeakMap();
const acquire = createAnalysisLimiter();

function getService(env) {
  let service = services.get(env);
  if (!service) {
    // Keep completed results in the cache and leave pending I/O in its own request context.
    service = createAnalysisService({ cases: CASES, env, sharePending: false });
    services.set(env, service);
  }
  return service;
}

function json(value, status = 200, headers = {}) {
  return Response.json(value, { status, headers: { 'Cache-Control': 'no-store', ...headers } });
}

async function readBody(request) {
  if (request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json') {
    throw new ApiError(415, 'json_required', '请以 JSON 发送分析请求。');
  }
  if (Number(request.headers.get('content-length')) > MAX_API_BODY_BYTES) {
    throw new ApiError(413, 'body_too_large', '请求内容过长，请缩短问题。');
  }
  const reader = request.body?.getReader();
  if (!reader) throw new ApiError(400, 'invalid_json', '分析请求的 JSON 格式有误。');

  const buffer = new Uint8Array(MAX_API_BODY_BYTES);
  let bytes = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) return JSON.parse(new TextDecoder().decode(buffer.subarray(0, bytes)));
      if (bytes + value.length > buffer.length) {
        throw new ApiError(413, 'body_too_large', '请求内容过长，请缩短问题。');
      }
      buffer.set(value, bytes);
      bytes += value.length;
    }
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(400, 'invalid_json', '分析请求的 JSON 格式有误。');
  } finally {
    reader.cancel().catch(() => {});
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(request);

    try {
      if (url.pathname === '/api/status' && request.method === 'GET') return json(getService(env).status());
      if (url.pathname === '/api/analyze' && request.method === 'POST') {
        const origin = request.headers.get('origin');
        const appOrigin = env.APP_ORIGIN ? new URL(env.APP_ORIGIN).origin : url.origin;
        if (request.headers.get('sec-fetch-site') === 'cross-site' || (origin && origin !== appOrigin)) {
          throw new ApiError(403, 'origin_denied', '请从作品页面发起分析。');
        }
        const body = await readBody(request);
        const release = acquire(request.headers.get('cf-connecting-ip') ?? 'local');
        try {
          return json(await getService(env).analyze(body));
        } finally {
          release();
        }
      }
      if (url.pathname === '/api/status' || url.pathname === '/api/analyze') {
        const allow = url.pathname === '/api/analyze' ? 'POST' : 'GET';
        return json({ error: { code: 'method_not_allowed', message: '不支持此请求方法。' } }, 405, { Allow: allow });
      }
      throw new ApiError(404, 'not_found', '找不到这个页面。');
    } catch (error) {
      if (error instanceof ApiError) {
        const headers = error.status === 429 ? { 'Retry-After': '30' } : {};
        return json({ error: { code: error.code, message: error.message } }, error.status, headers);
      }
      return json({ error: { code: 'internal_error', message: '服务暂时不可用。' } }, 500);
    }
  },
};
