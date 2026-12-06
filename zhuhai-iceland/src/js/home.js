import { initGate } from './gate.js';
import { initCarousel, initTooltips, initBadges } from './components/ui.js';
import { ScrollVelocity } from './components/scroll-velocity.js';
import { initPostcards } from './postcards.js';
import { initPhotoPile } from './photo-pile.js';

const ready = () => {
  document.documentElement.classList.add('is-ready');
  document.body.classList.add('is-ready');
};

if (document.readyState === 'complete') ready();
else window.addEventListener('load', ready, { once: true });
// 兜底：字体/视频很慢时也保证首屏可读
window.setTimeout(ready, 1800);

initGate();

initBadges();
initTooltips();

document.querySelectorAll('[data-carousel]').forEach(root => initCarousel(root));

document.querySelectorAll('[data-words]').forEach(el => {
  new ScrollVelocity(el, { axis: 'y', baseVelocity: 0, copies: 3, autoAdvanceMs: 2600 });
});

// 浪漫明信片（LeiBox 齿孔邮票卡片）
initPostcards();
initPhotoPile();

// 页脚年份
document.querySelectorAll('[data-year]').forEach(el => { el.textContent = String(new Date().getFullYear()); });

// ===== 环带：TextLoop（React Bits 原生移植） =====
const loopStage = document.querySelector('[data-text-loop]');
if (loopStage) {
  import('./text-loop.js').then(({ mountTextLoop }) => {
    mountTextLoop(loopStage, {
      text: '百岛之城 浪漫之都 珠海',
      shape: 'wave',
      speed: 78,
      direction: 'forward',
      separator: '✦',
      curviness: 64,
      tilt: 0,
      fontSize: 58,
      fontWeight: 600,
      letterSpacing: 3,
      uppercase: false,
      ribbon: true,
      ribbonColor: '#14406f',
      ribbonWidth: 96,
      edgeFade: 0.35,
      pauseOnHover: true,
      draggable: true,
      scrollBoost: 420,
    });
  }).catch(err => console.warn('TextLoop 未加载', err));
}
