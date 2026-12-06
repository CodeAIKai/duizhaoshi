import test from 'node:test';
import assert from 'node:assert/strict';
import { CASES } from '../dist/cases.js';
import { routeFor } from '../dist/decision.js';
import { checkConditionPossibilities } from '../dist/uncertainty.js';

const lab = CASES.find(({ id }) => id === 'lab');

test('clarifying the timetable separates the possible research decisions', () => {
  const baseline = { ...lab.defaultConditions };
  const result = checkConditionPossibilities(lab, baseline, ['time', 'mentor']);
  assert.equal(result.scenarioCount, 4);
  assert.equal(result.outcomes.length, 3);
  assert.equal(result.priority.label, lab.conditions.find(({ id }) => id === 'time').label);
  assert.equal(result.priority.worst, 2);
  assert.deepEqual(result.priority.branches.map(({ outcomes }) => outcomes.length), [2, 1]);
  assert.deepEqual(baseline, lab.defaultConditions);
});

test('known barriers remain fixed even if all the other answers are unknown', () => {
  const result = checkConditionPossibilities(lab, { ...lab.defaultConditions, time: 'busy' }, ['mentor', 'goal']);
  assert.equal(result.scenarioCount, 4);
  assert.equal(result.outcomes.length, 1);
  assert.equal(result.outcomes[0].title, '先稳住课程，暂缓固定进组');
  assert.equal(result.priority, undefined);
  assert.equal(checkConditionPossibilities(lab, lab.defaultConditions, ['invalid']), null);
});

test('every set of unknown answers retains exactly the reachable routes', () => {
  let checked = 0;
  for (const topic of CASES) {
    const selections = topic.conditions.reduce((previous, { id, options }) => previous.flatMap((selection) =>
      options.map((option) => ({ ...selection, [id]: option.id }))), [{}]);
    for (const baseline of selections) {
      for (let mask = 1; mask < 2 ** topic.conditions.length; mask++) {
        const unknown = topic.conditions.filter((_, index) => mask & (1 << index));
        const ids = unknown.map(({ id }) => id);
        const reachable = selections.filter((selection) => topic.conditions.every(({ id }) => ids.includes(id) || selection[id] === baseline[id]));
        const outcomes = new Set(reachable.map((selection) => routeFor(topic, selection)));
        const analysis = checkConditionPossibilities(topic, baseline, ids);
        assert.equal(analysis.scenarioCount, reachable.length);
        assert.deepEqual(new Set(analysis.outcomes), outcomes);
        if (analysis.priority) {
          const worst = (condition) => Math.max(...condition.options.map((option) => new Set(reachable
            .filter((selection) => selection[condition.id] === option.id)
            .map((selection) => routeFor(topic, selection))).size));
          assert.equal(analysis.priority.worst, Math.min(...unknown.map(worst)));
        }
        checked++;
      }
    }
  }
  assert.equal(checked, 168);
});
