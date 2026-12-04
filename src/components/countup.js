/**
 * CountUp — adapted from React Bits (MIT + Commons Clause)
 * Source: ref/components/reactbits-countup.jsx
 * Kept: cubic-bezier easing table, decimal-places helper and formatValue;
 * driven by requestAnimationFrame on view, with the same 2s default duration.
 */

const EASINGS = {
  easeOut: cubicBezier(0.33, 1, 0.68, 1),
  easeInOut: cubicBezier(0.65, 0, 0.35, 1),
  linear: (t) => t,
};

function cubicBezier(x1, y1, x2, y2) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const sampleX = (t) => ((ax * t + bx) * t + cx) * t;
  const sampleY = (t) => ((ay * t + by) * t + cy) * t;
  return (x) => {
    let t = x;
    for (let i = 0; i < 6; i++) {
      const dx = sampleX(t) - x;
      if (Math.abs(dx) < 1e-5) break;
      const d = (3 * ax * t + 2 * bx) * t + cx;
      if (Math.abs(d) < 1e-6) break;
      t -= dx / d;
    }
    return sampleY(Math.min(1, Math.max(0, t)));
  };
}

const getDecimalPlaces = (num) => {
  const s = String(num);
  if (s.includes('.')) return s.split('.')[1].length;
  return 0;
};

export function countUp(el, { to = 0, from = 0, duration = 2, easing = 'easeOut', separator = true } = {}) {
  const places = Math.max(getDecimalPlaces(from), getDecimalPlaces(to));
  const formatValue = (n) => {
    const fixed = n.toFixed(places);
    if (!separator) return fixed;
    const [int, dec] = fixed.split('.');
    const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return dec ? `${grouped}.${dec}` : grouped;
  };
  const ease = EASINGS[easing] || EASINGS.easeOut;
  const total = Math.max(0, duration) * 1000;
  let started = null;
  let raf = 0;
  const tick = (now) => {
    if (started === null) started = now;
    const progress = Math.min(1, (now - started) / total);
    const value = from + (to - from) * ease(progress);
    el.textContent = formatValue(value);
    if (progress < 1) raf = requestAnimationFrame(tick);
    else el.textContent = formatValue(to);
  };
  el.textContent = formatValue(from);
  raf = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(raf);
}

export function initCountUp(root = document) {
  const nodes = [...root.querySelectorAll('[data-countup]')];
  if (!nodes.length) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const run = (el) => {
    if (el.dataset.counted === 'true') return;
    el.dataset.counted = 'true';
    const to = Number(el.dataset.to || 0);
    if (reduce) { el.textContent = to.toLocaleString('en-US'); return; }
    countUp(el, { to, duration: Number(el.dataset.duration || 2) });
  };
  if (!('IntersectionObserver' in window)) { nodes.forEach(run); return; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => { if (entry.isIntersecting) { run(entry.target); io.unobserve(entry.target); } });
  }, { threshold: 0.6 });
  nodes.forEach((n) => io.observe(n));
}
