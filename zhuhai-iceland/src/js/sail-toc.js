/**
 * 帆船航线目录（页面级适配）
 * 源码：src/components/leibox/sailing-toc/（LeiBox「Sailing Scroll Contents」，设计 Emir Ayaz）
 * 保留：船体 SVG 路径、尾迹椭圆、虚线航路、按当前章节定位船只的机制、点击目录跳转。
 * 适配：组件原为自包含可滚动文档（内嵌演示条款正文），这里改为固定在视口左下角的
 *       「航线读数」：船只沿水平虚线航行于 5 个章节点之间，滚动速度带来倾斜，离开章节区自动淡出。
 */

const SHIP_SVG = `
<svg class="sail__ship-svg" viewBox="0 0 100 88" aria-hidden="true">
  <svg class="sail__wake" viewBox="0 0 100 88">
    <ellipse cx="51" cy="79" rx="24" ry="6"/>
    <ellipse cx="51" cy="79" rx="45" ry="12"/>
  </svg>
  <path d="M7 65C29 75 66 73 93 57L92 64C72 83 32 88 14 73Z"/>
  <path class="sail__line" d="M8 65C32 72 65 69 93 57M14 73C36 80 70 76 92 64"/>
  <path class="sail__line" d="M29 13V71M56 3V69M79 12V64"/>
  <path d="M29 17C19 14 14 19 18 28L29 32Z"/>
  <path d="M29 34C16 28 11 38 18 47L29 51Z"/>
  <path d="M29 53C19 47 15 56 23 66L29 70Z"/>
  <path d="M56 8C46 3 39 9 42 20L56 25Z"/>
  <path d="M56 29C40 22 35 32 43 44L56 49Z"/>
  <path d="M56 51C41 44 37 54 46 65L56 69Z"/>
  <path d="M80 16Q92 30 95 48L80 56Z"/>
  <path class="sail__line" d="M1 61L29 48M8 65L29 58M29 69L56 38M56 68L79 42M29 13L34 12V16H29M56 3H62V7H56"/>
</svg>`;

export function initSailToc(target, items) {
  if (!target || !items?.length) return null;
  const entries = items
    .map(([href, label]) => ({ href, label, section: document.querySelector(href) }))
    .filter(e => e.section);
  if (!entries.length) return null;

  target.innerHTML = `
    <p class="sail__head">
      <span class="sail__kicker">珠海航线</span>
      <span class="sail__current" data-sail-current>${entries[0].label}</span>
    </p>
    <div class="sail__route" aria-hidden="true">
      <span class="sail__line-base"></span>
      <span class="sail__ticks">${entries.map(() => '<i></i>').join('')}</span>
      <span class="sail__ship">${SHIP_SVG}</span>
    </div>
    <nav class="sail__links" aria-label="章节航线">
      ${entries.map((e, i) => `<a class="sail__link" href="${e.href}" data-sail-jump="${i}"><span class="sail__num">${String(i + 1).padStart(2, '0')}</span><span class="sail__name">${e.label}</span></a>`).join('')}
    </nav>`;

  const route = target.querySelector('.sail__route');
  const ship = target.querySelector('.sail__ship');
  const current = target.querySelector('[data-sail-current]');
  const links = [...target.querySelectorAll('[data-sail-jump]')];
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  let progress = 0;
  let shown = 0;
  let lean = 0;
  let lastY = window.scrollY;
  let raf = 0;
  let activeIndex = -1;
  let travel = 200;

  const measure = () => {
    const first = entries[0].section;
    const last = entries[entries.length - 1].section;
    const start = first.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.55;
    const end = last.getBoundingClientRect().bottom + window.scrollY - window.innerHeight * 0.8;
    travel = Math.max(40, route.clientWidth - ship.offsetWidth - 6);
    return { start, end: Math.max(end, start + 1) };
  };

  let range = measure();
  let lastW = window.innerWidth;
  const onResize = () => { if (window.innerWidth !== lastW) { lastW = window.innerWidth; range = measure(); } };
  window.addEventListener('resize', onResize, { passive: true });
  const ro = new ResizeObserver(() => { range = measure(); });
  entries.forEach(e => ro.observe(e.section));

  const render = () => {
    const y = window.scrollY;
    const t = Math.min(1, Math.max(0, (y - range.start) / (range.end - range.start)));
    progress += (t - progress) * 0.14;

    const visible = y > range.start - window.innerHeight * 0.4 && y < range.end + window.innerHeight * 0.3;
    shown += ((visible ? 1 : 0) - shown) * 0.1;

    const velocity = y - lastY;
    lastY = y;
    const targetLean = Math.max(-8, Math.min(8, velocity * 0.3));
    lean += (targetLean - lean) * 0.1;

    const bob = reduce.matches ? 0 : -5 * Math.abs(Math.sin(progress * Math.PI * 2));
    ship.style.transform = `translate3d(${(progress * travel).toFixed(1)}px, ${bob.toFixed(1)}px, 0) rotate(${(lean - 3).toFixed(2)}deg)`;
    target.style.opacity = shown.toFixed(3);
    target.style.pointerEvents = shown > 0.45 ? 'auto' : 'none';
    target.style.transform = `translate3d(0, ${((1 - shown) * 12).toFixed(1)}px, 0)`;

    const idx = Math.round(progress * (entries.length - 1));
    if (idx !== activeIndex) {
      activeIndex = idx;
      current.textContent = entries[idx]?.label || '';
      links.forEach((l, i) => l.toggleAttribute('data-active', i === idx));
    }
    raf = requestAnimationFrame(render);
  };

  links.forEach((link, i) => {
    link.addEventListener('click', e => {
      e.preventDefault();
      entries[i].section.scrollIntoView({ behavior: reduce.matches ? 'auto' : 'smooth', block: 'start' });
    });
  });

  raf = requestAnimationFrame(render);
  return () => { cancelAnimationFrame(raf); ro.disconnect(); window.removeEventListener('resize', onResize); };
}
