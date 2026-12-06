import { CASES } from './cases.js';
import { evidenceChanges, explainTrial, fixedConditionLabels, routeFor, scenarioChanges, singleConditionAlternatives } from './decision.js';
import { connectCommuteCalculator } from './commute.js';
import { drawImpactOverview } from './overview.js';
import { connectUncertainty } from './uncertainty.js';

const byId = (id) => document.getElementById(id);
const stanceLabel = {
  for: '倾向尝试',
  against: '倾向暂缓',
  conditional: '视条件而定',
};
const allowedHost = (host, domain) => host === domain || host.endsWith('.' + domain);

let current;
let conditions = {};
let pinned = new Set();
let reportAbort;
let searchAbort;
let activeResult;
let lastScenarioChange;
let trial;
let savedReportsRequest;
let capabilities = { deepseek: false, zhihu: false };

function node(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function scenarioFromAddress() {
  const parameters = new URLSearchParams(location.search);
  const requested = parameters.get('case');
  const matched = CASES.find(({ id }) => id === requested);
  const topic = matched || CASES[0];
  const selection = { ...topic.defaultConditions };
  if (requested && !matched) return { topic, selection, unknown: [] };
  for (const { id, options } of topic.conditions) {
    const option = parameters.get(id);
    if (options.some((entry) => entry.id === option)) selection[id] = option;
  }
  const marked = parameters.get('check')?.split(',') || [];
  const unknown = topic.conditions.map(({ id }) => id).filter((id) => marked.includes(id));
  return { topic, selection, trialOption: parameters.get('trial') || undefined, unknown };
}

function scenarioAddress(topic, selection, url) {
  url.searchParams.delete('trial');
  url.searchParams.delete('check');
  for (const topic of CASES) for (const { id } of topic.conditions) url.searchParams.delete(id);
  const changed = scenarioChanges(topic, topic.defaultConditions, selection);
  if (topic === CASES[0] && !changed.length) url.searchParams.delete('case');
  else url.searchParams.set('case', topic.id);
  for (const { id, to } of changed) url.searchParams.set(id, to.id);
  return url;
}

function saveScenarioAddress() {
  if (location.protocol === 'file:') return;
  const url = scenarioAddress(current, conditions, new URL(location.href));
  if (url.hash.startsWith('#source-') && !document.getElementById(url.hash.slice(1))) url.hash = '';
  if (url.href !== location.href) history.replaceState(null, '', url);
}

function sourceLink(source, label, url = source.url) {
  const target = new URL(url);
  if (target.protocol !== 'https:' || target.port || target.username || target.password ||
      !['zhihu.com', 'ustc.edu.cn', 'cuhk.edu.cn', 'muhn.edu.cn'].some((domain) => allowedHost(target.hostname, domain))) {
    return node('span', 'source-author', '原文链接不可用');
  }
  const action = target.pathname.startsWith('/roundtable/') ? '打开圆桌' : '打开原文';
  const link = node('a', 'source-link', label || action);
  link.href = target.href;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.setAttribute('aria-label', (label || action) + '：' + (source.originalTitle || source.title));
  return link;
}

function citationLinks(ids, sources, prefix) {
  const entries = ids.map((id) => sources.find((source) => source.id === id)).filter(Boolean);
  return entries.map((source) => {
    const index = sources.findIndex((entry) => entry.id === source.id) + 1;
    const link = node('a', 'cite', '[' + index + '] ' + source.title);
    link.href = '#' + prefix + source.id;
    return link;
  });
}

function drawTopics() {
  const tabs = CASES.map((topic) => {
    const tab = node('button', 'topic', topic.category);
    tab.type = 'button';
    tab.dataset.case = topic.id;
    tab.setAttribute('aria-pressed', String(topic === current));
    tab.addEventListener('click', () => {
      if (topic !== current) selectTopic(topic);
    });
    return tab;
  });
  byId('topics').replaceChildren(...tabs);
}

function drawConditions() {
  const controls = current.conditions.map(({ id, label, options }) => {
    const field = node('fieldset', 'condition');
    field.append(node('legend', '', label));
    for (const option of options) {
      const wrapper = node('label', 'option');
      const input = node('input');
      input.name = id;
      input.value = option.id;
      input.type = 'radio';
      input.checked = conditions[id] === option.id;
      input.addEventListener('change', () => updateConditions({ ...conditions, [id]: option.id }));
      wrapper.append(input, node('span', '', option.label));
      field.append(wrapper);
    }
    return field;
  });
  byId('conditions').replaceChildren(...controls);
}

function drawVerdict(previous, oldSelection) {
  const route = routeFor(current, conditions);
  activeResult = route;
  drawImpactOverview(byId('impact-overview'), current, conditions, (targetOption) => openTrial(false, targetOption));
  byId('verdict-title').textContent = route.title;
  byId('verdict-summary').textContent = route.summary;
  byId('verdict-citations').replaceChildren(...citationLinks(route.sourceIds, current.sources, 'source-'));
  byId('next-step').replaceChildren(node('strong', '', '下一步'), node('span', '', route.nextStep));
  byId('caution').textContent = route.caution;
  byId('boundary').open = false;
  const change = byId('change');
  const changeText = byId('change-text');
  const mobileFeedback = byId('mobile-feedback');
  if (!previous || !oldSelection) {
    change.hidden = true;
    changeText.replaceChildren();
    mobileFeedback.hidden = true;
    return;
  }
  const changes = scenarioChanges(current, oldSelection, conditions);
  const latest = changes.length === 1 && changes[0];
  const revised = latest ? latest.to.label : '';
  const label = latest ? '只改一项 · ' + revised : '已调整 ' + changes.length + ' 项条件';
  change.hidden = false;
  changeText.replaceChildren(
    node('strong', '', label),
    node('span', '', previous.title === route.title ? '建议仍为「' + route.title + '」。' : '建议从「' + previous.title + '」改为「' + route.title + '」。'),
  );
  if (previous.title !== route.title) {
    const { added } = evidenceChanges(previous, route);
    if (added.length) {
      const evidence = node('span', 'change-evidence');
      evidence.append(node('strong', '', '新增引用'), ...citationLinks(added, current.sources, 'source-'));
      changeText.append(evidence);
    }
  }
  mobileFeedback.hidden = false;
  mobileFeedback.replaceChildren(node('strong', '', previous.title === route.title ? '建议仍为' : '建议已更新'),
    node('span', '', route.title), node('span', 'mobile-feedback-action', '查看建议'));
  change.classList.remove('reveal');
  requestAnimationFrame(() => change.classList.add('reveal'));
}

function pinSource(id) {
  if (pinned.has(id)) pinned.delete(id);
  else if (pinned.size < 2) pinned.add(id);
  updateCompare();
}

function sourceCard(source, { index, featured = false, prefix = '', selectable = false, explainFit = false } = {}) {
  const article = node('article', 'source-card' + (featured ? ' featured' : ''));
  if (prefix) article.id = prefix + source.id;
  const meta = node('div', 'card-meta');
  const descriptor = stanceLabel[source.stance] || '知乎搜索结果';
  meta.append(node('span', 'pill ' + (stanceLabel[source.stance] ? source.stance : ''), descriptor));
  if (featured) meta.append(node('span', 'pill featured-label', '本建议引用'));
  const title = (index === undefined ? '' : '[' + index + '] ') + source.title;
  article.append(meta, node('h3', '', title), node('p', 'source-author', source.author),
    node('p', 'source-summary', source.summary || source.text));
  if (source.scope) {
    const scope = node('p', 'source-scope');
    scope.append(node('strong', '', '适用边界'), document.createTextNode(source.scope));
    article.append(scope);
  }
  if (explainFit) {
    const matching = current.conditions.flatMap(({ id, options }) => options.filter((option) =>
      conditions[id] === option.id && source.applies.includes(option.id)));
    const fit = node('div', 'source-fit');
    fit.append(node('strong', '', '与你相近的条件'));
    if (matching.length) fit.append(...matching.map(({ label }) => node('span', 'fit-chip', label)));
    else fit.append(node('span', 'fit-empty', '可用来理解另一种取舍'));
    article.append(fit);
  }
  const foot = node('div', 'source-foot');
  const links = node('div', 'source-links');
  links.append(sourceLink(source));
  if (source.reprintUrl) links.append(sourceLink(source, '高校转载', source.reprintUrl));
  foot.append(links);
  if (selectable) {
    const button = node('button', 'pin');
    button.type = 'button';
    button.dataset.pin = source.id;
    button.addEventListener('click', () => pinSource(source.id));
    const launch = node('button', 'inline-compare', '并排对照这两条');
    launch.type = 'button';
    launch.setAttribute('aria-haspopup', 'dialog');
    launch.hidden = true;
    launch.addEventListener('click', openCompare);
    foot.append(button, launch);
  }
  article.append(foot);
  return article;
}

function updateCompare() {
  const latest = [...pinned].at(-1);
  for (const button of byId('sources').querySelectorAll('[data-pin]')) {
    const selected = pinned.has(button.dataset.pin);
    const source = current.sources.find(({ id }) => id === button.dataset.pin);
    button.textContent = selected ? '已加入对照' : '加入对照';
    button.setAttribute('aria-pressed', String(selected));
    button.setAttribute('aria-label', (selected ? '移出对照：' : '加入对照：') + source.title);
    button.disabled = pinned.size === 2 && !selected;
    button.parentElement.querySelector('.inline-compare').hidden = pinned.size !== 2 || latest !== source.id;
    button.closest('article').classList.toggle('pinned', selected);
  }
  byId('compare-action').textContent = pinned.size ? '并排对照' : '对照这组分歧';
  byId('compare-count').hidden = pinned.size === 0;
  byId('compare-count').textContent = pinned.size + '/2';
}

function contrastFor(source) {
  const oppositeStance = { for: 'against', against: 'for', conditional: 'against' }[source.stance];
  const differences = current.sources.filter((other) => other.stance === oppositeStance && other !== source);
  return differences.find((other) => {
    const url = new URL(other.url);
    return allowedHost(url.hostname, 'zhihu.com') && !url.pathname.startsWith('/roundtable/');
  }) || differences[0] || current.sources.find((other) => other !== source);
}

function drawSources() {
  const featured = new Set(activeResult.sourceIds);
  const lead = current.sources.find(({ id }) => id === activeResult.sourceIds[0]);
  const openingPair = [lead, contrastFor(lead)];
  const remaining = current.sources.filter((source) => !openingPair.includes(source));
  remaining.sort((a, b) => Number(featured.has(b.id)) - Number(featured.has(a.id)));
  const sorted = [...openingPair, ...remaining];
  byId('source-count').textContent = current.sources.length + ' 条来源 · 观点与适用边界';
  byId('sources').replaceChildren(...sorted.map((source) => sourceCard(source, {
    index: current.sources.indexOf(source) + 1,
    featured: featured.has(source.id),
    prefix: 'source-',
    selectable: true,
  })));
  updateCompare();
}

function updateControlState() {
  const isDefault = current.conditions.every(({ id }) => conditions[id] === current.defaultConditions[id]);
  byId('reset').disabled = isDefault;
  const alternative = current.presets?.find(({ conditions: preset }) =>
    current.conditions.some(({ id }) => conditions[id] !== preset[id]));
  const button = byId('preset');
  button.hidden = !alternative;
  if (alternative) {
    button.textContent = '试试另一种情况';
    button.title = alternative.label;
    button.onclick = () => updateConditions({ ...alternative.conditions });
  }
  for (const input of byId('conditions').querySelectorAll('input')) {
    input.checked = conditions[input.name] === input.value;
  }
}

function clearReport() {
  reportAbort?.abort();
  reportAbort = undefined;
  byId('ai-panel').classList.remove('busy');
  byId('ai-panel').hidden = true;
  byId('ai-button').disabled = false;
  byId('ai-button').setAttribute('aria-expanded', 'false');
}

function updateConditions(next, { syncAddress = true } = {}) {
  if (current.conditions.every(({ id }) => next[id] === conditions[id])) return;
  const previous = activeResult;
  const oldSelection = conditions;
  conditions = next;
  lastScenarioChange = { before: oldSelection, after: next };
  clearReport();
  updateControlState();
  drawVerdict(previous, oldSelection);
  drawSources();
  if (syncAddress) saveScenarioAddress();
}

function selectTopic(topic, selection = topic.defaultConditions, { syncAddress = true } = {}) {
  clearReport();
  clearSearch();
  current = topic;
  conditions = { ...selection };
  lastScenarioChange = undefined;
  trial = undefined;
  pinned = new Set();
  byId('topic-title').textContent = topic.title;
  byId('topic-description').textContent = topic.description;
  byId('commute-open').hidden = topic.id !== 'bay-commute';
  if (!byId('topics').hasChildNodes()) drawTopics();
  for (const tab of byId('topics').querySelectorAll('[data-case]')) {
    tab.setAttribute('aria-pressed', String(tab.dataset.case === topic.id));
  }
  drawConditions();
  updateControlState();
  drawVerdict();
  drawSources();
  if (syncAddress) saveScenarioAddress();
}

function trialOutcome(label, route, featured) {
  const result = node('section', 'trial-outcome' + (featured ? ' current-outcome' : ''));
  result.append(node('p', 'trial-label', label), node('h3', '', route.title));
  const next = node('p', 'trial-next', route.nextStep);
  result.append(next);
  return result;
}

function trialEvidence(label, ids, tone, relatedOptions = []) {
  const row = node('div', 'trial-evidence ' + tone);
  row.append(node('strong', '', label));
  const list = node('ul');
  for (const id of ids) {
    const source = current.sources.find((entry) => entry.id === id);
    const item = node('li');
    const details = node('details', 'trial-reference');
    const attribution = node('summary');
    attribution.append(node('span', 'trial-reference-title', source.title));
    const metadata = node('span', 'trial-reference-meta');
    metadata.append(node('span', '', source.citationContext || source.author));
    details.append(attribution);
    const matched = relatedOptions.filter(({ id: optionId }) => source.applies.includes(optionId));
    if (matched.length) {
      const context = matched.map(({ label: optionLabel }) => '「' + optionLabel + '」').join('、');
      metadata.append(node('span', 'trial-evidence-fit', '对应' + context));
    }
    attribution.append(metadata);
    const excerpt = node('div', 'trial-excerpt');
    const scope = node('p', 'trial-scope');
    scope.append(node('strong', '', '适用边界'), document.createTextNode(source.scope));
    const links = node('div', 'source-links');
    links.append(sourceLink(source));
    if (source.reprintUrl) links.append(sourceLink(source, '高校转载', source.reprintUrl));
    excerpt.append(node('p', 'source-author', source.author), node('p', '', source.summary), scope, links);
    details.append(excerpt);
    item.append(details);
    list.append(item);
  }
  row.append(list);
  return row;
}

function loadSavedReports() {
  savedReportsRequest ??= import('./saved-reports.js').then(({ SAVED_REPORTS }) => SAVED_REPORTS).catch(() => []);
  return savedReportsRequest;
}

function savedReportFor(reports, topic, selection) {
  const report = reports.find(({ caseId, conditions: recorded }) => caseId === topic.id &&
    topic.conditions.every(({ id }) => selection[id] === recorded[id]))?.report;
  if (!report) return undefined;
  return [...report.claims, report.counterpoint].every(({ sourceIds }) =>
    sourceIds.every((id) => topic.sources.some((source) => source.id === id))) ? report : undefined;
}

function trialReportExcerpts(topic, beforeReport, afterReport, earlier, revised, delta) {
  const grid = node('div', 'trial-ai-notes');
  const notes = [
    ['改变前', beforeReport, delta.retired.length ? delta.retired : earlier.sourceIds],
    ['改变后', afterReport, delta.added.length ? delta.added : revised.sourceIds],
  ];
  for (const [label, report, focusIds] of notes) {
    const claim = report.claims.find(({ sourceIds }) => sourceIds.some((id) => focusIds.includes(id))) || report.claims[0];
    const side = node('section', 'trial-ai-side');
    side.append(node('p', 'trial-label', label), node('p', '', claim.text));
    const links = node('div', 'trial-ai-links');
    for (const id of claim.sourceIds) {
      const source = topic.sources.find((entry) => entry.id === id);
      links.append(sourceLink(source, source.title));
    }
    side.append(links);
    grid.append(side);
  }
  return [grid, node('p', 'trial-ai-caption', '两段内容分别摘自对应情景的已保存解读。')];
}

function trialExplanation(topic, before, after, earlier, revised, delta) {
  const details = node('details', 'trial-explanation');
  const content = node('div');
  details.append(node('summary', '', '看 DeepSeek 如何解释这次比较'), content);
  details.addEventListener('toggle', async () => {
    if (!details.open || content.hasChildNodes()) return;
    content.append(node('p', 'trial-ai-caption', '正在读取两个情景的解读…'));
    const reports = await loadSavedReports();
    const beforeReport = savedReportFor(reports, topic, before);
    const afterReport = savedReportFor(reports, topic, after);
    const excerpts = beforeReport && afterReport
      ? trialReportExcerpts(topic, beforeReport, afterReport, earlier, revised, delta)
      : [node('p', 'trial-ai-caption', '暂时读不到两份解读。可以继续核对上方的引用。')];
    content.replaceChildren(...excerpts);
  });
  return details;
}

function drawTrial() {
  const { before, after, alternatives } = trial;
  const earlier = routeFor(current, before);
  const revised = routeFor(current, after);
  const changed = scenarioChanges(current, before, after);
  const delta = evidenceChanges(earlier, revised);
  const { added, retired, retained } = delta;
  const options = alternatives.map(({ selection, change, changesAdvice }) => {
    const tab = node('button', 'trial-option', change.to.label);
    tab.type = 'button';
    tab.setAttribute('aria-pressed', String(selection === after));
    tab.append(node('span', 'trial-option-badge', changesAdvice ? '建议变化' : '建议保持'));
    tab.addEventListener('click', () => {
      trial = { ...trial, after: selection };
      drawTrial();
      byId('trial-options').querySelector('[aria-pressed="true"]').focus();
    });
    return tab;
  });
  byId('trial-options').hidden = options.length === 0;
  byId('trial-options').replaceChildren(...options);

  const impacts = node('div', 'trial-impacts');
  for (const { from, to } of changed) {
    const impact = node('p', 'trial-impact');
    impact.append(node('span', '', from.label), node('span', 'trial-swap', '改成'), node('strong', '', to.label));
    impacts.append(impact);
  }
  const fixedConditions = fixedConditionLabels(current, before, after);
  if (fixedConditions.length) {
    const fixed = node('div', 'trial-fixed');
    fixed.append(node('span', '', '保持不变'), ...fixedConditions.map((label) => node('span', 'fit-chip', label)));
    impacts.append(fixed);
  }
  const status = node('p', 'trial-status' + (earlier === revised ? ' unchanged' : ''), earlier === revised ? '建议保持' : '建议变化');
  impacts.append(node('p', 'trial-reason', explainTrial(current, earlier, revised, changed)));
  const results = node('div', 'trial-outcomes');
  results.append(trialOutcome('改变前', earlier, false), trialOutcome('改变后', revised, true));
  const actions = [];
  if (current.id === 'bay-commute') {
    const calculator = node('button', 'compare-open trial-commute', '用我的通勤时间试算');
    calculator.type = 'button';
    calculator.setAttribute('aria-haspopup', 'dialog');
    calculator.addEventListener('click', openCommute);
    actions.push(calculator);
  }
  const sources = node('div', 'trial-sources');
  if (added.length) sources.append(trialEvidence('新增引用', added, 'evidence-added', changed.map(({ to }) => to)));
  if (retired.length) sources.append(trialEvidence('移出本次建议', retired, 'evidence-retired', changed.map(({ from }) => from)));
  if (retained.length) sources.append(trialEvidence('继续引用', retained, 'evidence-retained'));
  const boundary = node('p', 'trial-boundary');
  boundary.append(node('strong', '', '还要核实'), node('span', '', revised.caution));
  const explanation = trialExplanation(current, before, after, earlier, revised, delta);
  byId('trial-results').replaceChildren(status, impacts, results, ...actions, sources, explanation, boundary);
  byId('trial-copy-status').textContent = '';
  byId('trial-copy-fallback').hidden = true;
}

function openTrial(review, targetOption, returnFocus) {
  const alternatives = review ? [] : singleConditionAlternatives(current, conditions);
  const chosen = targetOption ? alternatives.find(({ change }) => change.to.id === targetOption) : alternatives[0];
  if (review ? !lastScenarioChange : !chosen) return false;
  trial = review ? { ...lastScenarioChange, alternatives } : { before: conditions, after: chosen.selection, alternatives };
  const [titleStart, titleEnd] = review ? ['建议、行动和引用', '怎么变了？'] : ['只改一项，', '建议会变吗？'];
  byId('trial-title').replaceChildren(titleStart, node('wbr'), titleEnd);
  byId('trial-apply').hidden = review;
  drawTrial();
  const dialog = byId('trial');
  if (returnFocus) returnFocus.focus({ preventScroll: true });
  dialog.showModal();
  dialog.scrollTop = 0;
  byId('trial-body').scrollTop = 0;
  return true;
}

async function copyTrial() {
  const comparison = trial;
  const { before, after } = comparison;
  const earlier = routeFor(current, before);
  const revised = routeFor(current, after);
  const changed = scenarioChanges(current, before, after);
  const fixed = fixedConditionLabels(current, before, after);
  const routes = [['改变前', earlier], ['改变后', revised]];
  const links = routes.flatMap(([label, route]) => route.sourceIds.map((id) => {
    const { originalTitle, title, url } = current.sources.find((entry) => entry.id === id);
    return label + '依据：' + (originalTitle || title) + ' ' + url;
  }));
  const address = (selection, targetOption) => {
    const base = location.protocol === 'file:' ? document.querySelector('link[rel="canonical"]').href : location.origin + location.pathname;
    const url = scenarioAddress(current, selection, new URL(base));
    if (targetOption) url.searchParams.set('trial', targetOption);
    return url.href;
  };
  const message = [
    '对照室 · ' + current.title,
    ...changed.map(({ from, to }) => '条件变化：' + from.label + ' → ' + to.label),
    ...(fixed.length ? ['保持不变：' + fixed.join('、')] : []),
    '改变前：' + earlier.title,
    '改变后：' + revised.title,
    '下一步：' + revised.nextStep,
    '还要核实：' + revised.caution,
    ...links,
    ...(changed.length === 1 ? ['打开本次对照：' + address(before, changed[0].to.id)] : []),
    '复现改变前：' + address(before),
    '复现改变后：' + address(after),
  ].join('\n');
  let copied;
  try {
    await navigator.clipboard.writeText(message);
    copied = true;
  } catch {
    copied = false;
  }
  if (trial !== comparison || !byId('trial').open) return;
  if (copied) {
    byId('trial-copy-status').textContent = '已复制';
    return;
  }
  byId('trial-copy-fallback').hidden = false;
  byId('trial-copy-status').textContent = '可选中摘要复制';
  const field = byId('trial-copy-text');
  field.value = message;
  field.focus();
  field.select();
  field.scrollIntoView({ block: 'nearest' });
}

function openCompare() {
  const pair = [...pinned].map((id) => current.sources.find((source) => source.id === id));
  if (!pair.length) pair.push(current.sources.find(({ id }) => id === activeResult.sourceIds[0]));
  if (pair.length < 2) pair.push(contrastFor(pair[0]));
  const featured = activeResult.sourceIds;
  byId('compare-cards').replaceChildren(...pair.map((source) => sourceCard(source, {
    featured: featured.includes(source.id), explainFit: true,
  })));
  const left = activeResult.sourceIds.includes(pair[0].id);
  const right = activeResult.sourceIds.includes(pair[1].id);
  const note = left === right
    ? left ? '当前建议同时参考了这两条经验。试着调整一个条件，看看引用是否变化。' : '当前建议没有引用这两条经验。对照它们的适用边界，再试试改变一个条件。'
    : '当前条件下，建议优先引用「' + pair[left ? 0 : 1].title + '」。另一条经验提示在哪些情况下需要重新考虑。';
  byId('compare-note').textContent = note;
  const dialog = byId('compare');
  dialog.showModal();
  dialog.scrollTop = 0;
  dialog.querySelector('.compare-body').scrollTop = 0;
}

function openCommute() {
  byId('commute').showModal();
}

async function requestAnalysis(body, signal) {
  const response = await fetch('./api/analyze', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal,
  });
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) {
    throw new Error(data?.error?.message || '实时服务未连接。');
  }
  return data;
}

async function checkCapabilities() {
  if (location.protocol === 'file:') return;
  try {
    const response = await fetch('./api/status', { signal: AbortSignal.timeout(1800) });
    if (!response.ok) return;
    const status = await response.json();
    capabilities = { deepseek: status.deepseek === true, zhihu: status.zhihu === true };
    if (capabilities.deepseek) byId('ai-action').textContent = '生成 AI 解读';
    if (capabilities.deepseek && capabilities.zhihu) {
      byId('search-description').textContent = '从知乎搜索相关讨论，再按来源整理线索。';
      byId('search-submit').textContent = '搜索知乎观点';
    }
  } catch {
    // The editorial scenarios and reports also work on a static deployment.
  }
}

function drawReport(report, sources, prefix) {
  const copy = node('div', 'ai-copy');
  copy.append(node('h3', '', report.title), node('p', '', report.summary));
  if (report.claims?.length) {
    const list = node('ol');
    for (const claim of report.claims) {
      const item = node('li', '', claim.text);
      const links = node('div', 'inline-citations');
      links.append(...citationLinks(claim.sourceIds, sources, prefix));
      item.append(links);
      list.append(item);
    }
    copy.append(list);
  }
  if (report.counterpoint) {
    copy.append(node('h3', '', '值得留意的反例'), node('p', '', report.counterpoint.text));
    const links = node('div', 'inline-citations');
    links.append(...citationLinks(report.counterpoint.sourceIds, sources, prefix));
    copy.append(links);
  }
  if (report.nextSteps?.length) {
    copy.append(node('h3', '', '可以验证的下一步'));
    const list = node('ul');
    list.append(...report.nextSteps.map((step) => node('li', '', step)));
    copy.append(list);
  }
  return copy;
}

async function openReport() {
  clearReport();
  const topic = current;
  const selection = conditions;
  const showSaved = (saved) => {
    byId('ai-mode').textContent = 'DeepSeek 已保存';
    byId('ai-body').replaceChildren(
      node('p', 'service-message', '这份解读由 DeepSeek 为当前条件预先生成。'),
      drawReport(saved, topic.sources, 'source-'),
    );
  };
  const section = byId('ai-panel');
  section.hidden = false;
  byId('ai-button').setAttribute('aria-expanded', 'true');
  const controller = new AbortController();
  reportAbort = controller;
  section.classList.add('busy');
  byId('ai-mode').textContent = '正在整理';
  byId('ai-body').replaceChildren(node('p', 'service-message', '正在核对当前条件和可引用的观点…'));
  byId('ai-title').focus({ preventScroll: true });
  byId('ai-button').disabled = true;
  section.scrollIntoView({ block: 'nearest' });
  try {
    if (capabilities.deepseek) {
      const report = await requestAnalysis({ caseId: topic.id, conditions: selection }, controller.signal);
      if (reportAbort !== controller) return;
      byId('ai-mode').textContent = report.mode === 'deepseek' ? 'DeepSeek 实时' : '证据回读';
      byId('ai-body').replaceChildren(drawReport(report, topic.sources, 'source-'));
    } else {
      const saved = savedReportFor(await loadSavedReports(), topic, selection);
      if (reportAbort !== controller) return;
      if (!saved) throw new Error('暂时读不到保存的解读。');
      showSaved(saved);
    }
  } catch (error) {
    const saved = savedReportFor(await loadSavedReports(), topic, selection);
    if (reportAbort !== controller) return;
    if (saved) {
      showSaved(saved);
      return;
    }
    const counterexample = topic.sources.find((source) => !activeResult.sourceIds.includes(source.id));
    const guidance = node('div', 'ai-copy');
    guidance.append(node('p', 'service-message', error.message + ' 你仍可以查看已整理的引用和反面条件。'));
    if (counterexample) {
      guidance.append(node('h3', '', '从一条不同的经验继续'));
      guidance.append(node('p', '', counterexample.scope));
      const links = node('div', 'inline-citations');
      links.append(...citationLinks([counterexample.id], topic.sources, 'source-'));
      guidance.append(links);
    }
    byId('ai-mode').textContent = '本地证据回读';
    byId('ai-body').replaceChildren(guidance);
  } finally {
    if (reportAbort === controller) {
      reportAbort = undefined;
      section.classList.remove('busy');
      byId('ai-button').disabled = false;
    }
  }
}

function clearSearch() {
  searchAbort?.abort();
  searchAbort = undefined;
  byId('search-results').hidden = true;
  byId('workspace').hidden = false;
}

function showSearchLinks(query, message) {
  const link = node('a', 'source-link', '在知乎中搜索此问题');
  const url = new URL('https://www.zhihu.com/search');
  url.searchParams.set('type', 'content');
  url.searchParams.set('q', query);
  link.href = url.href;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  const related = CASES.find(({ searchTerms }) => searchTerms.some((term) => query.toLowerCase().includes(term.toLowerCase())));
  const feedback = byId('search-feedback');
  feedback.replaceChildren();
  if (message) feedback.append(node('p', 'search-note', message));
  if (related) {
    const suggestion = node('button', 'quiet-button search-suggestion', '打开相关议题 · ' + related.category);
    suggestion.type = 'button';
    suggestion.addEventListener('click', () => {
      byId('search').close();
      selectTopic(related);
      byId('topic-title').focus();
    });
    feedback.append(suggestion);
  } else if (!message) {
    feedback.append(node('p', 'search-note', '精选议题中没有匹配项。'));
  }
  feedback.append(link);
}

async function submitSearch(event) {
  event.preventDefault();
  const query = byId('query').value.trim().replace(/\s+/gu, ' ');
  const length = [...query].length;
  if (!length || length > 120) {
    byId('search-feedback').textContent = '请输入关键词或 120 个字以内的问题。';
    return;
  }
  if (!capabilities.deepseek || !capabilities.zhihu) {
    showSearchLinks(query);
    return;
  }
  if (length < 4) {
    showSearchLinks(query, '输入至少 4 个字，可以在工作台检索知乎讨论。');
    return;
  }
  searchAbort?.abort();
  const controller = new AbortController();
  searchAbort = controller;
  const form = byId('search-form');
  const submit = form.querySelector('[type="submit"]');
  submit.disabled = true;
  byId('search-feedback').textContent = '正在检索知乎并整理相关观点…';
  try {
    const report = await requestAnalysis({ query }, controller.signal);
    if (searchAbort !== controller) return;
    byId('search').close();
    byId('search-feedback').replaceChildren();
    byId('search-result-title').textContent = query;
    byId('workspace').hidden = true;
    byId('search-results').hidden = false;
    byId('live-result').replaceChildren(node('p', 'overline', report.mode === 'deepseek' ? 'DeepSeek 实时解读' : '知乎搜索摘要'),
      drawReport(report, report.sources, 'live-'));
    byId('live-sources').replaceChildren(...report.sources.map((source, index) =>
      sourceCard(source, { index: index + 1, prefix: 'live-' })));
    byId('search-result-title').focus();
  } catch (error) {
    if (searchAbort !== controller) return;
    showSearchLinks(query, error.message);
  } finally {
    if (searchAbort === controller) {
      searchAbort = undefined;
      submit.disabled = false;
    }
  }
}

byId('reset').addEventListener('click', () => updateConditions({ ...current.defaultConditions }));
byId('mobile-feedback').addEventListener('click', () => byId('verdict-title').focus({ preventScroll: true }));
for (const body of document.querySelectorAll('.trial-body, .compare-body, .uncertainty-body')) {
  body.addEventListener('focusin', ({ currentTarget, target }) => {
    if (target !== currentTarget && target.matches(':focus-visible')) target.scrollIntoView({ block: 'nearest' });
  });
}
byId('trial-open').addEventListener('click', () => openTrial(false));
byId('change-review').addEventListener('click', () => openTrial(true));
byId('trial-apply').addEventListener('click', () => {
  byId('trial').close();
  updateConditions(trial.after);
  byId('verdict-title').focus({ preventScroll: true });
  byId('verdict-title').scrollIntoView({ block: 'nearest' });
});
byId('trial-copy').addEventListener('click', copyTrial);
byId('commute-open').addEventListener('click', openCommute);
connectCommuteCalculator(byId('commute'));
const openUncertainty = connectUncertainty(byId('uncertainty'));
byId('uncertainty-open').addEventListener('click', () => openUncertainty(current, conditions));
byId('compare-open').addEventListener('click', openCompare);
byId('ai-button').addEventListener('click', openReport);
byId('method-open').addEventListener('click', () => byId('method').showModal());
byId('search-open').addEventListener('click', () => byId('search').showModal());
byId('search-form').addEventListener('submit', submitSearch);
byId('query').addEventListener('input', () => {
  searchAbort?.abort();
  searchAbort = undefined;
  byId('search-feedback').replaceChildren();
  byId('search-submit').disabled = false;
});
byId('search').addEventListener('close', () => {
  if (searchAbort) {
    searchAbort.abort();
    searchAbort = undefined;
    byId('search-feedback').replaceChildren();
    byId('search-form').querySelector('[type="submit"]').disabled = false;
  }
});
byId('search-clear').addEventListener('click', () => {
  clearSearch();
  byId('search-open').focus();
});
document.querySelector('.nav-link.active').addEventListener('click', clearSearch);
window.addEventListener('popstate', () => {
  if (location.protocol === 'file:') return;
  const { topic, selection } = scenarioFromAddress();
  const sameTopic = topic === current;
  if (sameTopic && current.conditions.every(({ id }) => conditions[id] === selection[id])) return;
  for (const dialog of document.querySelectorAll('dialog[open]')) dialog.close();
  if (sameTopic) {
    clearSearch();
    updateConditions(selection, { syncAddress: false });
  } else {
    selectTopic(topic, selection, { syncAddress: false });
  }
});
const initial = scenarioFromAddress();
selectTopic(initial.topic, initial.selection, { syncAddress: !initial.trialOption && !initial.unknown.length });
if (initial.trialOption) {
  if (!openTrial(false, initial.trialOption, byId('trial-open'))) saveScenarioAddress();
} else if (initial.unknown.length) {
  byId('uncertainty-open').focus({ preventScroll: true });
  openUncertainty(current, conditions, initial.unknown);
}
checkCapabilities();
