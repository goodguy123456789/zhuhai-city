// 浪漫明信片：LeiBox「齿孔邮票卡片」接入（bundled ESM，见 tools/build-leibox.mjs）
// 组件 API：mountPerforatedStampCards(target, { cards, height, reducedMotion })
import { mountPerforatedStampCards } from '../../assets/js/vendor/leibox-stamp-cards.js';

const CARDS = [
  {
    headline: '爱情邮局 · 16:20',
    body: '长堤走到尽头，灯塔替你守着最后一段路。邮筒在塔下，写完投进去，邮戳是当天的。',
    imageSrc: 'assets/img/postcard-1.jpg',
    imageAlt: '爱情邮局旁的长堤与白色灯塔',
  },
  {
    headline: '前山河 · 20:15',
    body: '桥上的灯掉进水里，被风揉成一条线。路过就站一会儿，别急着走。',
    imageSrc: 'assets/img/postcard-2.jpg',
    imageAlt: '前山河道上的斜拉桥夜景与水面灯影',
  },
  {
    headline: '日月贝 · 21:06',
    body: '两片贝壳只亮十分钟。先看完，再掏手机——照片装不下那种亮。',
    imageSrc: 'assets/img/postcard-3.jpg',
    imageAlt: '夜景里亮灯的日月贝',
  },
];

export function initPostcards() {
  const target = document.querySelector('[data-stamp-cards]');
  if (!target) return null;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  let component = null;

  // 组件自带深色演示台；本站是纸面章节，注入一层覆盖把台面改成透明
  const restyle = root => {
    const style = document.createElement('style');
    style.textContent = `
      .motion-body, .viewport, .stage { background: transparent !important; background-image: none !important; }
      .stamp-wrap { filter: drop-shadow(0 8px 18px rgba(10, 26, 43, 0.14)); }
    `;
    root.appendChild(style);
  };

  const mount = () => {
    component?.destroy?.();
    component = mountPerforatedStampCards(target, {
      cards: CARDS,
      height: window.innerWidth < 720 ? 620 : window.innerWidth < 1100 ? 560 : 640,
      reducedMotion: reduce.matches,
    });
    restyle(component.root);
  };
  mount();

  // 断点变化时按新高度重挂，避免卡片被裁切
  let lastBucket = bucket();
  function bucket() {
    return window.innerWidth < 720 ? 's' : window.innerWidth < 1100 ? 'm' : 'l';
  }
  const onResize = () => {
    const next = bucket();
    if (next !== lastBucket) { lastBucket = next; mount(); }
  };
  window.addEventListener('resize', onResize, { passive: true });

  return () => { window.removeEventListener('resize', onResize); component?.destroy?.(); };
}
