export function routeFor(topic, selection) {
  const selected = new Set(topic.conditions.map(({ id }) => selection[id]));
  return topic.routes.find((route) => route.when.every((option) => selected.has(option)));
}

export function scenarioChanges(topic, before, after) {
  return topic.conditions.filter(({ id }) => before[id] !== after[id]).map(({ id, label, options }) => ({
    id,
    label,
    from: options.find((option) => option.id === before[id]),
    to: options.find((option) => option.id === after[id]),
  }));
}

export function fixedConditionLabels(topic, before, after) {
  return topic.conditions.filter(({ id }) => before[id] === after[id]).map(({ id, options }) =>
    options.find((option) => option.id === after[id]).label);
}

export function explainTrial(topic, earlier, revised, changes) {
  const active = topic.conditions.flatMap(({ options }) => options.filter(({ id }) => revised.when.includes(id)));
  const labels = (options) => options.map(({ label }) => '「' + label + '」').join('、');
  if (earlier === revised) {
    return active.length ? '当前仍按' + labels(active) + '给出建议。' : '当前仍采用默认建议。';
  }

  const lost = changes.map(({ from }) => from).filter(({ id }) => earlier.when.includes(id));
  const previous = lost.length ? '原规则需要' + labels(lost) + '，调整后已不满足。' : '';
  if (!active.length) return previous + '当前回到默认建议。';

  const entered = active.filter(({ id }) => changes.some(({ to }) => to.id === id));
  if (!entered.length) return previous + '当前按仍成立的' + labels(active) + '给出建议。';

  const kept = active.filter((option) => !entered.includes(option));
  const supporting = kept.length ? '与仍成立的' + labels(kept) + '一起' : '';
  return previous + '改为' + labels(entered) + '后，' + supporting + '满足' + (lost.length ? '新规则。' : '更优先的规则。');
}

export function evidenceChanges(beforeRoute, afterRoute) {
  return {
    added: afterRoute.sourceIds.filter((id) => !beforeRoute.sourceIds.includes(id)),
    retired: beforeRoute.sourceIds.filter((id) => !afterRoute.sourceIds.includes(id)),
    retained: afterRoute.sourceIds.filter((id) => beforeRoute.sourceIds.includes(id)),
  };
}

export function singleConditionAlternatives(topic, selection) {
  const baseline = routeFor(topic, selection);
  return topic.conditions.flatMap(({ id, label, options }) => {
    const from = options.find((option) => option.id === selection[id]);
    return options.filter((option) => option !== from).map((to) => {
      const next = { ...selection, [id]: to.id };
      const route = routeFor(topic, next);
      return { selection: next, change: { id, label, from, to }, route, changesAdvice: route !== baseline };
    });
  });
}
