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
