import assert from 'node:assert/strict';
import test from 'node:test';
import { createAnalysisService, validateReport } from '../analysis.mjs';
import { CASES } from '../dist/cases.js';
import { weeklyTravel, weeklyTravelRanges } from '../dist/commute.js';
import { evidenceChanges, routeFor, scenarioChanges, singleConditionAlternatives } from '../dist/decision.js';
import { SAVED_REPORTS } from '../dist/saved-reports.js';

const fixtureEnv = { DEEPSEEK_API_KEY: 'fixture-model', ZHIHU_ACCESS_SECRET: 'fixture-search' };
const sorted = (values) => [...values].sort();
const sourceIdList = (topic) => topic.sources.map(({ id }) => id);
const scenarioKey = (topic, selection) => JSON.stringify([topic.id, ...topic.conditions.map(({ id }) => selection[id])]);

function allSelections(topic) {
  return topic.conditions.reduce((selections, { id, options }) => selections.flatMap((selection) =>
    options.map((option) => ({ ...selection, [id]: option.id }))), [{}]);
}

function modelReply(sourceIds, title = '测试报告') {
  const point = { text: '测试用观点。', sourceIds };
  const report = {
    title,
    summary: '来自固定测试数据。',
    claims: [point],
    counterpoint: point,
    nextSteps: ['查看来源摘要'],
  };
  return Response.json({ choices: [{ finish_reason: 'stop', message: { content: JSON.stringify(report) } }] });
}

test('the actual decision helper resolves all scenarios and single-condition transitions', (t) => {
  let scenarioCount = 0;
  let transitions = 0;
  let flippedAdvice = 0;
  let changedCitations = 0;
  let changedCitationMembership = 0;
  const topicMetrics = [];
  const allTopicIds = new Set();

  for (const topic of CASES) {
    assert.ok(!allTopicIds.has(topic.id), `Repeated topic ${topic.id}`);
    allTopicIds.add(topic.id);
    const optionToCondition = new Map();
    for (const condition of topic.conditions) {
      assert.ok(condition.options.some(({ id }) => id === topic.defaultConditions[condition.id]));
      for (const { id } of condition.options) {
        assert.ok(!optionToCondition.has(id), `Repeated option ${topic.id}/${id}`);
        optionToCondition.set(id, condition.id);
      }
    }
    assert.deepEqual(sorted(Object.keys(topic.defaultConditions)), sorted(topic.conditions.map(({ id }) => id)));
    assert.equal(topic.routes.filter(({ when }) => when.length === 0).length, 1);
    assert.deepEqual(topic.routes.at(-1).when, [], 'The default route must come after the specific routes');
    assert.equal(new Set(topic.routes.map(({ title }) => title)).size, topic.routes.length);
    for (const route of topic.routes) {
      assert.ok(route.when.every((option) => optionToCondition.has(option)));
      assert.equal(new Set(route.when.map((option) => optionToCondition.get(option))).size, route.when.length);
      assert.ok(route.sourceIds.length > 0 && route.sourceIds.every((id) => sourceIdList(topic).includes(id)));
      assert.equal(new Set(route.sourceIds).size, route.sourceIds.length);
      assert.ok(route.title && route.summary && route.nextStep && route.caution);
    }

    const scenarios = allSelections(topic);
    const reached = new Set();
    for (const selection of scenarios) {
      const before = Object.freeze(selection);
      const route = routeFor(topic, before);
      assert.ok(route);
      reached.add(route);
      scenarioCount += 1;

      const alternatives = singleConditionAlternatives(topic, before);
      const alternativeCount = topic.conditions.reduce((sum, { options }) => sum + options.length - 1, 0);
      assert.equal(alternatives.length, alternativeCount);
      const expectedSelections = topic.conditions.flatMap(({ id, options }) => options
        .filter((option) => option.id !== before[id]).map((option) => scenarioKey(topic, { ...before, [id]: option.id })));
      assert.deepEqual(sorted(alternatives.map(({ selection }) => scenarioKey(topic, selection))), sorted(expectedSelections));

      for (const alternative of alternatives) {
        const after = alternative.selection;
        assert.deepEqual(sorted(Object.keys(after)), sorted(Object.keys(before)));
        const [changedId] = Object.keys(before).filter((id) => before[id] !== after[id]);
        const condition = topic.conditions.find(({ id }) => id === changedId);
        const fromOption = condition.options.find(({ id }) => id === before[changedId]);
        const toOption = condition.options.find(({ id }) => id === after[changedId]);
        const expectedChange = { id: changedId, label: condition.label, from: fromOption, to: toOption };
        assert.deepEqual(scenarioChanges(topic, before, after), [expectedChange]);
        assert.deepEqual(alternative.change, expectedChange);
        assert.equal(alternative.route, routeFor(topic, after));
        assert.equal(alternative.changesAdvice, route.title !== alternative.route.title);

        const current = alternative.route.sourceIds;
        const prior = route.sourceIds;
        const evidence = evidenceChanges(route, alternative.route);
        assert.deepEqual(evidence.added, current.filter((id) => !prior.includes(id)));
        assert.deepEqual(evidence.retired, prior.filter((id) => !current.includes(id)));
        assert.deepEqual(evidence.retained, current.filter((id) => prior.includes(id)));
        const reverse = evidenceChanges(alternative.route, route);
        assert.deepEqual(reverse.added, evidence.retired);
        assert.deepEqual(reverse.retired, evidence.added);
        transitions += 1;
        flippedAdvice += Number(alternative.changesAdvice);
        changedCitations += Number(current.join(',') !== prior.join(','));
        changedCitationMembership += Number(evidence.added.length + evidence.retired.length > 0);
      }
    }
    assert.equal(reached.size, topic.routes.length, `Unreachable rule for ${topic.id}`);
    topicMetrics.push({ topic: topic.id, scenarios: scenarios.length, routes: reached.size });
  }

  assert.ok(flippedAdvice > 0 && flippedAdvice < transitions);
  assert.ok(changedCitationMembership > 0);
  t.diagnostic(JSON.stringify({ topicMetrics, scenarioCount, transitions, flippedAdvice, changedCitations, changedCitationMembership }));
});

test('every saved scenario has one attributable report and globally unique source anchors', (t) => {
  const knownScenarios = new Map();
  const sourceIds = new Set();
  let originalLinks = 0;
  let roundtableLinks = 0;
  let reprintLinks = 0;
  for (const topic of CASES) {
    for (const selection of allSelections(topic)) knownScenarios.set(scenarioKey(topic, selection), topic);
    const allOptions = new Set(topic.conditions.flatMap(({ options }) => options.map(({ id }) => id)));
    for (const source of topic.sources) {
      assert.match(source.id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
      assert.ok(!sourceIds.has(source.id), `Duplicate citation anchor ${source.id}`);
      sourceIds.add(source.id);
      assert.ok(source.author.trim() && source.originalTitle.trim() && source.scope.trim());
      assert.ok(source.applies.length > 0 && source.applies.every((id) => allOptions.has(id)));
      const link = new URL(source.url);
      assert.equal(link.protocol, 'https:');
      assert.ok(!link.username && !link.password && !link.port);
      assert.ok(link.pathname !== '/' && link.pathname !== '/search' && link.hostname !== 'link.zhihu.com');
      if (link.pathname.startsWith('/roundtable/')) {
        assert.ok(link.hash.startsWith('#:~:text='), 'Roundtable links must name a locatable passage');
        roundtableLinks += 1;
      } else originalLinks += 1;
      if (source.reprintUrl) {
        const reprint = new URL(source.reprintUrl);
        assert.equal(reprint.protocol, 'https:');
        assert.ok(!reprint.username && !reprint.password && !reprint.port);
        assert.notEqual(reprint.hostname, link.hostname);
        assert.notEqual(reprint.pathname, '/');
        reprintLinks += 1;
      }
    }
  }

  const reports = new Set();
  let linkedClaims = 0;
  for (const { caseId, conditions, report } of SAVED_REPORTS) {
    const topic = CASES.find(({ id }) => id === caseId);
    assert.ok(topic);
    const key = scenarioKey(topic, conditions);
    assert.equal(knownScenarios.get(key), topic, `Report references an unknown scenario ${key}`);
    assert.ok(!reports.has(key), `Multiple reports for ${key}`);
    reports.add(key);
    assert.deepEqual(sorted(Object.keys(conditions)), sorted(Object.keys(topic.defaultConditions)));
    const citations = [...report.claims, report.counterpoint].flatMap(({ sourceIds }) => sourceIds);
    const foreign = [...new Set(citations.filter((id) => !sourceIdList(topic).includes(id)))];
    assert.deepEqual(foreign, [], `Saved report ${key} references sources outside its topic`);
    const validated = validateReport(report, topic.sources);
    linkedClaims += validated.claims.length + 1;
  }

  assert.deepEqual(sorted(reports), sorted(knownScenarios.keys()), 'Saved reports must cover every exact condition combination');
  t.diagnostic(JSON.stringify({ savedReports: reports.size, sourceAnchors: sourceIds.size, claimsWithReferences: linkedClaims, originalLinks, roundtableLinks, reprintLinks }));
});

test('malformed scenario requests are rejected before any provider is contacted', async (t) => {
  let providerCalls = 0;
  const service = createAnalysisService({ cases: CASES, env: fixtureEnv, fetchImpl: async () => { providerCalls += 1; } });
  const [first, second] = CASES;
  const firstCondition = first.conditions[0];
  const foreignCondition = second.conditions.find(({ id }) => !first.conditions.some((condition) => condition.id === id));
  const inputs = [
    [null, 'invalid_request'],
    [[{ caseId: first.id }], 'invalid_request'],
    [{ caseId: 'missing-case' }, 'unknown_case'],
    [{ caseId: [first.id] }, 'unknown_case'],
    [{ caseId: first.id, conditions: { [foreignCondition.id]: foreignCondition.options[0].id } }, 'invalid_conditions'],
    [{ caseId: first.id, conditions: { [firstCondition.id]: firstCondition.options.map(({ id }) => id) } }, 'invalid_conditions'],
    [{ caseId: first.id, conditions: JSON.parse('{"__proto__":{"time":"busy"}}') }, 'invalid_conditions'],
    [{ caseId: first.id, conditions: 'unstructured' }, 'invalid_conditions'],
    [{ caseId: first.id, query: '两个入口同时提交' }, 'ambiguous_request'],
    [{ query: '短题' }, 'invalid_query'],
    [{ query: '超'.repeat(121) }, 'invalid_query'],
    [{ query: '含控制字符\u0000的测试' }, 'invalid_query'],
  ];
  for (const [request, code] of inputs) await assert.rejects(service.analyze(request), { status: 400, code });
  assert.equal(providerCalls, 0);
  t.diagnostic(JSON.stringify({ rejectedRequests: inputs.length, providerCalls }));
});

test('foreign, mixed, and empty citations cannot enter the report cache', async () => {
  const [first, second] = CASES;
  let attempts = 0;
  const firstId = sourceIdList(first)[0];
  const foreignId = sourceIdList(second)[0];
  const replies = [[foreignId], [firstId, foreignId], [], [firstId]];
  const service = createAnalysisService({
    cases: CASES,
    env: fixtureEnv,
    fetchImpl: async (url, options) => {
      assert.equal(new URL(url).hostname, 'api.deepseek.com');
      const request = JSON.parse(options.body);
      const context = JSON.parse(request.messages[1].content);
      assert.deepEqual(context.sources.map(({ id }) => id), sourceIdList(first));
      return modelReply(replies[attempts++]);
    },
  });

  const attempt = { caseId: first.id, sources: second.sources };
  for (let index = 0; index < 3; index += 1) {
    await assert.rejects(service.analyze(attempt), { status: 502, code: 'deepseek_failure' });
  }
  const results = await Promise.all([service.analyze(attempt), service.analyze({ caseId: first.id })]);
  assert.deepEqual(results[0], results[1]);
  assert.deepEqual(results[0].claims[0].sourceIds, [firstId]);
  assert.deepEqual(results[0].sources.map(({ id }) => id), sourceIdList(first));
  assert.equal(attempts, replies.length);
});

test('mixed-topic and mixed-condition requests keep their exact report cache identity', async (t) => {
  const corpus = CASES.flatMap((topic) => allSelections(topic).map((selection) => ({ topic, selection })));
  const computed = new Map(corpus.map((entry, index) => [scenarioKey(entry.topic, entry.selection), `固定解读 ${index + 1}`]));
  let calls = 0;
  const service = createAnalysisService({
    cases: CASES,
    env: fixtureEnv,
    fetchImpl: async (url, options) => {
      assert.equal(new URL(url).hostname, 'api.deepseek.com');
      calls += 1;
      const request = JSON.parse(options.body);
      const context = JSON.parse(request.messages[1].content);
      const topic = CASES.find(({ title }) => title === context.query);
      assert.ok(topic);
      const selection = Object.fromEntries(topic.conditions.map(({ id }, index) => [id, context.selectedOptionIds[index]]));
      const labels = topic.conditions.map(({ id, label, options }) => ({
        label, value: options.find(({ id: optionId }) => optionId === selection[id]).label,
      }));
      assert.deepEqual(context.conditions, labels);
      assert.deepEqual(context.sources.map(({ id }) => id), sourceIdList(topic));
      const title = computed.get(scenarioKey(topic, selection));
      assert.ok(title);
      return modelReply([sourceIdList(topic)[0]], title);
    },
  });

  const check = async ({ topic, selection }) => {
    const report = await service.analyze({ caseId: topic.id, conditions: selection });
    assert.equal(report.title, computed.get(scenarioKey(topic, selection)));
    assert.deepEqual(report.claims[0].sourceIds, [sourceIdList(topic)[0]]);
    assert.deepEqual(report.sources.map(({ id }) => id), sourceIdList(topic));
  };
  await Promise.all(corpus.flatMap((entry) => [check(entry), check(entry)]));
  for (const entry of [...corpus].reverse()) await check(entry);
  assert.equal(calls, corpus.length);
  t.diagnostic(JSON.stringify({ scenarioRequests: corpus.length * 3, uniqueProviderCalls: calls }));
});

test('official search keeps original detail links and deduplicates alternate links for the same content', async (t) => {
  const direct = [
    'https://www.zhihu.com/question/123?utm_medium=openapi_platform',
    'https://www.zhihu.com/question/123/answer/1903044959663284716?utm_source=s3',
    'https://zhuanlan.zhihu.com/p/18698154193?utm_medium=openapi_platform',
    'https://m.zhihu.com/answer/64/',
    'https://www.zhihu.com/tardis/bd/art/64',
    'https://www.zhihu.com/en/answer/23471238229?utm_source=s3',
  ];
  const aliases = [
    'https://zhihu.com/answer/1903044959663284716',
    'https://www.zhihu.com/tardis/zm/art/18698154193',
    'https://www.zhihu.com/tardis/zm/ans/64',
    'https://www.zhihu.com/answer/23471238229',
  ];
  const invalid = [
    'https://link.zhihu.com/?target=https%3A%2F%2Fexample.org%2F',
    'https://www.zhihu.com/',
    'https://www.zhihu.com/search?q=%E7%A7%91%E7%A0%94',
    'https://zhuanlan.zhihu.com/p/not-a-content-id',
    'https://user:pass@www.zhihu.com/answer/12',
    'https://www.zhihu.com:8443/answer/13',
    'https://www.zhihu.com.example.org/question/14',
    'https://unrelated.zhihu.com/question/15',
    'http://www.zhihu.com/question/16',
    'javascript:void(0)',
  ];
  let modelCalls = 0;
  const service = createAnalysisService({
    cases: CASES,
    env: fixtureEnv,
    fetchImpl: async (url, options) => {
      const endpoint = new URL(url);
      if (endpoint.hostname === 'developer.zhihu.com') {
        const urls = endpoint.searchParams.get('Query') === '测试直接来源与镜像' ? [...direct, ...aliases] : invalid;
        return Response.json({ Code: 0, Data: { Items: urls.map((Url, index) => ({
          Url, Title: `候选来源 ${index + 1}`, AuthorName: '示例作者', ContentText: '这是固定测试摘要。',
        })) } });
      }
      assert.equal(endpoint.hostname, 'api.deepseek.com');
      modelCalls += 1;
      const payload = JSON.parse(options.body);
      const context = JSON.parse(payload.messages[1].content);
      assert.equal(context.sources.length, direct.length);
      return modelReply([context.sources[0].id]);
    },
  });

  const result = await service.analyze({ query: '测试直接来源与镜像' });
  assert.deepEqual(result.sources.map(({ url }) => url), direct);
  await assert.rejects(service.analyze({ query: '测试拒绝非内容地址' }), { status: 422, code: 'no_sources' });
  assert.equal(modelCalls, 1);
  t.diagnostic(JSON.stringify({ acceptedDetailLinks: direct.length, deduplicatedAliases: aliases.length, excludedNonDetailLinks: invalid.length }));
});

test('the weekly commute comparison counts the return leg once and handles ties and invalid entries', () => {
  const minutes = { commuteMinutes: 150, localMinutes: 35, returnMinutes: 175 };
  assert.deepEqual(weeklyTravel({ days: 1, ...minutes }), { commute: 150, stay: 210, difference: -60 });
  assert.deepEqual(weeklyTravel({ days: 5, ...minutes }), { commute: 750, stay: 350, difference: 400 });
  assert.deepEqual(weeklyTravel({ days: 2, commuteMinutes: 90, localMinutes: 30, returnMinutes: 120 }),
    { commute: 180, stay: 180, difference: 0 });
  for (const invalid of [{ days: 0 }, { days: 8 }, { commuteMinutes: 1441 }, { localMinutes: -1 },
    { days: 2.5 }, { days: '2' }, { returnMinutes: NaN }]) {
    assert.equal(weeklyTravel({ days: 1, ...minutes, ...invalid }), null);
  }
});

test('commute ranges group consecutive days, preserve exact ties and exclude impossible weeks', () => {
  assert.deepEqual(weeklyTravelRanges({ commuteMinutes: 150, localMinutes: 35, returnMinutes: 175 }), [
    { start: 1, end: 1, outcome: -1 },
    { start: 2, end: 7, outcome: 1 },
  ]);
  assert.deepEqual(weeklyTravelRanges({ commuteMinutes: 90, localMinutes: 30, returnMinutes: 120 }), [
    { start: 1, end: 1, outcome: -1 },
    { start: 2, end: 2, outcome: 0 },
    { start: 3, end: 7, outcome: 1 },
  ]);
  for (const [commuteMinutes, outcome] of [[30, -1], [60, 0], [90, 1]]) {
    assert.deepEqual(weeklyTravelRanges({ commuteMinutes, localMinutes: 60, returnMinutes: 0 }), [
      { start: 1, end: 7, outcome },
    ]);
  }
  assert.deepEqual(weeklyTravelRanges({ commuteMinutes: 150, localMinutes: 1440, returnMinutes: 1000 }), [
    { start: 1, end: 6, outcome: -1 },
    { start: 7, end: 7, outcome: 'invalid' },
  ]);
  assert.equal(weeklyTravelRanges({ commuteMinutes: NaN, localMinutes: 35, returnMinutes: 175 }), null);
  assert.equal(weeklyTravelRanges({ commuteMinutes: 150, localMinutes: 1, returnMinutes: 10080 }), null);
});
