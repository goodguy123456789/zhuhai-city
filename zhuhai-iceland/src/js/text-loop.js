/**
 * TextLoop —— React Bits 组件的原生移植版
 * 原版：React + gsap（https://reactbits.dev）
 * 这里保留同样的 SVG textPath 结构与全部 props，只把 React 状态换成 DOM 更新。
 * 依赖 gsap 只用到两处：ticker 与 hover 缓动；gsap 缺失时退回 requestAnimationFrame。
 */

const VIEW_W = 1200;
const VIEW_H = 520;
const CX = VIEW_W / 2;
const CY = VIEW_H / 2;
const EDGE_PAD = 6;
const FADE_STEPS = 8;
const MAX_FLING = 2600;
const MAX_BOOST = 1600;

const smootherstep = t => t * t * t * (t * (t * 6 - 15) + 10);
const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
const wrap = (v, length) => ((v % length) + length) % length;

const circleRadius = (curviness, ribbonWidth) =>
  Math.min(90 + Math.max(0, curviness) * 0.95, Math.max(20, CY - Math.max(0, ribbonWidth) / 2 - EDGE_PAD));

const buildPath = (shape, curviness, ribbonWidth, mirrored = false) => {
  const c = Math.max(0, curviness);
  const room = Math.max(20, CY - Math.max(0, ribbonWidth) / 2 - EDGE_PAD);
  const flip = mirrored ? -1 : 1;

  switch (shape) {
    case 'circle': {
      const r = circleRadius(curviness, ribbonWidth);
      if (mirrored) {
        const rx = r * 1.22;
        const ry = r * 0.42;
        return `M ${CX - rx} ${CY} A ${rx} ${ry} 0 1 1 ${CX + rx} ${CY} A ${rx} ${ry} 0 1 1 ${CX - rx} ${CY} Z`;
      }
      return `M ${CX - r} ${CY} A ${r} ${r} 0 1 1 ${CX + r} ${CY} A ${r} ${r} 0 1 1 ${CX - r} ${CY} Z`;
    }
    case 'infinity': {
      const r = 150 + c * 1.4;
      const h = Math.min(60 + c * 0.95, room);
      return [
        `M ${CX} ${CY}`,
        `C ${CX + r * 0.55} ${CY - h} ${CX + r} ${CY - h} ${CX + r} ${CY}`,
        `C ${CX + r} ${CY + h} ${CX + r * 0.55} ${CY + h} ${CX} ${CY}`,
        `C ${CX - r * 0.55} ${CY - h} ${CX - r} ${CY - h} ${CX - r} ${CY}`,
        `C ${CX - r} ${CY + h} ${CX - r * 0.55} ${CY + h} ${CX} ${CY}`,
        'Z',
      ].join(' ');
    }
    case 'arch': {
      const rise = Math.min(120 + c * 1.1, room * 2) * flip;
      return `M 120 ${CY + rise / 2} Q ${CX} ${CY - rise * 1.5} ${VIEW_W - 120} ${CY + rise / 2}`;
    }
    case 'line':
      return `M -320 ${CY} L ${VIEW_W + 320} ${CY}`;
    case 'wave':
    default: {
      const a = Math.min(c * 2.2, room * 2) * flip;
      return `M -320 ${CY} Q -160 ${CY - a} 0 ${CY} T 320 ${CY} T 640 ${CY} T 960 ${CY} T 1280 ${CY} T ${VIEW_W + 320} ${CY}`;
    }
  }
};

const buildFade = edgeFade => {
  const width = Math.min(1, Math.max(0, edgeFade)) * 0.3;
  if (width <= 0) return [];
  const stops = [];
  for (let i = 0; i <= FADE_STEPS; i++) {
    const t = i / FADE_STEPS;
    stops.push({ offset: t * width, opacity: smootherstep(t) });
  }
  for (let i = FADE_STEPS; i >= 0; i--) {
    const t = i / FADE_STEPS;
    stops.push({ offset: 1 - t * width, opacity: smootherstep(t) });
  }
  return stops;
};

const parseHex = value => {
  const match = /^#?([\da-f]{3}|[\da-f]{6})$/i.exec(String(value || '').trim());
  if (!match) return null;
  const hex = match[1].length === 3 ? match[1].replace(/./g, ch => ch + ch) : match[1];
  return [0, 2, 4].map(i => parseInt(hex.slice(i, i + 2), 16));
};

const tint = (color, amount) => {
  const rgb = parseHex(color);
  if (!rgb) return color;
  return `#${rgb
    .map(v => Math.round(v + (255 - v) * amount).toString(16).padStart(2, '0'))
    .join('')}`;
};

const inkOn = color => {
  const rgb = parseHex(color);
  if (!rgb) return '#ffffff';
  const [r, g, b] = rgb.map(v => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.2 ? '#120f17' : '#ffffff';
};

const SVG_NS = 'http://www.w3.org/2000/svg';

const el = (tag, attrs = {}) => {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v !== undefined && v !== null) node.setAttribute(k, String(v));
  }
  return node;
};

let uid = 0;

export const mountTextLoop = (root, options = {}) => {
  const props = {
    text: 'React ✦ Bits',
    shape: 'wave',
    path: undefined,
    speed: 90,
    direction: 'forward',
    separator: '✦',
    curviness: 90,
    tilt: 0,
    fontSize: 46,
    fontWeight: 800,
    letterSpacing: 2,
    uppercase: true,
    color: undefined,
    ribbon: true,
    ribbonColor: '#5227FF',
    ribbonWidth: 86,
    edgeFade: 0,
    pauseOnHover: true,
    cross: false,
    crossColor: undefined,
    crossAngle: 16,
    draggable: false,
    scrollBoost: 0,
    outline: false,
    outlineWidth: 1.5,
    ...options,
  };

  const rawId = `text-loop-${++uid}`;
  const pathId = rawId;
  const crossId = `${pathId}-cross`;
  const fadeId = `${pathId}-fade`;
  const maskId = `${pathId}-mask`;
  const shadowId = `${pathId}-shadow`;
  const underId = `${pathId}-under`;

  const custom = Boolean(props.path);
  const d = props.path || buildPath(props.shape, props.curviness, props.ribbonWidth);
  const crossD = !props.cross
    ? ''
    : props.path
      ? props.path
      : buildPath(props.shape, props.curviness, props.ribbonWidth, ['wave', 'arch', 'circle'].includes(props.shape));
  const fade = buildFade(props.edgeFade);
  const fill = props.color || (props.ribbon ? '#ffffff' : 'currentColor');

  const half = props.cross ? props.crossAngle / 2 : 0;
  const mainAngle = props.tilt + half;
  const crossAngleDeg = props.tilt - half;
  const mainTransform = mainAngle ? `rotate(${mainAngle} ${CX} ${CY})` : undefined;
  const crossTransform = crossAngleDeg ? `rotate(${crossAngleDeg} ${CX} ${CY})` : undefined;
  const crossTape = props.crossColor || tint(props.ribbonColor, 0.62);
  const crossFill = props.ribbon ? inkOn(crossTape) : props.crossColor || 'currentColor';
  const crossDim = !props.ribbon && !props.crossColor ? 0.45 : 1;

  const base = props.uppercase ? String(props.text).toUpperCase() : String(props.text);
  const gap = props.separator ? `\u00A0${props.separator}\u00A0` : '\u00A0\u00A0\u00A0';
  const unit = `${base}${gap}`;

  const textStyle = {
    fontSize: `${props.fontSize}px`,
    fontWeight: props.fontWeight,
    letterSpacing: `${props.letterSpacing}px`,
  };

  // ---------- DOM ----------
  root.classList.add('text-loop');
  if (props.draggable) root.classList.add('text-loop--draggable');
  if (props.className) root.classList.add(...String(props.className).split(/\s+/).filter(Boolean));

  const svg = el('svg', {
    class: 'text-loop-svg',
    viewBox: `0 0 ${VIEW_W} ${VIEW_H}`,
    preserveAspectRatio: 'xMidYMid meet',
    role: 'img',
    'aria-label': props.text,
  });

  const defs = el('defs');

  if (fade.length) {
    const grad = el('linearGradient', { id: fadeId, x1: 0, y1: 0, x2: 1, y2: 0 });
    fade.forEach((stop, i) => {
      grad.append(el('stop', { offset: stop.offset, 'stop-color': '#ffffff', 'stop-opacity': stop.opacity, 'data-i': i }));
    });
    defs.append(grad);
    const mask = el('mask', { id: maskId, maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: VIEW_W, height: VIEW_H });
    mask.append(el('rect', { width: VIEW_W, height: VIEW_H, fill: `url(#${fadeId})` }));
    defs.append(mask);
  }

  if (props.cross && props.ribbon) {
    const filter = el('filter', {
      id: shadowId,
      filterUnits: 'userSpaceOnUse',
      x: -VIEW_W,
      y: -VIEW_H,
      width: VIEW_W * 3,
      height: VIEW_H * 3,
    });
    filter.append(el('feGaussianBlur', { stdDeviation: Math.max(4, props.ribbonWidth * 0.11) }));
    defs.append(filter);

    const mask = el('mask', {
      id: underId,
      maskUnits: 'userSpaceOnUse',
      x: -VIEW_W,
      y: -VIEW_H,
      width: VIEW_W * 3,
      height: VIEW_H * 3,
    });
    const g = el('g', { transform: crossTransform });
    g.append(
      el('path', {
        d: crossD,
        fill: 'none',
        stroke: '#ffffff',
        'stroke-width': props.ribbonWidth,
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
      })
    );
    mask.append(g);
    defs.append(mask);
  }

  svg.append(defs);

  const measure = el('text', { class: 'text-loop-measure', 'aria-hidden': 'true' });
  Object.assign(measure.style, textStyle);
  measure.textContent = unit;
  svg.append(measure);

  const frame = el('g', fade.length ? { mask: `url(#${maskId})` } : {});

  const paintAttrs = (ink, opacity) =>
    props.outline
      ? {
          fill: 'none',
          stroke: ink,
          'stroke-opacity': opacity,
          'stroke-width': props.outlineWidth,
          'stroke-linejoin': 'round',
        }
      : { fill: ink, 'fill-opacity': opacity };

  const mainPaint = paintAttrs(fill, 1);
  const crossPaint = paintAttrs(crossFill, crossDim);

  let crossPathEl = null;
  let crossHead = null;
  let crossTail = null;

  const makeTextPathRow = (id, paint, refHolder) => {
    const text = el('text', { class: 'text-loop-text', 'dominant-baseline': 'central', 'aria-hidden': 'true', ...paint });
    Object.assign(text.style, textStyle);
    const tp = el('textPath', { href: `#${id}`, startOffset: 0 });
    text.append(tp);
    refHolder.push(tp);
    return text;
  };

  if (props.cross) {
    const g = el('g', { transform: crossTransform });
    crossPathEl = el('path', {
      id: crossId,
      d: crossD,
      fill: 'none',
      stroke: props.ribbon ? crossTape : 'none',
      'stroke-width': props.ribbon ? props.ribbonWidth : 0,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
    });
    g.append(crossPathEl);
    const holder = [];
    g.append(makeTextPathRow(crossId, crossPaint, holder));
    g.append(makeTextPathRow(crossId, crossPaint, holder));
    [crossHead, crossTail] = holder;
    frame.append(g);

    if (props.ribbon) {
      const maskG = el('g', { mask: `url(#${underId})` });
      const blurG = el('g', { filter: `url(#${shadowId})`, transform: `translate(0 ${Math.max(4, props.ribbonWidth * 0.08)})` });
      const rotG = el('g', mainTransform ? { transform: mainTransform } : {});
      rotG.append(
        el('path', {
          d,
          fill: 'none',
          stroke: '#000000',
          'stroke-opacity': 0.42,
          'stroke-width': props.ribbonWidth,
          'stroke-linecap': 'round',
          'stroke-linejoin': 'round',
        })
      );
      blurG.append(rotG);
      maskG.append(blurG);
      frame.append(maskG);
    }
  }

  const mainG = el('g', mainTransform ? { transform: mainTransform } : {});
  const pathEl = el('path', {
    id: pathId,
    d,
    fill: 'none',
    stroke: props.ribbon ? props.ribbonColor : 'none',
    'stroke-width': props.ribbon ? props.ribbonWidth : 0,
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
  });
  mainG.append(pathEl);

  const mainHolder = [];
  mainG.append(makeTextPathRow(pathId, mainPaint, mainHolder));
  mainG.append(makeTextPathRow(pathId, mainPaint, mainHolder));
  const [head, tail] = mainHolder;
  frame.append(mainG);
  svg.append(frame);
  root.append(svg);

  // ---------- 尺寸测量 ----------
  let length = 0;
  let reps = 1;
  let crossLength = 0;
  let crossReps = 1;
  let progress = 0;

  const setTexts = (len, rep, clen, crep) => {
    const loopText = unit.repeat(rep);
    head.textContent = loopText;
    tail.textContent = loopText;
    head.parentNode.setAttribute('textLength', String(len));
    tail.parentNode.setAttribute('textLength', String(len));
    if (props.cross) {
      const crossText = unit.repeat(crep);
      crossHead.textContent = crossText;
      crossTail.textContent = crossText;
      crossHead.parentNode.setAttribute('textLength', String(clen));
      crossTail.parentNode.setAttribute('textLength', String(clen));
    }
  };

  const doMeasure = () => {
    let len = 0;
    let unitWidth = 0;
    let clen = 0;
    try {
      len = pathEl.getTotalLength();
      unitWidth = measure.getComputedTextLength();
      clen = crossPathEl ? crossPathEl.getTotalLength() : 0;
    } catch {
      return;
    }
    if (!len) return;
    const repsFor = total => (unitWidth > 0 ? Math.max(1, Math.round(total / unitWidth)) : 1);
    const nextLen = len;
    const nextReps = repsFor(len);
    const nextCLen = clen;
    const nextCReps = repsFor(clen);
    if (nextLen === length && nextReps === reps && nextCLen === crossLength && nextCReps === crossReps) return;
    length = nextLen;
    reps = nextReps;
    crossLength = nextCLen;
    crossReps = nextCReps;
    setTexts(length, reps, crossLength, crossReps);
    apply();
  };

  // ---------- 运动 ----------
  let travel = 0;
  const apply = () => {
    if (!length) return;
    const offset = wrap(travel, length);
    progress = offset / length;
    head.setAttribute('startOffset', String(offset));
    tail.setAttribute('startOffset', String(offset - length));
    if (props.cross && crossLength > 0) {
      const crossOffset = wrap(-travel, crossLength);
      crossHead.setAttribute('startOffset', String(crossOffset));
      crossTail.setAttribute('startOffset', String(crossOffset - crossLength));
    }
  };

  const reduced = Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches);
  const sign = props.direction === 'reverse' ? -1 : 1;
  const baseSpeed = reduced ? 0 : Math.max(0, props.speed) * sign;
  const hover = { scale: 1 };
  const angle = (mainAngle * Math.PI) / 180;
  const circular = !custom && props.shape === 'circle';
  const radius = circleRadius(props.curviness, props.ribbonWidth);
  const boosting = props.scrollBoost > 0 && !reduced;

  let fling = 0;
  let boost = 0;
  let scrollVelocity = 0;
  let scrollAt = 0;
  let scrollPos = 0;
  let scrollSource = null;
  let dragging = false;
  let pointerId = null;
  let lastX = 0;
  let lastY = 0;
  let lastT = 0;
  let velocity = 0;
  let center = { x: 0, y: 0 };
  let running = false;
  let rafId = 0;
  let lastFrameAt = 0;

  const tick = deltaMs => {
    if (dragging) return;
    const dt = Math.min(0.05, deltaMs / 1000);
    fling *= Math.exp(-dt / 0.55);
    if (boosting) {
      if (performance.now() - scrollAt > 90) scrollVelocity *= Math.exp(-dt / 0.12);
      const target = clamp(scrollVelocity * props.scrollBoost * 0.35 * sign, -MAX_BOOST, MAX_BOOST);
      boost += (target - boost) * (1 - Math.exp(-dt / 0.18));
    }
    const v = baseSpeed * hover.scale + fling + boost;
    if (Math.abs(v) < 0.01) return;
    travel += v * dt;
    apply();
  };

  const rafTick = now => {
    if (!running) return;
    const delta = lastFrameAt ? now - lastFrameAt : 16.7;
    lastFrameAt = now;
    tick(delta);
    rafId = requestAnimationFrame(rafTick);
  };

  const start = () => {
    if (running || reduced) return;
    running = true;
    if (window.gsap?.ticker) window.gsap.ticker.add(tick);
    else { lastFrameAt = 0; rafId = requestAnimationFrame(rafTick); }
  };
  const stop = () => {
    if (!running) return;
    running = false;
    if (window.gsap?.ticker) window.gsap.ticker.remove(tick);
    else cancelAnimationFrame(rafId);
  };

  // hover：gsap 可用时与原生一致，否则手写缓动
  let hoverTween = null;
  const glide = hovered => {
    const target = hovered ? 0 : 1;
    const duration = (hovered ? 0.6 : 0.9) * 1000;
    if (typeof hoverTween?.cancel === 'function') hoverTween.cancel();
    if (window.gsap) {
      hoverTween = window.gsap.to(hover, {
        scale: target,
        duration: duration / 1000,
        ease: hovered ? 'power2.out' : 'power2.inOut',
        overwrite: true,
      });
      return;
    }
    const from = hover.scale;
    const t0 = performance.now();
    const ease = t => (hovered ? 1 - (1 - t) ** 3 : t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
    let cancelled = false;
    hoverTween = { cancel: () => { cancelled = true; } };
    const step = now => {
      if (cancelled) return;
      const t = clamp((now - t0) / duration, 0, 1);
      hover.scale = from + (target - from) * ease(t);
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  const onEnter = event => { if (event.pointerType !== 'touch') glide(true); };
  const onLeave = () => glide(false);

  const onDown = event => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    dragging = true;
    pointerId = event.pointerId;
    root.setPointerCapture?.(event.pointerId);
    lastX = event.clientX;
    lastY = event.clientY;
    lastT = performance.now();
    velocity = baseSpeed * hover.scale + fling + boost;
    const rect = svg.getBoundingClientRect();
    center = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    root.style.cursor = 'grabbing';
  };

  const onMove = event => {
    if (!dragging || event.pointerId !== pointerId) return;
    const now = performance.now();
    let delta;
    if (circular) {
      let turn =
        Math.atan2(event.clientY - center.y, event.clientX - center.x) -
        Math.atan2(lastY - center.y, lastX - center.x);
      if (turn > Math.PI) turn -= Math.PI * 2;
      if (turn < -Math.PI) turn += Math.PI * 2;
      delta = turn * radius;
    } else {
      const scale = VIEW_W / (svg.getBoundingClientRect().width || VIEW_W);
      delta = ((event.clientX - lastX) * Math.cos(angle) + (event.clientY - lastY) * Math.sin(angle)) * scale;
    }
    travel += delta;
    apply();
    const dt = Math.max(1, now - lastT) / 1000;
    velocity = velocity * 0.6 + (delta / dt) * 0.4;
    lastX = event.clientX;
    lastY = event.clientY;
    lastT = now;
  };

  const onUp = event => {
    if (!dragging || event.pointerId !== pointerId) return;
    dragging = false;
    pointerId = null;
    root.style.cursor = '';
    if (reduced) return;
    const release = performance.now() - lastT > 90 ? 0 : clamp(velocity, -MAX_FLING, MAX_FLING);
    fling = release - (baseSpeed * hover.scale + boost);
  };

  const onScroll = event => {
    const source = event.target;
    const isPage = source === document || source === document.documentElement || source === document.body;
    if (!isPage && !(source instanceof Node && source.contains(root))) return;
    const pos = isPage ? window.scrollY : source.scrollTop;
    const now = performance.now();
    if (source !== scrollSource || now - scrollAt > 200) {
      scrollSource = source;
      scrollPos = pos;
      scrollAt = now;
      return;
    }
    const instant = (pos - scrollPos) / (Math.max(8, now - scrollAt) / 1000);
    scrollVelocity = scrollVelocity * 0.5 + instant * 0.5;
    scrollPos = pos;
    scrollAt = now;
  };

  if (props.pauseOnHover) {
    root.addEventListener('pointerenter', onEnter);
    root.addEventListener('pointerleave', onLeave);
  }
  if (props.draggable) {
    root.addEventListener('pointerdown', onDown);
    root.addEventListener('pointermove', onMove);
    root.addEventListener('pointerup', onUp);
    root.addEventListener('pointercancel', onUp);
  }
  if (boosting) window.addEventListener('scroll', onScroll, { capture: true, passive: true });

  const observer =
    typeof IntersectionObserver !== 'undefined'
      ? new IntersectionObserver(([entry]) => {
          if (entry.isIntersecting) start();
          else stop();
        })
      : null;

  doMeasure();
  if (document.fonts?.ready) document.fonts.ready.then(doMeasure).catch(() => {});
  if (observer) observer.observe(root);
  else start();

  return {
    destroy() {
      observer?.disconnect();
      stop();
      hoverTween?.cancel?.();
      root.style.cursor = '';
      root.removeEventListener('pointerenter', onEnter);
      root.removeEventListener('pointerleave', onLeave);
      root.removeEventListener('pointerdown', onDown);
      root.removeEventListener('pointermove', onMove);
      root.removeEventListener('pointerup', onUp);
      root.removeEventListener('pointercancel', onUp);
      window.removeEventListener('scroll', onScroll, { capture: true });
      svg.remove();
    },
    get progress() { return progress; },
  };
};

export default mountTextLoop;
