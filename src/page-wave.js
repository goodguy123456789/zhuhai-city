/**
 * Full-screen page transition for the "all effects" version.
 *
 * Uses the same MIT distortion-waves engine as the day/night cards, but mounted
 * once as a fixed overlay sized to the viewport: a dark "leaving" layer is
 * revealed into the destination version's card by a vertical water wave, then
 * the browser navigates. If WebGL or the engine is unavailable the link works
 * normally.
 */
import { mount } from './vendor/leibox/distortion-waves.js';

const VERSIONS = {
  'index.html': { title: '经典版', sub: '回到克制的那一版', tone: '#0B1512' },
  'sail.html': { title: '帆船版', sub: '跟着船走', tone: '#082018' },
  'max.html': { title: '全效版', sub: '把所有效果打开', tone: '#140B2E' },
};

const screen = ({ title, sub, tone, leaving }) => `
  <div class="page-wave__screen" style="--tone:${tone}">
    <p class="page-wave__kicker">${leaving ? 'ZHUHAI · 正在离开' : 'ZHUHAI · 即将抵达'}</p>
    <h2 class="page-wave__title">${title}</h2>
    <p class="page-wave__sub">${sub}</p>
  </div>`;

export function initPageWave() {
  if (!document.body.hasAttribute('data-page-transition')) return null;
  const links = [...document.querySelectorAll('.version-links a')];
  if (!links.length) return null;

  let host = null;
  let component = null;
  let target = null;
  let navigating = false;
  let fallback = 0;

  const build = () => {
    host = document.createElement('div');
    host.className = 'page-wave';
    host.hidden = true;
    host.setAttribute('aria-hidden', 'true');
    document.body.append(host);

    component = mount(host, {
      type: 'vertical',
      palette: 'green',
      showControls: false,
      revealed: false,
      onFinish: (revealed) => {
        if (revealed && target && !navigating) {
          navigating = true;
          window.location.href = target;
        }
      },
    });

    const style = document.createElement('style');
    style.textContent = `
      .motion-frame, .motion-body { width: 100vw !important; height: 100vh !important; transform: none !important; }
      .dw-scene { position: absolute !important; inset: 0 !important; width: 100vw !important; height: 100vh !important; min-height: 0 !important; padding: 0 !important; background: #040807 !important; display: block !important; }
      .dw-stage { position: absolute !important; inset: 0 !important; width: 100vw !important; height: 100vh !important; display: block !important; }
      .dw-card { position: absolute !important; inset: 0 !important; width: 100vw !important; height: 100vh !important; max-width: none !important; border-radius: 0 !important; background: #040807 !important; }
      .dw-layer { position: absolute !important; inset: 0 !important; height: 100% !important; }
      .dw-overlay, .dw-controls { display: none !important; }
      .page-wave__screen { position: absolute; inset: 0; display: flex; flex-direction: column; justify-content: center; align-items: flex-start; gap: 10px; padding: 8vw; background: radial-gradient(90% 120% at 20% 10%, rgba(43,217,163,.16), transparent 60%), linear-gradient(160deg, var(--tone), #030605 70%); color: #fff; font-family: "Noto Sans SC", "PingFang SC", sans-serif; }
      .page-wave__kicker { font-family: Inter, sans-serif; font-size: 11px; letter-spacing: .18em; color: rgba(255,255,255,.5); }
      .page-wave__title { margin: 0; font-size: clamp(56px, 9vw, 132px); font-weight: 300; letter-spacing: -.03em; line-height: 1.05; }
      .page-wave__sub { margin: 0; font-size: 16px; color: rgba(255,255,255,.6); }
    `;
    component.root.append(style);
    return component;
  };

  const setLayers = (href) => {
    const name = href.split('/').pop();
    const data = VERSIONS[name] || { title: '珠海', sub: '换一版看看', tone: '#0B1512' };
    const content = component.root.querySelector('[data-dw-layer="content"]');
    const revealed = component.root.querySelector('[data-dw-layer="revealed"]');
    if (content) content.innerHTML = screen({ title: '珠海', sub: '正在切换版本', tone: '#050A08', leaving: true });
    if (revealed) revealed.innerHTML = screen({ ...data, leaving: false });
  };

  const close = () => {
    if (!host) return;
    window.clearTimeout(fallback);
    target = null;
    host.hidden = true;
    host.classList.remove('is-in');
    document.body.classList.remove('is-locked');
    // Re-mount on the next click so the wave starts from the closed state again.
    component?.destroy?.();
    host.remove();
    host = null;
    component = null;
  };

  const open = (href) => {
    if (component && navigating) return;
    if (!component) build();
    target = href;
    navigating = false;
    setLayers(href);
    host.hidden = false;
    document.body.classList.add('is-locked');
    requestAnimationFrame(() => {
      host.classList.add('is-in');
      const cta = component.root.querySelector('[data-dw-cta]');
      if (cta) cta.click();
      else window.location.href = target;
    });
    // If the engine never reports completion (blocked GL, tab hidden), still go.
    fallback = window.setTimeout(() => {
      if (target && !navigating) {
        navigating = true;
        window.location.href = target;
      }
    }, 3400);
  };

  links.forEach((link) => {
    link.addEventListener('click', (event) => {
      const href = link.getAttribute('href');
      if (!href) return;
      event.preventDefault();
      try {
        open(href);
      } catch (error) {
        console.warn('page wave unavailable', error);
        window.location.href = href;
      }
    });
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !navigating) close();
  });

  return { close };
}
