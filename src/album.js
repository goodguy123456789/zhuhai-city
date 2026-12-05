/**
 * Photo album + lightbox.
 * Buttons in the masonry grid open a full-screen viewer; arrows, keyboard and
 * Esc work, and focus returns to the thumbnail on close.
 */
export function initAlbum() {
  const shots = [...document.querySelectorAll('[data-shot]')];
  const lightbox = document.querySelector('[data-lightbox]');
  if (!shots.length || !lightbox) return null;

  const image = lightbox.querySelector('[data-lb-img]');
  const title = lightbox.querySelector('[data-lb-title]');
  const tip = lightbox.querySelector('[data-lb-tip]');
  const closeBtn = lightbox.querySelector('[data-lb-close]');
  const prevBtn = lightbox.querySelector('[data-lb-prev]');
  const nextBtn = lightbox.querySelector('[data-lb-next]');

  let index = 0;
  let open = false;
  let lastFocus = null;
  let hideTimer = 0;

  const render = (next) => {
    index = (next + shots.length) % shots.length;
    const shot = shots[index];
    const thumb = shot.querySelector('img');
    image.src = shot.dataset.src || thumb?.src || '';
    image.alt = thumb?.alt || shot.dataset.title || '';
    title.textContent = shot.dataset.title || '';
    tip.textContent = shot.dataset.tip || '';
    // keep the next image warm
    const neighbour = shots[(index + 1) % shots.length];
    if (neighbour?.dataset.src) { const pre = new Image(); pre.src = neighbour.dataset.src; }
  };

  const openAt = (i) => {
    window.clearTimeout(hideTimer);
    if (!open) {
      lastFocus = document.activeElement;
      open = true;
      lightbox.hidden = false;
      document.body.classList.add('is-locked');
      requestAnimationFrame(() => lightbox.classList.add('is-in'));
    }
    render(i);
    closeBtn.focus({ preventScroll: true });
  };

  const close = () => {
    if (!open) return;
    open = false;
    lightbox.classList.remove('is-in');
    document.body.classList.remove('is-locked');
    hideTimer = window.setTimeout(() => { lightbox.hidden = true; }, 200);
    if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus({ preventScroll: true });
  };

  shots.forEach((shot, i) => shot.addEventListener('click', () => openAt(i)));
  closeBtn.addEventListener('click', close);
  prevBtn.addEventListener('click', () => render(index - 1));
  nextBtn.addEventListener('click', () => render(index + 1));
  lightbox.addEventListener('click', (event) => { if (event.target === lightbox) close(); });

  document.addEventListener('keydown', (event) => {
    if (!open) return;
    if (event.key === 'Escape') { event.preventDefault(); close(); return; }
    if (event.key === 'ArrowLeft') { event.preventDefault(); render(index - 1); return; }
    if (event.key === 'ArrowRight') { event.preventDefault(); render(index + 1); return; }
    if (event.key !== 'Tab') return;
    const focusable = [closeBtn, prevBtn, nextBtn];
    const current = focusable.indexOf(document.activeElement);
    if (current === -1) { event.preventDefault(); closeBtn.focus(); return; }
    if (event.shiftKey && current === 0) { event.preventDefault(); focusable[focusable.length - 1].focus(); }
    else if (!event.shiftKey && current === focusable.length - 1) { event.preventDefault(); focusable[0].focus(); }
  });

  return { openAt, close };
}


/** Wire the schematic photo-spot map to the album lightbox. */
export function initSpotMap(album, root = document) {
  const pins = [...root.querySelectorAll('[data-pin]')];
  if (!pins.length || !album) return null;
  pins.forEach((pin) => {
    const index = Number(pin.dataset.pin);
    const open = () => album.openAt(index);
    pin.addEventListener('click', open);
    pin.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      open();
    });
  });
  return pins.length;
}
