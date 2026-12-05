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
