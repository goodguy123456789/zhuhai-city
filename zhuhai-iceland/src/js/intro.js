/**
 * 开场下潜：一进首页先播 4 秒「渔女 → 穿水 → 水底」，播完/跳过再露出门扉。
 * - 会话内只播一次（sessionStorage），避免返回首页时反复打断
 * - 尊重 prefers-reduced-motion：直接跳过
 * - 视频失败或超时都会放行，绝不把页面锁死
 */

const SEEN_KEY = 'zhuhai-intro-seen';
const MAX_WAIT = 9000;

export function runIntro() {
  const root = document.querySelector('[data-intro]');
  if (!root) return Promise.resolve({ shown: false, reason: 'missing' });

  const finishNow = reason => {
    try { sessionStorage.setItem(SEEN_KEY, '1'); } catch { /* 隐私模式忽略 */ }
    document.documentElement.classList.remove('intro-lock');
    root.classList.add('is-out');
    window.setTimeout(() => root.remove(), 620);
    return { shown: true, reason };
  };

  let seen = false;
  try { seen = sessionStorage.getItem(SEEN_KEY) === '1'; } catch { /* 忽略 */ }
  if (seen || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    root.remove();
    return Promise.resolve({ shown: false, reason: seen ? 'seen' : 'reduced-motion' });
  }

  const video = root.querySelector('[data-intro-video]');
  const label = root.querySelector('[data-intro-progress]');
  document.documentElement.classList.add('intro-lock');

  return new Promise(resolve => {
    let settled = false;

    const done = reason => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve(finishNow(reason));
    };

    const onSkip = () => done('skip');
    const onKey = event => {
      if (event.key === 'Escape' || event.key === ' ' || event.key === 'Enter') done('key');
    };
    const onWheel = () => done('wheel');
    const onTouch = () => done('touch');

    const cleanup = () => {
      root.removeEventListener('click', onSkip);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchmove', onTouch);
    };

    root.addEventListener('click', onSkip);
    window.addEventListener('keydown', onKey);
    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('touchmove', onTouch, { passive: true });
    window.setTimeout(() => done('timeout'), MAX_WAIT);

    if (!video) { window.setTimeout(() => done('no-video'), 900); return; }

    const tick = () => {
      if (!label || !Number.isFinite(video.duration) || !video.duration) return;
      const pct = Math.min(100, Math.round((video.currentTime / video.duration) * 100));
      label.textContent = String(pct).padStart(2, '0');
    };

    video.addEventListener('timeupdate', tick);
    video.addEventListener('ended', () => done('ended'));
    video.addEventListener('error', () => done('error'), { once: true });

    // 先在渔女全景上停一拍（约 0.7s），再略慢速播放下潜，避免一上来就出画
    const begin = () => {
      video.playbackRate = 0.9;
      const play = video.play();
      if (play?.catch) {
        play.catch(() => {
          // 自动播放被拦：保留海报 1.2 秒后放行
          window.setTimeout(() => done('autoplay-blocked'), 1200);
        });
      }
    };

    if (video.readyState >= 2) window.setTimeout(begin, 700);
    else video.addEventListener('loadeddata', () => window.setTimeout(begin, 700), { once: true });
  });
}
