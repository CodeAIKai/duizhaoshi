import assert from 'node:assert/strict';
import test from 'node:test';
import { validateReport } from '../analysis.mjs';
import { CASES } from '../dist/cases.js';
import { routeFor } from '../dist/decision.js';
import { SAVED_REPORTS } from '../dist/saved-reports.js';

const expectedCombinations = CASES.reduce((total, { conditions }) => total +
  conditions.reduce((count, { options }) => count * options.length, 1), 0);

test('every featured scenario produces a route supported by existing source cards', () => {
  let combinations = 0;
  for (const topic of CASES) {
    const sourceIds = new Set(topic.sources.map(({ id }) => id));
    const selections = topic.conditions.reduce((choices, { id, options }) =>
      choices.flatMap((choice) => options.map((option) => ({ ...choice, [id]: option.id }))), [{}]);
    const outcomes = new Set();
    for (const selection of selections) {
      const route = routeFor(topic, selection);
      assert.ok(route, `Missing route for ${topic.id} ${JSON.stringify(selection)}`);
      assert.ok(route.sourceIds.length && route.sourceIds.every((id) => sourceIds.has(id)));
      outcomes.add(route.title);
      combinations += 1;
    }
    assert.ok(outcomes.size > 1);
  }
  assert.equal(combinations, expectedCombinations);
});

test('each saved DeepSeek report references only the sources and conditions on display', () => {
  const scenarioIds = new Set();
  for (const { caseId, conditions, report } of SAVED_REPORTS) {
    const topic = CASES.find(({ id }) => id === caseId);
    assert.ok(topic);
    assert.equal(Object.keys(conditions).length, topic.conditions.length);
    for (const { id, options } of topic.conditions) {
      assert.ok(options.some((option) => option.id === conditions[id]));
    }
    assert.equal(validateReport(report, topic.sources).mode, 'deepseek');
    scenarioIds.add(JSON.stringify([caseId, ...topic.conditions.map(({ id }) => conditions[id])]));
  }
  assert.equal(scenarioIds.size, expectedCombinations);
  assert.equal(SAVED_REPORTS.length, scenarioIds.size);
});
