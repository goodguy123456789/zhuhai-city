/**
 * Nav dropdown morph — adapted from Transitions.dev "Dropdown menu morph"
 * Source: ref/components/transitions-dropdown.html
 * Kept: a closed surface grows into an open panel by animating width / height /
 * border-radius with the original bouncy open ease and slower close ease, while
 * the menu content cross-fades in from a slide + blur (--morph-* tokens).
 */

const MORPH_OPEN = { width: 900, height: 328 };

export function initDropdown({ nav, pop, triggers, panels }) {
  let openName = null;
  let closeTimer = 0;

  const geometry = (trigger, open) => {
    const navRect = nav.getBoundingClientRect();
    if (!open) {
      const r = trigger.getBoundingClientRect();
      return {
        left: Math.round(r.left - navRect.left),
        top: Math.round(r.top - navRect.top),
        width: Math.round(r.width),
        height: Math.round(r.height),
      };
    }
    const r = trigger.getBoundingClientRect();
    const pad = parseFloat(getComputedStyle(nav).paddingLeft) || 18;
    const width = Math.min(MORPH_OPEN.width, navRect.width - pad * 2);
    return {
      left: Math.round(pad),
      top: 60,
      width: Math.round(width),
      height: MORPH_OPEN.height,
    };
  };

  const applyGeometry = (g, open) => {
    pop.style.left = g.left + 'px';
    pop.style.top = g.top + 'px';
    pop.style.width = g.width + 'px';
    pop.style.height = g.height + 'px';
    pop.style.borderRadius = open ? 'var(--morph-r-open)' : 'var(--morph-r-closed)';
  };

  const close = () => {
    if (!openName) return;
    const trigger = triggers.get(openName);
    openName = null;
    pop.dataset.open = 'false';
    pop.setAttribute('aria-hidden', 'true');
    nav.classList.remove('is-menu-open');
    triggers.forEach((t) => t.setAttribute('aria-expanded', 'false'));
    if (trigger) applyGeometry(geometry(trigger, false), false);
    clearTimeout(closeTimer);
    closeTimer = window.setTimeout(() => {
      panels.forEach((p) => { p.hidden = true; });
    }, 260);
  };

  const open = (name, trigger) => {
    if (openName === name) return;
    clearTimeout(closeTimer);
    openName = name;
    panels.forEach((p) => { p.hidden = p.dataset.menuPanel !== name; });
    triggers.forEach((t) => t.setAttribute('aria-expanded', String(t === trigger)));
    const g = geometry(trigger, true);
    pop.style.transition = 'none';
    applyGeometry(geometry(trigger, false), false);
    void pop.offsetWidth;
    pop.style.transition = '';
    applyGeometry(g, true);
    pop.dataset.open = 'true';
    pop.setAttribute('aria-hidden', 'false');
    nav.classList.add('is-menu-open');
  };

  triggers.forEach((trigger, name) => {
    trigger.addEventListener('click', (event) => {
      event.stopPropagation();
      if (openName === name) close();
      else open(name, trigger);
    });
    trigger.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        open(name, trigger);
        const first = pop.querySelector(`[data-menu-panel="${name}"] a`);
        if (first) first.focus();
      }
    });
  });

  document.addEventListener('pointerdown', (event) => {
    if (!openName) return;
    if (pop.contains(event.target) || [...triggers.values()].some((t) => t.contains(event.target))) return;
    close();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && openName) {
      const trigger = triggers.get(openName);
      close();
      if (trigger) trigger.focus();
    }
  });

  window.addEventListener('resize', () => {
    if (!openName) return;
    const trigger = triggers.get(openName);
    if (trigger) applyGeometry(geometry(trigger, true), true);
  });

  return { open, close, isOpen: () => Boolean(openName) };
}
