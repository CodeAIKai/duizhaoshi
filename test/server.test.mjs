import { once } from 'node:events';
import assert from 'node:assert/strict';
import test from 'node:test';
import { createAnalysisService } from '../analysis.mjs';
import { createAppServer } from '../server.mjs';
import worker from '../worker.mjs';

const curatedSource = {
  id: 'seed-1',
  title: '市场上的工作日选择',
  author: '演示作者',
  url: 'https://www.zhihu.com/',
  summary: '工作日减少出行可以节省时间。',
  scope: '适用于行程较紧的工作日。',
  applies: ['weekday'],
};
const cases = [{
  id: 'travel',
  title: '什么时候出发？',
  conditions: [{ id: 'day', label: '日期', options: [{ id: 'weekday', label: '工作日' }] }],
  defaultConditions: { day: 'weekday' },
  sources: [curatedSource],
}];
const env = { DEEPSEEK_API_KEY: 'fixture-ai', ZHIHU_ACCESS_SECRET: 'fixture-search' };

function modelReply(id) {
  const report = {
    title: '先确认能否错峰',
    summary: '工作日调整出发时间有助于避开行程冲突。',
    claims: [{ text: '先看工作日有哪些时段不可调整。', sourceIds: [id] }],
    counterpoint: { text: '换到周末后适用条件可能改变。', sourceIds: [id] },
    nextSteps: ['核实同行者的空档'],
  };
  return Response.json({ choices: [{ finish_reason: 'stop', message: { content: JSON.stringify(report) } }] });
}

test('custom questions use official search, keep attribution, and share a cache', async () => {
  const calls = [];
  const originalUrl = 'https://www.zhihu.com/question/123?utm_medium=openapi_platform';
  const service = createAnalysisService({
    cases,
    env,
    fetchImpl: async (url, options) => {
      const endpoint = new URL(url);
      calls.push(endpoint.hostname);
      if (endpoint.hostname === 'developer.zhihu.com') {
        assert.equal(endpoint.pathname, '/api/v1/content/zhihu_search');
        assert.equal(endpoint.searchParams.get('Query'), '如何错峰出发？');
        assert.equal(endpoint.searchParams.get('Count'), '10');
        assert.equal(options.headers.Authorization, 'Bearer fixture-search');
        assert.match(options.headers['X-Request-Timestamp'], /^\d{10}$/);
        const source = {
          Title: '错峰<em>出发</em>',
          ContentText: '先核实 <em>工作日</em> &amp; 周末排班。',
          Url: originalUrl,
          AuthorName: '演示作者',
          VoteUpCount: 4,
          CommentCount: 2,
          AuthorityLevel: '2',
        };
        return Response.json({ Code: 0, Data: { Items: [
          source,
          source,
          { ...source, Url: 'https://notzhihu.com/question/123' },
        ] } });
      }
      assert.equal(endpoint.href, 'https://api.deepseek.com/chat/completions');
      const payload = JSON.parse(options.body);
      assert.equal(payload.model, 'deepseek-flash');
      assert.equal(payload.response_format.type, 'json_object');
      const context = JSON.parse(payload.messages[1].content);
      assert.deepEqual(context.sources.map(({ id }) => id), ['zh-1']);
      return modelReply('zh-1');
    },
  });

  const first = { query: '  如何错峰出发？ ', sources: [curatedSource] };
  const second = { query: '如何错峰出发？' };
  const reports = await Promise.all([service.analyze(first), service.analyze(second)]);
  assert.deepEqual(reports[0], reports[1]);
  assert.equal(reports[0].sources[0].url, originalUrl);
  assert.equal(reports[0].sources[0].title, '错峰出发');
  assert.equal(reports[0].sources[0].summary, '先核实 工作日 & 周末排班。');
  assert.equal(reports[0].sources[0].votes, 4);
  await service.analyze(second);
  assert.deepEqual(calls, ['developer.zhihu.com', 'api.deepseek.com']);
});

test('curated analysis accepts only authored options and known citations', async () => {
  let sourceId = 'fabricated';
  const service = createAnalysisService({
    cases,
    env,
    fetchImpl: async (url, options) => {
      assert.equal(url, 'https://api.deepseek.com/chat/completions');
      const payload = JSON.parse(options.body);
      const context = JSON.parse(payload.messages[1].content);
      assert.deepEqual(context.selectedOptionIds, ['weekday']);
      assert.deepEqual(context.conditions, [{ label: '日期', value: '工作日' }]);
      return modelReply(sourceId);
    },
  });
  await assert.rejects(service.analyze({ caseId: 'travel', conditions: { day: 'fiction' } }), { code: 'invalid_conditions' });
  await assert.rejects(service.analyze({ caseId: 'travel' }), { code: 'deepseek_failure' });
  sourceId = 'seed-1';
  const report = await service.analyze({ caseId: 'travel', conditions: { day: 'weekday' } });
  assert.equal(report.mode, 'deepseek');
  assert.deepEqual(report.claims[0].sourceIds, ['seed-1']);
  assert.deepEqual(report.sources, [curatedSource]);
});

test('unconfigured providers report a usable fallback status via the real local HTTP server', async (t) => {
  const server = createAppServer({ cases, env: {} });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => server.close());
  const origin = `http://127.0.0.1:${server.address().port}`;
  const analyze = (body, headers = {}) => fetch(`${origin}/api/analyze`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(body),
  });

  const document = await fetch(origin);
  assert.equal(document.status, 200);
  assert.match(document.headers.get('content-type'), /^text\/html/);
  await document.arrayBuffer();
  const status = await fetch(`${origin}/api/status`);
  assert.deepEqual(await status.json(), { deepseek: false, zhihu: false });

  const curated = await analyze({ caseId: 'travel' }, { Origin: origin });
  assert.equal(curated.status, 503);
  assert.equal((await curated.json()).error.code, 'deepseek_unavailable');
  const custom = await analyze({ query: '如何错峰出发？' });
  assert.equal(custom.status, 503);
  assert.equal((await custom.json()).error.code, 'zhihu_unavailable');

  const untrusted = await analyze({ caseId: 'travel' }, { Origin: 'https://example.org' });
  assert.equal(untrusted.status, 403);
  assert.equal((await untrusted.json()).error.code, 'origin_denied');
  const huge = await analyze({ query: '学'.repeat(1400) });
  assert.equal(huge.status, 413);
  assert.equal((await huge.json()).error.code, 'body_too_large');
});

test('worker serves assets through its binding and applies the same API contract', async () => {
  const site = 'https://judge.example.org';
  const env = { ASSETS: { fetch: ({ url }) => new Response(new URL(url).pathname) } };
  const asset = await worker.fetch(new Request(`${site}/style.css`), env);
  assert.equal(await asset.text(), '/style.css');

  const status = await worker.fetch(new Request(`${site}/api/status`), env);
  assert.deepEqual(await status.json(), { deepseek: false, zhihu: false });

  const post = (origin, body) => worker.fetch(new Request(`${site}/api/analyze`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: origin },
    body: JSON.stringify(body),
  }), env);
  const noCredential = await post(site, { caseId: 'lab' });
  assert.equal(noCredential.status, 503);
  assert.equal((await noCredential.json()).error.code, 'deepseek_unavailable');
  const wrongOrigin = await post('https://another.example.org', { caseId: 'lab' });
  assert.equal(wrongOrigin.status, 403);
  const oversized = await post(site, { query: '学'.repeat(1400) });
  assert.equal(oversized.status, 413);
});
