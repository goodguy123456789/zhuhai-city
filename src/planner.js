/**
 * 行程生成器 — the "local guide" card.
 * Deterministic, offline, no model call: three curated plans shaped by the
 * two controls in the card. Copy streams in with the Transitions.dev effect.
 */
import { streamText } from './components/streamtext.js';

const PLANS = {
  sea: {
    label: '三天 · 看海',
    mood: '看海，不想赶',
    days: 3,
    plan: [
      { day: 'D1', title: '情侣路', text: '香炉湾看日出 06:12 → 珠海渔女 → 野狸岛日月贝 → 晚上在香洲吃海鲜' },
      { day: 'D2', title: '东澳岛', text: '香洲港 10:00 船 → 南沙湾 → 大竹湾徒步 → 18:20 返程' },
      { day: 'D3', title: '唐家湾', text: '会同村青砖巷子 → 唐家湾老街午饭 → 淇澳岛红树林看日落' },
    ],
  },
  island: {
    label: '两天 · 跳岛',
    mood: '跳岛，住一晚',
    days: 2,
    plan: [
      { day: 'D1', title: '东澳岛', text: '香洲港 10:00 船 → 南沙湾 → 岛上看星星，住一晚' },
      { day: 'D2', title: '外伶仃岛', text: '08:40 船 → 石景山环岛步道 → 16:30 返程，船上补觉' },
    ],
  },
  food: {
    label: '三天 · 美食',
    mood: '吃海鲜，慢慢逛',
    days: 3,
    plan: [
      { day: 'D1', title: '香洲', text: '老城早茶 → 湾仔海鲜街挑海鲜 → 情侣路夜市糖水' },
      { day: 'D2', title: '东澳岛', text: '10:00 船 → 渔排吃午饭 → 南沙湾 → 返程吃一碗艇仔粥' },
      { day: 'D3', title: '唐家湾', text: '茶果 → 会同村咖啡 → 淇澳岛吃生蚝' },
    ],
  },
};

export function initPlanner(root = document) {
  const output = root.querySelector('[data-plan-output]');
  const generate = root.querySelector('[data-plan-generate]');
  const chips = [...root.querySelectorAll('[data-days][data-mood]')];
  const daysLabel = root.querySelector('#plan-days-label');
  const moodLabel = root.querySelector('#plan-mood-label');
  if (!output || !generate) return;

  let mode = 'sea';
  let variant = 0;
  let cancel = null;
  const ZH = ['一', '两', '三'];

  const render = () => {
    const plan = PLANS[mode];
    if (cancel) cancel();
    output.textContent = '';
    if (daysLabel) daysLabel.textContent = `${ZH[plan.days - 1]}天`;
    if (moodLabel) moodLabel.textContent = plan.mood;

    output.dispatchEvent(new CustomEvent('plan:start', { bubbles: true }));
    const lines = plan.plan.map((d) => ({ ...d, text: d.text }));
    // 轮换时把顺序往后挪一位，让“重新生成”真的有变化
    if (variant % 2 === 1) lines.reverse();

    const write = (index) => {
      if (index >= lines.length) { cancel = null; output.dispatchEvent(new CustomEvent('plan:done', { bubbles: true })); return; }
      const line = lines[index];
      const row = document.createElement('div');
      row.className = 'plan-day';
      const b = document.createElement('b');
      b.textContent = line.day;
      const span = document.createElement('span');
      span.setAttribute('data-line', '');
      row.append(b, span);
      output.appendChild(row);
      cancel = streamText(span, `${line.title} · ${line.text}`, {
        onDone: () => window.setTimeout(() => write(index + 1), 120),
      });
    };
    write(0);
  };

  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      chips.forEach((c) => c.classList.toggle('is-on', c === chip));
      mode = chip.dataset.mood;
      variant = 0;
      render();
    });
  });

  generate.addEventListener('click', () => {
    variant += 1;
    render();
  });

  render();
  return { render };
}
