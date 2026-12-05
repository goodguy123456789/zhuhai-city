/**
 * 门户（gate）行为
 * 桌面：五列链接，悬停/聚焦自左揭开媒体（视频懒播放），右侧竖排英文名与底部说明同步出现。
 *        —— 实测参考站：媒体块比列窄 56px，说明块底对齐并向上生长，时长约 0.35–0.55s。
 * 移动：五行为单开面板（Accordion），背景随展开项切换，展开项露出说明与入口。
 */
import { Accordion } from './components/ui.js';

function playVideo(panel, play) {
  const video = panel.querySelector('video');
  if (!video) return;
  if (play) {
    if (!video.dataset.started) {
      video.dataset.started = '1';
      video.load();
    }
    const p = video.play();
    if (p && typeof p.catch === 'function') p.catch(() => {});
  } else {
    video.pause();
  }
}

export function initGate(root = document) {
  const gate = root.querySelector('[data-gate]');
  if (!gate) return;

  const panels = [...gate.querySelectorAll('[data-gate-panel]')];
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const headline = gate.querySelector('.gate__headline');

  // 幕布边缘：标题在被媒体盖住的那一段用场域色渐隐，避免中文字被硬切成半个字
  const applyCut = panel => {
    if (!headline) return;
    const media = panel?.querySelector('.gate__media');
    if (!media) { clearCut(); return; }
    const hr = headline.getBoundingClientRect();
    const mr = media.getBoundingClientRect();
    const start = mr.left - hr.left;
    const end = mr.right - hr.left;
    // 只有媒体真的压到标题文字才启用
    if (end > 8 && start < hr.width) {
      gate.style.setProperty('--cut-a', `${Math.round(start)}px`);
      gate.style.setProperty('--cut-b', `${Math.round(end)}px`);
      gate.dataset.mask = '1';
    } else {
      clearCut();
    }
  };
  const clearCut = () => {
    gate.style.removeProperty('--cut-a');
    gate.style.removeProperty('--cut-b');
    delete gate.dataset.mask;
  };

  panels.forEach((panel, i) => {
    const key = panel.dataset.key || String(i);
    const enter = () => {
      panels.forEach(p => p.removeAttribute('data-active'));
      panel.setAttribute('data-active', '');
      // 参考站实测：悬停整栏会切换门扉的场域色与文字色（ref/recon/curtain/curtain.json）
      gate.dataset.active = key;
      applyCut(panel);
      if (!reduce) playVideo(panel, true);
    };
    const leave = () => {
      playVideo(panel, false);
      if (!gate.querySelector('.gate__panel[data-active]')) {
        delete gate.dataset.active;
        clearCut();
      }
    };
    panel.addEventListener('pointerenter', enter);
    panel.addEventListener('pointerleave', leave);
    panel.addEventListener('focus', enter);
    panel.addEventListener('blur', leave);

    // 键盘聚焦到列内链接时也揭开媒体
    panel.addEventListener('focusin', enter);
  });

  window.addEventListener('resize', () => {
    const active = gate.querySelector('.gate__panel[data-active]');
    if (active) applyCut(active);
  }, { passive: true });

  // ---- 移动端：单开面板（背景图与展开项同步）
  const mobile = gate.querySelector('[data-gate-mobile]');
  if (!mobile) return;

  const posters = [...gate.querySelectorAll('[data-gate-bg]')];
  const sync = index => {
    posters.forEach((img, i) => {
      if (i === index) img.setAttribute('data-active', '');
      else img.removeAttribute('data-active');
    });
  };

  new Accordion(mobile, {
    onChange: index => sync(index),
  });
  sync(0);
}
