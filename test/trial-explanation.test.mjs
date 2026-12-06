import assert from 'node:assert/strict';
import test from 'node:test';
import { CASES } from '../dist/cases.js';
import { explainTrial, routeFor, scenarioChanges, singleConditionAlternatives } from '../dist/decision.js';

test('a course-load change explains why the unchanged mentor condition now matters', () => {
  const lab = CASES.find(({ id }) => id === 'lab');
  const busy = { ...lab.defaultConditions, time: 'busy', mentor: 'unclear' };
  const clearSchedule = { ...busy, time: 'room' };
  const describe = (before, after) => explainTrial(lab, routeFor(lab, before), routeFor(lab, after), scenarioChanges(lab, before, after));

  assert.equal(describe(busy, clearSchedule), '原规则需要「课程已经吃紧」，调整后已不满足。当前按仍成立的「带教和任务还不清楚」给出建议。');
  assert.equal(describe(clearSchedule, busy), '改为「课程已经吃紧」后，满足更优先的规则。');
  assert.equal(describe(busy, { ...busy, mentor: 'guided' }), '当前仍按「课程已经吃紧」给出建议。');
  assert.equal(describe(busy, lab.defaultConditions), '原规则需要「课程已经吃紧」，调整后已不满足。当前回到默认建议。');
  assert.equal(describe({ ...lab.defaultConditions, time: 'busy' }, clearSchedule),
    '原规则需要「课程已经吃紧」，调整后已不满足。改为「带教和任务还不清楚」后，满足新规则。');
});

test('all authored single-condition explanations distinguish changed and retained predicates', () => {
  let checked = 0;
  for (const topic of CASES) {
    const scenarios = topic.conditions.reduce((rows, { id, options }) => rows.flatMap((row) =>
      options.map((option) => ({ ...row, [id]: option.id }))), [{}]);
    const allOptions = topic.conditions.flatMap(({ options }) => options);
    for (const before of scenarios) {
      const earlier = routeFor(topic, before);
      for (const { change, route: revised } of singleConditionAlternatives(topic, before)) {
        const message = explainTrial(topic, earlier, revised, [change]);
        const { from, to } = change;
        assert.ok(message);
        assert.equal(message.includes('原规则需要「' + from.label + '」'), earlier.when.includes(from.id));
        assert.equal(message.includes('改为「' + to.label + '」'), revised.when.includes(to.id));
        for (const { id, label } of allOptions.filter(({ id }) => revised.when.includes(id) && id !== to.id)) {
          assert.ok(message.includes('「' + label + '」'), `Missing retained condition ${topic.id}/${id}`);
        }
        if (earlier === revised) assert.match(message, /仍/);
        if (earlier !== revised && !revised.when.length) assert.match(message, /回到默认建议/);
        if (earlier !== revised && !earlier.when.includes(from.id)) assert.match(message, /更优先的规则/);
        checked += 1;
      }
    }
  }
  assert.equal(checked, 72);
});
