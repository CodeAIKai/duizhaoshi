import { evidenceChanges, routeFor, singleConditionAlternatives } from './decision.js';

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function drawImpactOverview(overview, topic, selection, openTrial) {
  const current = routeFor(topic, selection);
  const alternatives = singleConditionAlternatives(topic, selection);
  overview.hidden = !alternatives.length;
  if (!alternatives.length) return;

  const changed = alternatives.filter(({ changesAdvice }) => changesAdvice).length;
  overview.querySelector('.impact-count').textContent = alternatives.length + ' 项可试 · ' + changed + ' 项改变建议';
  const decidingLabels = topic.conditions.flatMap(({ options }) => options
    .filter(({ id }) => current.when.includes(id)).map(({ label }) => '「' + label + '」'));
  const sameReason = decidingLabels.length
    ? decidingLabels.join('、') + '仍成立，继续适用当前建议。'
    : '改动后仍对应当前这条建议。';

  const cards = alternatives.map(({ change, route, changesAdvice }) => {
    const card = element('li', 'impact-card');
    const heading = element('div', 'impact-card-heading');
    const status = element('span', 'impact-status' + (changesAdvice ? ' impact-status-changed' : ''),
      changesAdvice ? '建议变化' : '建议保持');
    heading.append(element('h3', '', '改为' + change.to.label), status);
    const consequence = element('p', 'impact-consequence', changesAdvice ? route.title : sameReason);
    const { added, retired, retained } = evidenceChanges(current, route);
    const evidence = element('p', 'impact-evidence',
      '引用：新增 ' + added.length + ' · 保留 ' + retained.length + ' · 移出 ' + retired.length);
    const button = element('button', 'impact-open', '并排对照');
    button.type = 'button';
    button.setAttribute('aria-haspopup', 'dialog');
    button.setAttribute('aria-label', '并排对照：改为' + change.to.label);
    button.addEventListener('click', () => openTrial(change.to.id));
    const footer = element('div', 'impact-card-footer');
    footer.append(evidence, button);
    card.append(heading, consequence, footer);
    return card;
  });
  overview.querySelector('.impact-cards').replaceChildren(...cards);
}
