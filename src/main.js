import { initBlurText } from './components/blurtext.js';
import { initAlbum } from './album.js';
import { initRealMap } from './real-map.js';
import { initCountUp } from './components/countup.js';
import { initDropdown } from './components/dropdown.js';
import { initAccordion } from './components/accordion.js';
import { initPlanner } from './planner.js';
import { initIslandDeck, initGuideOrb, initDayNight, initBridgeWave, initCoastAccordion, initPosterCompare } from './components/leibox-mounts.js';

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

/* ---------- nav scroll state ---------- */
const nav = $('[data-nav]');
const onScroll = () => {
  const scrolled = window.scrollY > 24;
  nav.classList.toggle('is-scrolled', scrolled);
};
onScroll();
window.addEventListener('scroll', onScroll, { passive: true });

/* ---------- dropdown morph ---------- */
const pop = $('#nav-pop');
const triggers = new Map($$('[data-menu-trigger]').map((el) => [el.dataset.menuTrigger, el]));
const panels = $$('[data-menu-panel]');
const dropdown = initDropdown({ nav, pop, triggers, panels });

/* ---------- mobile menu + accordion ---------- */
const burger = $('[data-burger]');
const mobileMenu = $('[data-mobile-menu]');
const accordion = mobileMenu ? initAccordion(mobileMenu) : null;
let menuOpen = false;

const closeMobile = () => {
  if (!menuOpen) return;
  menuOpen = false;
  burger.setAttribute('aria-expanded', 'false');
  burger.setAttribute('aria-label', '打开菜单');
  burger.classList.remove('is-open');
  const burgerIcon = burger.querySelector('[data-icon]');
  if (burgerIcon) burgerIcon.dataset.icon = 'menu';
  mobileMenu.classList.remove('is-open');
  document.body.classList.remove('is-locked');
  window.setTimeout(() => { mobileMenu.hidden = true; }, 260);
};

const openMobile = () => {
  menuOpen = true;
  const pipEl = document.querySelector('[data-pip]');
  if (pipEl) pipEl.classList.remove('is-in');
  dropdown.close();
  mobileMenu.hidden = false;
  requestAnimationFrame(() => mobileMenu.classList.add('is-open'));
  burger.setAttribute('aria-expanded', 'true');
  burger.setAttribute('aria-label', '关闭菜单');
  burger.classList.add('is-open');
  const burgerIcon = burger.querySelector('[data-icon]');
  if (burgerIcon) burgerIcon.dataset.icon = 'x';
  document.body.classList.add('is-locked');
};

if (burger && mobileMenu) {
  burger.addEventListener('click', () => (menuOpen ? closeMobile() : openMobile()));
  mobileMenu.addEventListener('click', (event) => {
    if (event.target.closest('a')) closeMobile();
  });
  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menuOpen) { closeMobile(); burger.focus(); }
  });
  matchMedia('(min-width: 861px)').addEventListener('change', (event) => {
    if (event.matches) closeMobile();
  });
}

/* ---------- blur text + reveal ---------- */
initBlurText();
const albumApi = initAlbum();
initRealMap(albumApi);
const revealTargets = $$('[data-reveal], .blur-text');
if ('IntersectionObserver' in window && !reduceMotion.matches) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-in');
      io.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  revealTargets.forEach((el) => io.observe(el));
} else {
  revealTargets.forEach((el) => el.classList.add('is-in'));
}

initCountUp();
initPlanner();
initIslandDeck();
initGuideOrb();
initDayNight();
initBridgeWave();
if (document.body.hasAttribute('data-page-transition')) {
  import('./page-wave.js').then(({ initPageWave }) => initPageWave());
}
initCoastAccordion();
initPosterCompare();

/* ---------- tiles: keep the mask on an inner icon so the tile gradient survives ---------- */
$$('.tile[data-icon]').forEach((tile) => {
  const icon = document.createElement('span');
  icon.dataset.icon = tile.dataset.icon;
  icon.setAttribute('aria-hidden', 'true');
  delete tile.dataset.icon;
  if (tile.title) { icon.title = tile.title; delete tile.title; }
  tile.appendChild(icon);
});

/* ---------- marquee: duplicate tracks for a seamless loop ---------- */
$$('[data-marquee] .tiles__track').forEach((track) => {
  track.innerHTML += track.innerHTML;
  track.querySelectorAll('[title]').forEach((el) => el.removeAttribute('title'));
});

/* ---------- pip video ---------- */
const pip = $('[data-pip]');
const pipVideo = pip ? $('.pip__video', pip) : null;
const pipAudio = pip ? $('.pip__audio', pip) : null;
const pipToggle = $('[data-pip-toggle]');
const pipSound = $('[data-pip-sound]');
const pipClose = $('[data-pip-close]');
let pipDismissed = false;
let soundOn = false;

const updateSoundUI = () => {
  if (!pipSound) return;
  const icon = pipSound.querySelector('[data-icon]');
  if (icon) icon.dataset.icon = soundOn ? 'volume-2' : 'volume-x';
  pipSound.setAttribute('aria-pressed', String(soundOn));
  pipSound.setAttribute('aria-label', soundOn ? '关闭海声' : '打开海声');
};

const setSound = (on) => {
  soundOn = on;
  updateSoundUI();
  if (!pipAudio) return;
  pipAudio.muted = !on;
  if (on) {
    pipAudio.play().catch(() => {
      soundOn = false;
      pipAudio.muted = true;
      updateSoundUI();
    });
  } else {
    pipAudio.pause();
  }
};

const setPipIcon = (playing) => {
  if (!pipToggle) return;
  const icon = pipToggle.querySelector('[data-icon]');
  if (icon) icon.dataset.icon = playing ? 'pause' : 'play';
  pipToggle.setAttribute('aria-label', playing ? '暂停短片' : '播放短片');
};

const showPip = () => {
  if (!pip || pipDismissed) return;
  pip.hidden = false;
  requestAnimationFrame(() => pip.classList.add('is-in'));
  pipVideo.play().then(() => setPipIcon(true)).catch(() => setPipIcon(false));
  setSound(true);
};

if (pip) {
  pipVideo.addEventListener('play', () => setPipIcon(true));
  pipVideo.addEventListener('pause', () => setPipIcon(false));
  window.addEventListener('scroll', () => {
    if (pipDismissed || pip.hidden) return;
    const footer = document.querySelector('.footer');
    const footerInView = footer && footer.getBoundingClientRect().top < window.innerHeight - 120;
    if (footerInView || menuOpen) {
      pip.classList.remove('is-in');
      window.setTimeout(() => { if (pipDismissed) pip.hidden = true; }, 240);
    } else {
      pip.classList.add('is-in');
    }
  }, { passive: true });
  pipToggle.addEventListener('click', () => {
    if (pipVideo.paused) {
      pipVideo.play().catch(() => {});
      if (soundOn && pipAudio) pipAudio.play().catch(() => {});
    } else {
      pipVideo.pause();
      if (pipAudio) pipAudio.pause();
    }
  });
  if (pipSound) {
    pipSound.addEventListener('click', () => {
      setSound(!soundOn);
      if (soundOn) pipVideo.play().catch(() => {});
    });
  }
  pipClose.addEventListener('click', () => {
    pipDismissed = true;
    pipVideo.pause();
    setSound(false);
    pip.classList.remove('is-in');
    window.setTimeout(() => { pip.hidden = true; }, 320);
  });
  $$('[data-pip-play]').forEach((trigger) => trigger.addEventListener('click', (event) => {
    event.preventDefault();
    pipDismissed = false;
    showPip();
    pipVideo.play().catch(() => {});
    setSound(true);
  }));
}

/* ---------- hero video: respect reduced motion and autoplay failures ---------- */
const heroVideo = $('.hero__video');
if (heroVideo) {
  if (reduceMotion.matches) {
    heroVideo.removeAttribute('autoplay');
    heroVideo.pause();
  } else {
    heroVideo.play().catch(() => {});
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) heroVideo.pause();
      else heroVideo.play().catch(() => {});
    });
  }
}

/* ---------- smooth anchor scroll with fixed nav offset ---------- */
$$('a[href^="#"]').forEach((a) => {
  a.addEventListener('click', (event) => {
    const id = a.getAttribute('href');
    if (!id || id === '#') return;
    const target = document.querySelector(id);
    if (!target) return;
    event.preventDefault();
    const top = target.getBoundingClientRect().top + window.scrollY - 64;
    window.scrollTo({ top, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
    history.replaceState(null, '', id);
    closeMobile();
  });
});

/* ---------- current year ---------- */
$$('[data-year]').forEach((el) => { el.textContent = String(new Date().getFullYear()); });
