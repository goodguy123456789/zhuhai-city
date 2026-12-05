/**
 * LeiBox mounts — vanilla packages pulled with the leibox skill and bundled by
 * tools/build/build.mjs. Source lives in src/components/leibox/.
 *
 * card-swap — "Photo stack" (LeiBox, user-provided React source, no upstream license supplied).
 * The catalog marks the source package as redistributable; notices are kept in the
 * LeiBox package files. We replace the bundled demo photos with our own and keep its
 * drag / click / keyboard swap mechanism.
 */
import { mount as mountCardSwap } from '../vendor/leibox/card-swap.js';
import { mount as mountThinkingOrb } from '../vendor/leibox/thinking-orb.js';

const ISLANDS = [
  { title: '东澳岛', meta: '船程 40 分钟 · 南沙湾', src: 'assets/img/card-island.jpg' },
  { title: '外伶仃岛', meta: '船程 80 分钟 · 石景山', src: 'assets/img/card-seascape.jpg' },
  { title: '桂山岛', meta: '船程 50 分钟 · 渔港', src: 'assets/img/card-harbor.jpg' },
  { title: '野狸岛', meta: '骑行 10 分钟 · 日月贝', src: 'assets/img/card-green.jpg' },
];

export function initIslandDeck(root = document) {
  const host = root.querySelector('[data-island-swap]');
  if (!host) return null;

  let component;
  try {
    component = mountCardSwap(host, {
      cards: ISLANDS.map(({ title, src }) => ({ title, src })),
      auto: true,
      every: 7,
    });
  } catch (error) {
    console.warn('island deck unavailable', error);
    host.remove();
    return null;
  }

  const style = document.createElement('style');
  style.textContent = `
    .csw-scene { background: transparent !important; min-height: 0 !important; }
    .csw-stack { filter: drop-shadow(0 26px 44px rgba(0, 0, 0, .45)); }
    .csw-card { border-color: #f7f2e7; }
    .csw-tag { font-family: "Noto Sans SC", "PingFang SC", sans-serif; font-size: 13px; font-weight: 500; letter-spacing: .04em; }
  `;
  component.root.append(style);

  const indexEl = root.querySelector('[data-deck-index]');
  const nowEl = root.querySelector('[data-deck-now]');

  const sync = () => {
    const cards = [...component.root.querySelectorAll('.csw-card')];
    for (const card of cards) {
      const name = card.querySelector('.csw-tag')?.textContent ?? '';
      card.setAttribute('aria-label', `${name} · 移到最下面`);
    }
    const front = component.root.querySelector('.csw-card[data-front]');
    const name = front?.querySelector('.csw-tag')?.textContent ?? '';
    const index = ISLANDS.findIndex((island) => island.title === name);
    if (index < 0) return;
    if (indexEl) indexEl.textContent = String(index + 1).padStart(2, '0');
    if (nowEl) nowEl.textContent = `${name} · ${ISLANDS[index].meta}`;
  };

  const stage = component.root.querySelector('.csw-stage');
  if (stage) new MutationObserver(sync).observe(stage, { attributes: true, subtree: true, attributeFilter: ['data-front'] });
  sync();

  return component;
}


const ORB_SIZE = 46;

export function initGuideOrb(root = document) {
  const host = root.querySelector('[data-guide-orb]');
  if (!host) return null;
  let component;
  try {
    component = mountThinkingOrb(host, {
      size: ORB_SIZE,
      height: ORB_SIZE,
      showControls: false,
      interactive: false,
      state: 'idle',
      color: '#2BD9A3',
    });
  } catch (error) {
    console.warn('guide orb unavailable', error);
    host.remove();
    return null;
  }
  const style = document.createElement('style');
  style.textContent = `
    .library-demo { background: transparent !important; min-height: 0 !important; padding: 0 !important; height: ${ORB_SIZE}px !important; color-scheme: dark; }
    .library-controls { display: none !important; }
    .library-visual { width: ${ORB_SIZE}px; height: ${ORB_SIZE}px; }
  `;
  component.root.append(style);

  const setState = (state) => {
    try { component.update({ state, size: ORB_SIZE, height: ORB_SIZE, showControls: false, color: '#2BD9A3' }); } catch {}
  };
  document.addEventListener('plan:start', () => setState('thinking'));
  document.addEventListener('plan:done', () => {
    setState('done');
    window.setTimeout(() => setState('idle'), 1600);
  });
  return component;
}
