import { Tabs, initCarousel, initTooltips, initBadges } from './components/ui.js';
import { ScrollVelocity } from './components/scroll-velocity.js';
import { initSailToc } from './sail-toc.js';
import { initGuideMaps } from './maps.js';

const ready = () => document.documentElement.classList.add('is-ready');
if (document.readyState === 'complete') ready();
else window.addEventListener('load', ready, { once: true });
window.setTimeout(ready, 1800);

initBadges();
initTooltips();
document.querySelectorAll('[data-carousel]').forEach(root => initCarousel(root));
document.querySelectorAll('[data-words]').forEach(el => {
  new ScrollVelocity(el, { axis: 'y', baseVelocity: 0, copies: 3, autoAdvanceMs: 2600 });
});
document.querySelectorAll('[data-year]').forEach(el => { el.textContent = String(new Date().getFullYear()); });

// 四季（shadcn Tabs 适配）
document.querySelectorAll('[data-tabs]').forEach(root => {
  const tabs = new Tabs(root, { orientation: 'horizontal' });
  tabs.isGate = false;
});

// 导航当前章节：滚动到哪一章就把导航下划线移到哪（参考站用 active 链接下划线）
const navLinks = [...document.querySelectorAll('.nav__link')];
const sections = navLinks.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
if (sections.length && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const id = '#' + entry.target.id;
      navLinks.forEach(a => {
        const active = a.getAttribute('href') === id;
        if (active) a.setAttribute('aria-current', 'page');
        else a.removeAttribute('aria-current');
      });
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach(s => io.observe(s));
}

// 三张主题地图（Leaflet + OSM）：地图 tab 与点位联动
const guide = document.querySelector('[data-guide]');
if (guide) {
  const guideMaps = initGuideMaps();
  const tabs = new Tabs(guide, {
    orientation: 'horizontal',
    onChange: index => guideMaps?.show(['food', 'bar', 'ride'][index]),
  });
  tabs.isGate = false;
  guideMaps?.show('food');
}

// 帆船航线目录（LeiBox「帆船滚动目录」页面级适配）
initSailToc(document.querySelector('[data-sail-toc]'), [
  ['#islands', '海岛'],
  ['#oldtown', '老城'],
  ['#taste', '风味'],
  ['#culture', '人文'],
  ['#newcity', '新城'],
]);

// ===== 环带：TextLoop 细线版（描边 + 斜置） =====
const tickerStage = document.querySelector('[data-text-loop-ticker]');
if (tickerStage) {
  import('./text-loop.js').then(({ mountTextLoop }) => {
    mountTextLoop(tickerStage, {
      text: '珠海 ZHUHAI 百岛之城 浪漫之都',
      shape: 'line',
      speed: 42,
      direction: 'reverse',
      separator: '·',
      tilt: -2.4,
      fontSize: 34,
      fontWeight: 600,
      letterSpacing: 6,
      uppercase: true,
      ribbon: false,
      color: '#14406f',
      outline: true,
      outlineWidth: 0.9,
      edgeFade: 0.55,
      draggable: false,
      scrollBoost: 260,
    });
  }).catch(err => console.warn('TextLoop 未加载', err));
}
