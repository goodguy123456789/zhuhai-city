/**
 * Sailing TOC — adapted from LeiBox `sailing-toc` (SailingTocEngine.js, design by Emir Ayaz).
 *
 * The original ships as a self-contained 600×918 demo surface with its own article
 * column and scroll container. This adaptation keeps its mechanism — a dashed route
 * that bulges around the boat, a spring-steered sailboat with roll/yaw from scroll
 * velocity, expanding wake ripples, and active-link following — and binds it to this
 * page's window scroll and section anchors instead of the demo article list.
 *
 * LeiBox source: src/components/leibox/sailing-toc/ · catalog marks it redistributable,
 * no blanket license assigned; design reference kept in CREDITS.md.
 */

const SECTIONS = [
  ['#overview', '城市'],
  ['#islands', '海岛'],
  ['#culture', '人文'],
  ['#daynight', '日夜'],
  ['#bridge', '过桥'],
  ['#planner', '向导'],
  ['#stats', '数据'],
  ['#plan', '行程'],
  ['#album', '相册'],
  ['#notes', '笔记'],
  ['#keepsakes', '纪念'],
];

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

const BOAT_SVG = `
  <svg class="sail-wake" viewBox="0 0 100 88" aria-hidden="true">
    <ellipse cx="51" cy="79" rx="24" ry="6"></ellipse>
    <ellipse cx="51" cy="79" rx="45" ry="12"></ellipse>
  </svg>
  <svg viewBox="0 0 100 88" aria-hidden="true">
    <path d="M7 65C29 75 66 73 93 57L92 64C72 83 32 88 14 73Z"></path>
    <path class="sail-line" d="M8 65C32 72 65 69 93 57M14 73C36 80 70 76 92 64"></path>
    <path class="sail-line" d="M29 13V71M56 3V69M79 12V64"></path>
    <path d="M29 17C19 14 14 19 18 28L29 32Z"></path>
    <path d="M29 34C16 28 11 38 18 47L29 51Z"></path>
    <path d="M29 53C19 47 15 56 23 66L29 70Z"></path>
    <path d="M56 8C46 3 39 9 42 20L56 25Z"></path>
    <path d="M56 29C40 22 35 32 43 44L56 49Z"></path>
    <path d="M56 51C41 44 37 54 46 65L56 69Z"></path>
    <path d="M80 16Q92 30 95 48L80 56Z"></path>
    <path class="sail-line" d="M1 61L29 48M8 65L29 58M29 69L56 38M56 68L79 42M29 13L34 12V16H29M56 3H62V7H56"></path>
  </svg>`;

export function initSailingToc(root = document) {
  const nav = root.querySelector('[data-sail-toc]');
  if (!nav) return null;
  const rail = nav.querySelector('[data-sail-rail]');
  const list = nav.querySelector('[data-sail-links]');
  if (!rail || !list) return null;

  const sections = SECTIONS.map(([selector, label]) => {
    const el = root.querySelector(selector);
    return el ? { el, label, selector } : null;
  }).filter(Boolean);
  if (!sections.length) return null;

  const links = sections.map(({ label, selector }) => {
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = selector;
    a.textContent = label;
    a.dataset.sailLink = '';
    li.append(a);
    list.append(li);
    return a;
  });

  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'sail-route');
  svg.setAttribute('viewBox', '0 0 76 600');
  svg.setAttribute('preserveAspectRatio', 'none');
  svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('class', 'sail-route-path');
  svg.append(path);
  rail.append(svg);

  const stops = sections.map(() => {
    const dot = document.createElement('span');
    dot.className = 'sail-stop';
    dot.setAttribute('aria-hidden', 'true');
    rail.append(dot);
    return dot;
  });

  const ship = document.createElement('div');
  ship.className = 'sail-ship';
  ship.setAttribute('aria-hidden', 'true');
  ship.innerHTML = BOAT_SVG;
  rail.append(ship);
  const wake = ship.querySelectorAll('.sail-wake ellipse');

  let height = 600;
  let padding = 36;
  let gap = 100;
  let active = 0;
  let y = 0;
  let target = 0;
  let velocity = 0;
  let roll = 0;
  let yaw = 0;
  let phase = 0;
  let scrollSpeed = 0;
  let previousScroll = window.scrollY;
  let last = 0;
  let frame = 0;
  let enabled = matchMedia('(min-width: 1280px)').matches;

  const geometry = () => {
    height = rail.clientHeight || 600;
    padding = Math.max(42, height * 0.08);
    gap = (height - padding * 2) / (sections.length - 1);
    sections.forEach((_, index) => {
      const stopY = padding + gap * index;
      stops[index].style.top = `${stopY}px`;
      links[index].parentElement.style.top = `${stopY}px`;
    });
  };

  const draw = () => {
    const center = clamp(y + (reducedMotion() ? 0 : Math.sin(phase * 2.2) * 0.85), padding, height - padding);
    const top = Math.max(0, center - 46);
    const bottom = Math.min(height, center + 46);
    path.setAttribute('d', `M40 0 L40 ${top} C40 ${Math.max(0, center - 26)} 58 ${Math.max(0, center - 26)} 58 ${center} C58 ${Math.min(height, center + 26)} 40 ${Math.min(height, center + 26)} 40 ${bottom} L40 ${height}`);
    ship.style.transform = `translateY(${center - 18}px) perspective(300px) rotateY(${yaw}deg) rotateZ(${roll}deg)`;
    wake.forEach((ellipse, index) => {
      const progress = ((phase / 2.4 + index / 2) % 1);
      ellipse.setAttribute('rx', String(24 + progress * 42));
      ellipse.setAttribute('ry', String(6 + progress * 13));
      ellipse.style.opacity = String(reducedMotion() ? 0 : Math.sin(progress * Math.PI) ** 2 * 0.24);
    });
  };

  const select = (index, snap = false) => {
    active = clamp(index, 0, sections.length - 1);
    nav.dataset.active = String(active);
    links.forEach((link, i) => {
      link.classList.toggle('is-active', i === active);
      if (i === active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    stops.forEach((dot, i) => dot.classList.toggle('is-active', i === active));
    target = clamp(padding + gap * active, padding, height - padding);
    if (snap || reducedMotion()) {
      y = target;
      velocity = roll = yaw = 0;
      draw();
    } else {
      schedule();
    }
  };

  const pick = () => {
    const anchor = window.scrollY + window.innerHeight * 0.45;
    let next = 0;
    sections.forEach(({ el }, index) => {
      if (el.offsetTop <= anchor) next = index;
    });
    if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4) next = sections.length - 1;
    if (next !== active) select(next);
  };

  const schedule = () => {
    if (!enabled || frame || document.hidden) return;
    frame = requestAnimationFrame(tick);
  };

  const tick = (now) => {
    frame = 0;
    if (!enabled || document.hidden) { last = 0; return; }
    const dt = Math.min(0.032, (now - (last || now)) / 1000);
    last = now;
    if (reducedMotion()) {
      y = target;
      velocity = roll = yaw = 0;
    } else {
      phase += dt;
      const speed = dt > 0 ? clamp((window.scrollY - previousScroll) / dt, -16000, 16000) : 0;
      scrollSpeed += (speed - scrollSpeed) * (1 - Math.exp(-dt * 10));
      velocity += (180 * (target - y) - 24 * velocity) * dt;
      y += velocity * dt;
      const smooth = 1 - Math.exp(-dt * 12);
      roll += (clamp(velocity * 0.035 + scrollSpeed * 0.012, -20, 20) + Math.sin(phase * 1.8) * 1.4 - roll) * smooth;
      yaw += (clamp(velocity * 0.05 + scrollSpeed * 0.06, -48, 48) + Math.sin(phase * 0.9) * 3 - yaw) * smooth;
      if (Math.abs(target - y) < 0.1 && Math.abs(velocity) < 0.2) { y = target; velocity = 0; }
    }
    previousScroll = window.scrollY;
    draw();
    const moving = Math.abs(target - y) > 0.1 || Math.abs(velocity) > 0.2;
    nav.dataset.moving = String(moving);
    if (moving || !reducedMotion()) schedule();
    else { last = 0; roll = yaw = 0; draw(); }
  };

  geometry();
  select(0, true);
  pick();
  draw();

  links.forEach((link, index) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      const section = sections[index].el;
      const top = section.getBoundingClientRect().top + window.scrollY - 64;
      window.scrollTo({ top, behavior: reducedMotion() ? 'auto' : 'smooth' });
      select(index);
    });
  });

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      pick();
      schedule();
    });
  }, { passive: true });

  const resize = new ResizeObserver(() => {
    const current = active;
    geometry();
    select(current, true);
  });
  resize.observe(rail);

  const widthQuery = matchMedia('(min-width: 1280px)');
  widthQuery.addEventListener('change', (event) => {
    enabled = event.matches;
    if (enabled) { geometry(); select(active, true); schedule(); }
  });

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) { previousScroll = window.scrollY; last = 0; schedule(); }
  });

  return { destroy() { resize.disconnect(); } };
}


// The variant page includes this module directly; initialise when its rail exists.
if (typeof document !== 'undefined') {
  const boot = () => {
    if (document.querySelector('[data-sail-toc]')) initSailingToc();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true });
  else boot();
}
