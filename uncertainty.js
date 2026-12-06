import { routeFor } from './decision.js';

export function checkConditionPossibilities(topic, selection, unknownIds) {
  const unknown = topic.conditions.filter(({ id }) => unknownIds.includes(id));
  if (!unknown.length) return null;

  const completions = unknown.reduce((answers, { id, options }) => answers.flatMap((answer) =>
    options.map(({ id: optionId }) => ({ ...answer, [id]: optionId }))), [selection]);
  const scenarios = completions.map((answer) => ({ answer, route: routeFor(topic, answer) }));
  const distinctRoutes = (entries) => [...new Set(entries.map(({ route }) => route))];
  const outcomes = distinctRoutes(scenarios);

  const questions = unknown.map(({ id, label, options }) => {
    const branches = options.map((option) => ({
      option,
      outcomes: distinctRoutes(scenarios.filter(({ answer }) => answer[id] === option.id)),
    }));
    const counts = branches.map((branch) => branch.outcomes.length);
    return { label, branches, worst: Math.max(...counts), total: counts.reduce((sum, count) => sum + count, 0) };
  });
  questions.sort((a, b) => a.worst - b.worst || a.total - b.total);
  const priority = questions.find(({ branches }) => branches.some((branch) => branch.outcomes.length < outcomes.length));
  return { scenarioCount: scenarios.length, outcomes, priority };
}

function element(tag, text) {
  const item = document.createElement(tag);
  item.textContent = text;
  return item;
}

function outcomeList(outcomes) {
  const list = document.createElement('ul');
  for (const route of outcomes) list.append(element('li', route.title));
  return list;
}

export function connectUncertainty(dialog) {
  const body = dialog.querySelector('.uncertainty-body');
  const fields = dialog.querySelector('#uncertainty-fields');
  const output = dialog.querySelector('#uncertainty-result');
  let topic;
  let selection;

  function render() {
    const unknown = Array.from(fields.querySelectorAll('input:checked'), (input) => input.value);
    output.replaceChildren();
    const model = checkConditionPossibilities(topic, selection, unknown);
    if (!model) return;
    const { scenarioCount, outcomes, priority } = model;
    const count = element('p', `${scenarioCount} 种条件组合 · ${outcomes.length} 种建议`);
    count.className = 'uncertainty-count';
    output.append(count);

    if (outcomes.length === 1) {
      const choice = outcomes[0];
      output.append(element('h3', '待核实条件怎么填，建议都一样'), element('p', choice.title),
        element('p', choice.nextStep));
      return;
    }
    if (!priority) {
      output.append(element('h3', '这些条件需要一起核实'), element('p', '单独确认一项，仍可能出现全部建议。'),
        outcomeList(outcomes));
      return;
    }

    const summary = priority.worst < outcomes.length
      ? `得到答案后，最多剩 ${priority.worst} 种建议。` : '其中一种答案可以缩小建议范围。';
    output.append(element('h3', `先核实「${priority.label}」`), element('p', summary));
    const branches = document.createElement('div');
    branches.className = 'uncertainty-branches';
    for (const { option, outcomes: remaining } of priority.branches) {
      const branch = document.createElement('section');
      branch.append(element('h4', option.label), outcomeList(remaining));
      branches.append(branch);
    }
    output.append(branches);
  }

  fields.addEventListener('change', render);
  return function openUncertainty(current, selected, marked = []) {
    topic = current;
    selection = selected;
    const options = topic.conditions.map(({ id, label, options }) => {
      const field = document.createElement('label');
      const box = document.createElement('input');
      box.type = 'checkbox';
      box.value = id;
      box.checked = marked.includes(id);
      const details = document.createElement('span');
      details.append(element('strong', label), element('small', '当前选择 · ' + options.find((option) => option.id === selection[id]).label));
      field.append(box, details);
      return field;
    });
    fields.replaceChildren(...options);
    render();
    dialog.showModal();
    dialog.scrollTop = 0;
    body.scrollTop = 0;
  };
}
