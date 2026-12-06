import { initGate } from './gate.js';
import { initCarousel, initTooltips, initBadges } from './components/ui.js';
import { ScrollVelocity } from './components/scroll-velocity.js';
import { initPostcards } from './postcards.js';
import { initPhotoPile } from './photo-pile.js';
import { runIntro } from './intro.js';

const ready = () => {
  document.documentElement.classList.add('is-ready');
  document.body.classList.add('is-ready');
};

// 开场动画播完（或跳过）之后，再放门扉的入场动画
let readyDone = false;
const finish = () => {
  if (readyDone) return;
  readyDone = true;
  ready();
};

const boot = () => {
  runIntro().then(finish).catch(finish);
};

if (document.readyState === 'complete') boot();
else window.addEventListener('load', boot, { once: true });
// 兜底：字体/视频很慢时也保证首屏可读
window.setTimeout(finish, 10000);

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
    const base = {
      text: '百岛之城 浪漫之都 珠海',
      speed: 78,
      direction: 'forward',
      separator: '✦',
      curviness: 64,
      tilt: 0,
      fontSize: 58,
      fontWeight: 600,
      letterSpacing: 3,
      uppercase: false,
      ribbonColor: '#14406f',
      ribbonWidth: 96,
      edgeFade: 0.35,
      pauseOnHover: true,
      draggable: true,
      scrollBoost: 420,
    };

    const state = { shape: 'wave', cross: false, outline: false, ribbon: true };
    let instance = null;

    const render = () => {
      instance?.destroy();
      const ring = state.shape === 'circle' || state.shape === 'infinity';
      loopStage.classList.toggle('is-ring', ring);
      instance = mountTextLoop(loopStage, {
        ...base,
        shape: state.shape,
        cross: state.cross,
        outline: state.outline,
        ribbon: state.ribbon,
        // 闭合形状周长短，词短一点、字小一点，不然挤成一团
        text: ring ? '百岛之城 ✦ 浪漫之都' : base.text,
        fontSize: ring ? 38 : state.shape === 'line' ? 48 : base.fontSize,
        curviness: ring ? 100 : base.curviness,
        ribbonWidth: ring ? 72 : base.ribbonWidth,
        edgeFade: ring ? 0 : base.edgeFade,
      });
    };

    render();

    const bar = document.querySelector('[data-loop-controls]');
    if (bar) {
      bar.addEventListener('click', event => {
        const btn = event.target.closest('button');
        if (!btn) return;

        if (btn.dataset.shape) {
          state.shape = btn.dataset.shape;
          bar.querySelectorAll('[data-shape]').forEach(b => b.classList.toggle('is-on', b === btn));
        } else if (btn.dataset.flag) {
          const key = btn.dataset.flag;
          state[key] = !state[key];
          btn.classList.toggle('is-on', state[key]);
          btn.setAttribute('aria-pressed', String(state[key]));
        } else {
          return;
        }
        render();
      });
    }
  }).catch(err => console.warn('TextLoop 未加载', err));
}
