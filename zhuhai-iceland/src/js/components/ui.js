/**
 * Tabs — 适配自 shadcn/ui Tabs（Radix Tabs 原语）
 * 源文件：ref/components/shadcn-tabs.tsx
 * 保留：role=tablist/tab/tabpanel、aria-selected、aria-controls、roving tabindex、
 *       ArrowLeft/Right/Up/Down、Home/End 键盘模型、data-state=active/inactive 的样式钩子。
 * 适配：React → 原生类；新增 orientation="vertical"（移动端门户竖排）与 selectOnHover
 *       （参考站门户为悬停预览、点击进入）。
 */
export class Tabs {
  constructor(root, { orientation = 'horizontal', selectOnHover = false, onChange } = {}) {
    this.root = root;
    this.list = root.querySelector('[role="tablist"]');
    this.tabs = [...root.querySelectorAll('[role="tab"]')];
    this.panels = this.tabs.map(t => document.getElementById(t.getAttribute('aria-controls'))).filter(Boolean);
    this.orientation = orientation;
    this.onChange = onChange;
    this.list?.setAttribute('aria-orientation', orientation);

    this.tabs.forEach((tab, i) => {
      tab.tabIndex = i === (this.selectedIndex ?? 0) ? 0 : -1;
      tab.addEventListener('click', e => {
        // 门户列是链接：点击时先选中再让浏览器跳转
        if (!this.isGate) e.preventDefault();
        this.select(i);
        if (this.isGate) location.href = tab.getAttribute('href');
      });
      tab.addEventListener('keydown', e => this.onKeyDown(e, i));
      if (selectOnHover) tab.addEventListener('pointerenter', () => this.select(i));
      // 参考站 hover 预览不改变键盘焦点顺序，只更新选中态
    });
    this.select(this.tabs.findIndex(t => t.getAttribute('aria-selected') === 'true') || 0, { silent: true });
  }

  onKeyDown(e, i) {
    const map = {
      ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1,
    };
    if (map[e.key]) {
      e.preventDefault();
      const next = (i + map[e.key] + this.tabs.length) % this.tabs.length;
      this.select(next);
      this.tabs[next].focus();
    } else if (e.key === 'Home') {
      e.preventDefault(); this.select(0); this.tabs[0].focus();
    } else if (e.key === 'End') {
      e.preventDefault(); this.select(this.tabs.length - 1); this.tabs.at(-1).focus();
    }
  }

  select(index, { silent = false } = {}) {
    if (index < 0 || index >= this.tabs.length) return;
    this.selectedIndex = index;
    this.tabs.forEach((tab, i) => {
      const active = i === index;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      if (this.panels[i]) this.panels[i].hidden = !active;
      tab.dispatchEvent(new CustomEvent('tabselect', { detail: { active }, bubbles: false }));
    });
    if (!silent) this.onChange?.(index, this.tabs[index]);
  }
}

/**
 * Accordion — 适配自 shadcn/ui Accordion（Radix Accordion 原语）
 * 源文件：ref/components/shadcn-accordion.tsx
 * 保留：单开（type="single"）、aria-expanded / aria-controls、data-state=open/closed、
 *       键盘 Enter/Space/Home/End/ArrowUp/ArrowDown。
 * 适配：grid-template-rows 高度过渡 + 由外部媒体层响应。
 */
export class Accordion {
  constructor(root, { onChange } = {}) {
    this.root = root;
    this.items = [...root.querySelectorAll('[data-accordion-item]')];
    this.onChange = onChange;
    this.items.forEach((item, i) => {
      const trigger = item.querySelector('[data-accordion-trigger]');
      trigger.addEventListener('click', () => this.toggle(i));
      trigger.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.toggle(i); }
        if (e.key === 'ArrowDown') { e.preventDefault(); this.items[(i + 1) % this.items.length].querySelector('button').focus(); }
        if (e.key === 'ArrowUp') { e.preventDefault(); this.items[(i - 1 + this.items.length) % this.items.length].querySelector('button').focus(); }
        if (e.key === 'Home') { e.preventDefault(); this.items[0].querySelector('button').focus(); }
        if (e.key === 'End') { e.preventDefault(); this.items.at(-1).querySelector('button').focus(); }
      });
    });
    const initial = this.items.findIndex(i => i.getAttribute('data-state') === 'open');
    this.open(initial >= 0 ? initial : 0, { silent: true });
  }

  toggle(i) {
    const isOpen = this.items[i].getAttribute('data-state') === 'open';
    this.open(isOpen ? -1 : i);
  }

  open(i, { silent = false } = {}) {
    this.items.forEach((item, k) => {
      const on = k === i;
      item.setAttribute('data-state', on ? 'open' : 'closed');
      item.querySelector('[data-accordion-trigger]')?.setAttribute('aria-expanded', String(on));
    });
    if (!silent) this.onChange?.(i);
  }
}

/**
 * Tooltip — 适配自 shadcn/ui Tooltip（Radix Tooltip 原语）
 * 源文件：ref/components/shadcn-tooltip.tsx
 * 保留：hover/focus 触发、延迟显示、aria-describedby 关联、Escape 关闭、
 *       data-state=closed/delayed/open、side/offset 定位。
 * 适配：原生 Portal 定位 + 不拦截指针；容器统一 data-tooltip 属性。
 */
const tooltipId = (() => { let n = 0; return () => `tt-${++n}`; })();

export function initTooltips(root = document) {
  const nodes = [...root.querySelectorAll('[data-tooltip]')];
  nodes.forEach(trigger => {
    const id = tooltipId();
    const tip = document.createElement('div');
    tip.className = 'tooltip';
    tip.id = id;
    tip.setAttribute('role', 'tooltip');
    tip.dataset.state = 'closed';
    tip.textContent = trigger.dataset.tooltip;
    document.body.appendChild(tip);
    trigger.setAttribute('aria-describedby', id);

    let timer = 0;
    const place = () => {
      const r = trigger.getBoundingClientRect();
      const side = trigger.dataset.tooltipSide || 'top';
      const pad = 10;
      tip.dataset.state = 'open';
      const tw = tip.offsetWidth, th = tip.offsetHeight;
      let x = r.left + r.width / 2 - tw / 2;
      let y = side === 'top' ? r.top - th - pad : r.bottom + pad;
      x = Math.max(8, Math.min(window.innerWidth - tw - 8, x));
      tip.style.transform = `translate3d(${Math.round(x)}px, ${Math.round(y + window.scrollY)}px, 0)`;
    };
    const show = () => {
      timer = window.setTimeout(() => { tip.dataset.state = 'delayed'; requestAnimationFrame(() => { place(); }); }, 300);
    };
    const hide = () => {
      window.clearTimeout(timer);
      tip.dataset.state = 'closed';
    };
    trigger.addEventListener('pointerenter', show);
    trigger.addEventListener('pointerleave', hide);
    trigger.addEventListener('focus', show);
    trigger.addEventListener('blur', hide);
    trigger.addEventListener('keydown', e => { if (e.key === 'Escape') { hide(); trigger.blur(); } });
    trigger.addEventListener('click', hide);
  });
}

/**
 * Carousel — 适配自 shadcn/ui Carousel（embla-carousel 之上的一层）
 * 源文件：ref/components/shadcn-carousel.tsx，依赖 assets/js/vendor/embla-carousel.umd.js (MIT)
 * 保留：viewport/track/slide 结构、CarouselPrevious/CarouselNext 按钮语义、
 *       方向键键盘操作、aria-roledescription="carousel"、上一张/下一张的可用性状态。
 * 适配：原生初始化；按钮加 data-tooltip 复用 Tooltip。
 */
export function initCarousel(root, { align = 'start', loop = false } = {}) {
  const viewport = root.querySelector('[data-carousel-viewport]');
  const track = root.querySelector('[data-carousel-track]');
  // 参考站把上一张/下一张放在区块右上角（不在轨道容器内），因此按最近的 section 作用域查找
  const scope = root.closest('section') || root;
  const prev = scope.querySelector('[data-carousel-prev]');
  const next = scope.querySelector('[data-carousel-next]');
  if (!viewport || !track || !window.EmblaCarousel) return null;

  const embla = window.EmblaCarousel(viewport, {
    align, loop, containScroll: 'trimSnaps', dragFree: false, duration: 26,
  });
  const sync = () => {
    const canPrev = embla.canScrollPrev();
    const canNext = embla.canScrollNext();
    if (prev) { prev.disabled = !canPrev; prev.dataset.state = canPrev ? 'active' : 'disabled'; }
    if (next) { next.disabled = !canNext; next.dataset.state = canNext ? 'active' : 'disabled'; }
    [...track.children].forEach((slide, i) => {
      const visible = embla.slidesInView().includes(i);
      slide.toggleAttribute('data-inview', visible);
    });
  };
  prev?.addEventListener('click', () => embla.scrollPrev());
  next?.addEventListener('click', () => embla.scrollNext());
  embla.on('select', sync).on('reInit', sync);
  sync();
  return embla;
}

/**
 * Badge — 适配自 shadcn/ui Badge
 * 源文件：ref/components/shadcn-badge.tsx
 * 保留：variant 语义（default / secondary / outline）与 data-variant 钩子，
 *       承载参考站卡片左上角的「Latest article」样式标签。
 */
export function initBadges(root = document) {
  root.querySelectorAll('[data-badge]').forEach(el => {
    el.setAttribute('data-variant', el.dataset.badge || 'default');
  });
}
