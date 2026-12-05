/**
 * ScrollVelocity — 适配自 React Bits「ScrollVelocity」
 * 源文件：ref/components/reactbits-scrollvelocity.jsx（+ .css）
 * 原文机制（保留）：
 *   - 同一内容复制 numCopies 份，按 copy 宽度做 wrap(-w, 0, x) 无限循环；
 *   - 基础速度 baseVelocity 逐帧推进，叠加滚动速度（useScroll→useVelocity→useSpring）的倍率；
 *   - 滚动方向反转时 directionFactor 反向；pauseOnHover 用 150ms 指数逼近把速度压到 0；
 *   - 可选 skew/scale 随速度变化，可选拖拽 + 惯性甩出（fling 以 exp 衰减）。
 * 适配：
 *   - React/motion → 原生 rAF + 弹簧近似；
 *   - 新增 axis: 'y'（参考站「Get Inspired by / Culture」词语在卡片下方竖向循环）；
 *   - 垂直模式下 wrap 依据 item 高度，且不启用拖拽（避免抢占页面滚动）。
 */

const smoother = (delta, ms) => 1 - Math.exp(-delta / ms);

function wrap(min, max, v) {
  const range = max - min;
  return ((((v - min) % range) + range) % range) + min;
}

export class ScrollVelocity {
  constructor(el, {
    axis = 'x',
    baseVelocity = 60,
    copies = 3,
    pauseOnHover = false,
    skewWithVelocity = 0,
    draggable = false,
    snapStep = 0,
    autoAdvanceMs = 2400,
    velocityMapping = { input: [0, 1000], output: [0, 5] },
  } = {}) {
    this.el = el;
    this.track = el.querySelector('[data-sv-track]') || el;
    this.axis = axis;
    this.baseVelocity = baseVelocity;
    this.copies = copies;
    this.pauseOnHover = pauseOnHover;
    this.skewWithVelocity = skewWithVelocity;
    this.draggable = draggable && axis === 'x';
    this.velocityMapping = velocityMapping;

    this.original = [...this.track.children];
    this.buildCopies();
    this.copySize = 0;
    this.offset = 0;
    this.renderOffset = 0;
    this.snapStep = snapStep;
    this.autoAdvanceMs = autoAdvanceMs;
    this.lastAdvance = 0;
    this.direction = 1;
    this.pace = 1;
    this.fling = 0;
    this.hovered = false;
    this.drag = { active: false, id: -1, last: 0, lastT: 0, velocity: 0, travel: 0 };
    this.velocity = 0;          // 平滑后的滚动速度
    this.reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    this.measure();
    this.bind();
    this.last = performance.now();
    this.lastAdvance = this.last;
    this.raf = requestAnimationFrame(this.frame);
  }

  buildCopies() {
    // 原文：同一份内容渲染 numCopies 次并 aria-hidden 克隆；周期 = 一份内容的尺寸
    const list = this.original;
    for (let c = 0; c < this.copies; c++) {
      list.forEach(node => {
        const copy = node.cloneNode(true);
        if (c > 0) copy.setAttribute('aria-hidden', 'true');
        this.track.appendChild(copy);
      });
    }
  }

  measure() {
    if (!this.original.length) return;
    this.copySize = this.axis === 'y'
      ? this.original.reduce((n, node) => n + node.offsetHeight, 0)
      : this.original.reduce((n, node) => n + node.offsetWidth, 0);
    // 竖排逐词吸附：一步 = 一条词条的高度
    if (this.axis === 'y' && !this.snapStep && this.original[0]) this.snapStep = this.original[0].offsetHeight || 0;
  }

  bind() {
    if (this.pauseOnHover) {
      this.el.addEventListener('pointerenter', () => { this.hovered = true; });
      this.el.addEventListener('pointerleave', () => { this.hovered = false; });
    }
    if (!this.draggable) return;
    const t = this.el;
    t.addEventListener('pointerdown', e => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      Object.assign(this.drag, { active: true, id: e.pointerId, last: this.axis === 'x' ? e.clientX : e.clientY, lastT: e.timeStamp, velocity: 0, travel: 0 });
      this.fling = 0;
      t.setPointerCapture?.(e.pointerId);
      t.style.cursor = 'grabbing';
    });
    t.addEventListener('pointermove', e => {
      if (!this.drag.active || e.pointerId !== this.drag.id) return;
      const p = this.axis === 'x' ? e.clientX : e.clientY;
      const dx = p - this.drag.last;
      const dt = Math.max(e.timeStamp - this.drag.lastT, 1);
      this.drag.last = p; this.drag.lastT = e.timeStamp;
      this.drag.travel += Math.abs(dx);
      this.offset += dx;
      this.drag.velocity += ((dx / dt) * 1000 - this.drag.velocity) * smoother(dt, 50);
    });
    const up = e => {
      if (!this.drag.active || e.pointerId !== this.drag.id) return;
      this.drag.active = false;
      const resting = e.timeStamp - this.drag.lastT > 90;
      this.fling = resting ? 0 : Math.max(-5000, Math.min(5000, this.drag.velocity));
      this.drag.velocity = 0;
      t.style.cursor = 'grab';
    };
    t.addEventListener('pointerup', up);
    t.addEventListener('pointercancel', up);
  }

  frame = (now) => {
    const delta = Math.min(now - this.last, 64);
    this.last = now;

    // 滚动速度：用 scrollY 的差分近似 useVelocity + useSpring
    const y = window.scrollY;
    const raw = ((y - (this.prevY ?? y)) / Math.max(delta, 1)) * 1000;
    this.prevY = y;
    this.velocity += (raw - this.velocity) * smoother(delta, 120);
    const [inMin, inMax] = this.velocityMapping.input;
    const [outMin, outMax] = this.velocityMapping.output;
    const factor = ((this.velocity - inMin) / (inMax - inMin)) * (outMax - outMin) + outMin;

    if (this.reduce.matches) { this.render(); return requestAnimationFrame(this.frame); }

    const targetPace = this.drag.active || (this.pauseOnHover && this.hovered) ? 0 : 1;
    this.pace += (targetPace - this.pace) * smoother(delta, 150);

    let moveBy = this.direction * this.baseVelocity * (delta / 1000);
    if (factor < 0) this.direction = -1;
    else if (factor > 0) this.direction = 1;
    moveBy += this.direction * moveBy * factor;

    let travel = moveBy * this.pace;
    if (!this.drag.active && this.fling !== 0) {
      travel += this.fling * (delta / 1000);
      this.fling *= Math.exp(-delta / 420);
      if (Math.abs(this.fling) < 4) this.fling = 0;
    }
    this.offset += travel;

    if (this.snapStep) {
      // 逐词推进：按节奏走一格；滚动速度把它加速（原 ScrollVelocity 的速度驱动保留在下面一行）
      if (now - this.lastAdvance > this.autoAdvanceMs && !this.reduce.matches) {
        this.offset -= this.snapStep;
        this.lastAdvance = now;
      }
      if (Math.abs(this.velocity) > 260) this.offset -= Math.sign(this.velocity) * this.snapStep * 0.03;
      const target = Math.round(this.offset / this.snapStep) * this.snapStep;
      this.renderOffset += (target - this.renderOffset) * smoother(delta, 85);
    } else {
      this.renderOffset = this.offset;
    }

    this.surge = Math.tanh(Math.abs(this.velocity) / 1600) * this.pace;
    this.render();
    requestAnimationFrame(this.frame);
  };

  render() {
    if (!this.copySize) this.measure();
    const size = this.copySize;
    if (!size) return;
    // 初次渲染时把相位拨到第一份内容的起点（wrap(-size,0,size) === 0）
    if (!this.started) { this.offset = size; this.renderOffset = size; this.started = true; }
    const v = wrap(-size, 0, this.renderOffset);
    if (this.axis === 'y') this.track.style.transform = `translate3d(0, ${v.toFixed(2)}px, 0)`;
    else this.track.style.transform = `translate3d(${v.toFixed(2)}px, 0, 0)`;
    if (this.skewWithVelocity && this.surge > 0.01) {
      const skew = -this.direction * this.skewWithVelocity * this.surge;
      this.track.style.setProperty('--sv-skew', `${skew.toFixed(2)}deg`);
    }
  }

  destroy() { cancelAnimationFrame(this.raf); }
}
