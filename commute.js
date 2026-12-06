const limits = { days: [1, 7], commuteMinutes: [0, 1440], localMinutes: [0, 1440], returnMinutes: [0, 10080] };

export function weeklyTravel(values) {
  for (const [name, [min, max]] of Object.entries(limits)) {
    if (!Number.isInteger(values[name]) || values[name] < min || values[name] > max) return null;
  }
  const commute = values.days * values.commuteMinutes;
  const stay = values.days * values.localMinutes + values.returnMinutes;
  if (stay > 10080) return null;
  return { commute, stay, difference: commute - stay };
}

export function weeklyTravelRanges(values) {
  const [firstDay, lastDay] = limits.days;
  if (!weeklyTravel({ ...values, days: firstDay })) return null;
  const ranges = [];
  for (let day = firstDay; day <= lastDay; day++) {
    const travel = weeklyTravel({ ...values, days: day });
    const outcome = !travel ? 'invalid' : Math.sign(travel.difference);
    const last = ranges.at(-1);
    if (last?.outcome === outcome) last.end = day;
    else ranges.push({ start: day, end: day, outcome });
  }
  return ranges;
}

const rangeLabels = {
  '-1': '广深往返更省时',
  0: '两种方案用时相同',
  1: '工作日短住更省时',
  invalid: '短住方案用时超过一周',
};

function minuteLabel(total) {
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  if (!hours) return minutes + ' 分钟';
  return hours + ' 小时' + (minutes ? ' ' + minutes + ' 分钟' : '');
}

export function connectCommuteCalculator(dialog) {
  const form = dialog.querySelector('#commute-form');
  const output = dialog.querySelector('#commute-output');
  const boundary = dialog.querySelector('#commute-boundary');
  const boundaryList = boundary.querySelector('ul');
  const sampleFlag = dialog.querySelector('#commute-sample-status');
  const dataFlag = dialog.querySelector('#commute-data-status');
  const inputs = Object.fromEntries(Object.keys(limits).map((name) => [name, form.elements.namedItem(name)]));
  const exampleInputs = new Set();

  function render() {
    const values = Object.fromEntries(Object.entries(inputs).map(([name, input]) => [name, input.valueAsNumber]));
    const result = weeklyTravel(values);
    if (exampleInputs.size) sampleFlag.textContent = '部分数据为演示示例。';
    else sampleFlag.textContent = '';
    dataFlag.textContent = !result && Object.values(inputs).every((input) => input.value !== '')
      ? '请核对有无无效数值，或短住用时是否超过一周。' : '';
    const ranges = weeklyTravelRanges(values);
    boundary.hidden = !ranges;
    if (ranges) {
      boundaryList.replaceChildren(...ranges.map(({ start, end, outcome }) => {
        const row = document.createElement('li');
        const days = document.createElement('strong');
        const label = document.createElement('span');
        days.textContent = '每周 ' + (start === end ? start : start + '–' + end) + ' 天';
        label.textContent = rangeLabels[outcome];
        row.append(days, label);
        return row;
      }));
    }
    output.hidden = !result;
    if (!result) return;
    const scale = Math.max(1, result.commute, result.stay);
    for (const key of ['commute', 'stay']) {
      const item = output.querySelector('[data-plan="' + key + '"]');
      item.querySelector('strong').textContent = minuteLabel(result[key]);
      item.querySelector('.commute-bar').style.setProperty('--travel-share', (result[key] * 100 / scale) + '%');
    }
    const note = result.difference === 0
      ? '按这一组数据，两种方案每周的路上时间相同。'
      : (result.difference > 0 ? '短住方案' : '广深往返方案') + '每周少花 ' + minuteLabel(Math.abs(result.difference)) + ' 在路上。';
    output.querySelector('#commute-summary').textContent = note;
  }

  form.addEventListener('input', (event) => {
    exampleInputs.delete(event.target.name);
    render();
  });
  form.addEventListener('submit', (event) => event.preventDefault());
  dialog.querySelector('#commute-example').addEventListener('click', () => {
    const example = { days: 1, commuteMinutes: 150, localMinutes: 35, returnMinutes: 175 };
    for (const [name, input] of Object.entries(inputs)) {
      input.value = example[name];
      exampleInputs.add(name);
    }
    render();
  });
  dialog.querySelector('#commute-clear').addEventListener('click', () => {
    form.reset();
    exampleInputs.clear();
    render();
    inputs.days.focus();
  });
}
