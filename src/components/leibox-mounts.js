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
import { mount as mountDistortionWaves } from '../vendor/leibox/distortion-waves.js';
import { mount as mountImageAccordion } from '../vendor/leibox/image-accordion.js';
import { mount as mountImageCompare } from '../vendor/leibox/image-compare.js';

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


const DAY_NIGHT = {
  before: { src: 'assets/img/card-opera-aerial.jpg', label: '白天 · 日月贝' },
  after: { src: 'assets/img/card-opera.jpg', label: '夜晚 · 日月贝' },
  beforeCta: '入夜',
  afterCta: '天亮',
  beforeAria: '切换到夜晚',
  afterAria: '切换到白天',
  beforeState: '现在 · 白天',
  afterState: '现在 · 夜晚',
};

const BRIDGE = {
  before: { src: 'assets/img/card-hengqin.jpg', label: '珠海 · 横琴' },
  after: { src: 'assets/img/card-hk.jpg', label: '香港 · 维港' },
  beforeCta: '过桥',
  afterCta: '回珠海',
  beforeAria: '切换到香港',
  afterAria: '回到珠海',
  beforeState: '现在 · 珠海',
  afterState: '现在 · 香港',
};

function mountWaveCard(host, stateEl, config) {
  const figure = ({ src, label }) => `
    <figure class="dw-photo">
      <img src="${src}" alt="${label}" loading="eager" decoding="async">
      <figcaption>${label}</figcaption>
    </figure>`;

  let component;
  try {
    component = mountDistortionWaves(host, {
      type: 'vertical',
      palette: 'green',
      revealed: false,
      showControls: false,
      onRevealedChange: (revealed) => sync(revealed),
    });
  } catch (error) {
    console.warn('wave card unavailable', error);
    host.remove();
    return null;
  }

  const style = document.createElement('style');
  style.textContent = `
    .dw-scene { background: transparent !important; min-height: 0 !important; padding: 0 !important; height: auto !important; }
    .dw-stage { width: 100% !important; }
    .dw-card { width: 100% !important; max-width: 640px !important; height: clamp(360px, 44vw, 520px) !important; border-radius: 20px !important; background: #0a0f0d !important; box-shadow: 0 30px 80px rgba(0,0,0,.45); }
    .dw-layer { height: 100% !important; }
    .dw-photo { position: relative; width: 100%; height: 100%; margin: 0; }
    .dw-photo img { display: block; width: 100%; height: 100%; object-fit: cover; }
    .dw-photo figcaption { position: absolute; left: 18px; top: 18px; padding: 6px 12px; border-radius: 999px; background: rgba(0,0,0,.52); color: #fff; font-size: 12px; letter-spacing: .04em; font-family: "Noto Sans SC", "PingFang SC", sans-serif; -webkit-backdrop-filter: blur(8px); backdrop-filter: blur(8px); }
    .dw-overlay { padding: 16px !important; justify-content: flex-end !important; align-items: flex-end !important; }
    .dw-cta { width: auto !important; align-self: flex-end !important; display: inline-flex !important; align-items: center !important; justify-content: center !important; background: #fff !important; color: #000 !important; border: 0 !important; border-radius: 999px !important; min-height: 44px !important; padding: 0 24px !important; font-size: 14px !important; font-weight: 500 !important; font-family: "Noto Sans SC", "PingFang SC", sans-serif !important; cursor: pointer; }
    .dw-cta:hover { background: #e6e6e6 !important; }
    .dw-cta svg, .dw-cta span[aria-hidden] { display: none !important; }
    .dw-controls { display: none !important; }
  `;
  component.root.append(style);

  const contentLayer = component.root.querySelector('[data-dw-layer="content"]');
  const revealedLayer = component.root.querySelector('[data-dw-layer="revealed"]');
  const cta = component.root.querySelector('[data-dw-cta]');
  if (contentLayer) contentLayer.innerHTML = figure(config.before);
  if (revealedLayer) revealedLayer.innerHTML = figure(config.after);

  function sync(revealed) {
    if (cta) {
      cta.textContent = revealed ? config.afterCta : config.beforeCta;
      cta.setAttribute('aria-label', revealed ? config.afterAria : config.beforeAria);
    }
    if (stateEl) stateEl.textContent = revealed ? config.afterState : config.beforeState;
  }
  sync(false);
  return component;
}

export function initDayNight(root = document) {
  const host = root.querySelector('[data-daynight]');
  if (!host) return null;
  return mountWaveCard(host, root.querySelector('[data-daynight-state]'), DAY_NIGHT);
}

export function initBridgeWave(root = document) {
  const host = root.querySelector('[data-bridgewave]');
  if (!host) return null;
  return mountWaveCard(host, root.querySelector('[data-bridge-state]'), BRIDGE);
}


export function initCoastAccordion(root = document) {
  const host = root.querySelector('[data-accordion-stage]');
  if (!host) return null;
  let component;
  try {
    component = mountImageAccordion(host, {
      images: [
        { name: '香炉湾', src: 'assets/img/album-xianglu.jpg' },
        { name: '渔女', src: 'assets/img/album-fisher.jpg' },
        { name: '日月贝', src: 'assets/img/card-opera.jpg' },
        { name: '东澳岛', src: 'assets/img/card-island.jpg' },
      ],
    });
  } catch (error) {
    console.warn('coast accordion unavailable', error);
    host.remove();
    return null;
  }
  const style = document.createElement('style');
  style.textContent = `
    .acc-scene { background: transparent !important; min-height: 0 !important; padding: 0 !important; }
    .acc { width: 100% !important; max-width: 760px !important; height: 360px !important; border-radius: 16px !important; }
    .acc-cell img { width: 100% !important; height: 100% !important; object-fit: cover !important; }
  `;
  component.root.append(style);
  return component;
}

export function initPosterCompare(root = document) {
  const host = root.querySelector('[data-compare-stage]');
  if (!host) return null;
  let component;
  try {
    component = mountImageCompare(host, {
      beforeSrc: 'assets/img/album-xianglu.jpg',
      afterSrc: 'assets/img/poster-xianglu.jpg',
      labels: true,
      corner: 16,
    });
  } catch (error) {
    console.warn('poster compare unavailable', error);
    host.remove();
    return null;
  }
  const style = document.createElement('style');
  style.textContent = `
    .cmp-scene { background: transparent !important; min-height: 0 !important; padding: 0 !important; }
    .cmp { width: 100% !important; max-width: 460px !important; height: 460px !important; border-radius: 16px !important; }
    .cmp-img { object-fit: cover !important; }
  `;
  component.root.append(style);
  const tags = component.root.querySelectorAll('.cmp-tag');
  if (tags[0]) tags[0].textContent = '原片';
  if (tags[1]) tags[1].textContent = '海报';
  return component;
}
