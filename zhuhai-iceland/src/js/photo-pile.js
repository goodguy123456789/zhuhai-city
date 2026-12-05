// LeiBox「拖甩照片卡片」：首页「口袋里的照片」照片堆
import { mount } from '../../assets/js/vendor/leibox-card-swap.js';

const CARDS = [
  { title: '野狸岛 · 19:40', src: 'assets/img/pile-1.jpg' },
  { title: '西边落日 · 19:12', src: 'assets/img/pile-2.jpg' },
  { title: '拱北 · 21:30', src: 'assets/img/pile-3.jpg' },
  { title: '香炉湾沙滩 · 17:05', src: 'assets/img/pile-4.jpg' },
];

export function initPhotoPile() {
  const target = document.querySelector('[data-photo-pile]');
  if (!target) return null;

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  let component = null;

  const mountPile = () => {
    component?.destroy?.();
    component = mount(target, { cards: CARDS, width: 320, height: 400 });
    // 组件自带深色舞台，这里覆盖成透明，让卡片落在纸面上
    const style = document.createElement('style');
    style.textContent = `
      .csw-scene { background: transparent !important; min-height: 0 !important; }
      .csw-card { background: var(--paper) !important; box-shadow: 0 20px 44px rgba(16, 28, 46, .22) !important; }
      .csw-tag { font-family: var(--font-mono), monospace !important; letter-spacing: .04em !important; }
    `;
    target.append(style);
  };

  mountPile();
  reduce.addEventListener?.('change', mountPile);

  return { destroy: () => component?.destroy?.() };
}
