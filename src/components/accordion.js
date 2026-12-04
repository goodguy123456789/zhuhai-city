/**
 * Accordion — adapted from shadcn/ui Accordion (MIT)
 * Source: ref/components/shadcn-accordion.tsx
 * Kept: the data-slot markup contract and the single/collapsible behaviour;
 * Radix primitives replaced with plain buttons + aria-expanded + data-state,
 * the panel height transition uses grid-template-rows 0fr -> 1fr.
 */

export function initAccordion(root) {
  const items = [...root.querySelectorAll('.acc__item')];
  const triggers = items.map((item) => ({
    item,
    trigger: item.querySelector('.acc__trigger'),
    panel: item.querySelector('.acc__panel'),
  }));

  const setState = ({ trigger, panel }, open) => {
    trigger.setAttribute('aria-expanded', String(open));
    trigger.dataset.slot = 'accordion-trigger';
    panel.dataset.state = open ? 'open' : 'closed';
  };

  triggers.forEach((entry, index) => {
    entry.trigger.dataset.slot = 'accordion-trigger';
    entry.panel.dataset.slot = 'accordion-content';
    setState(entry, index === 0 && entry.trigger.dataset.defaultOpen === 'true');
    entry.trigger.addEventListener('click', () => {
      const isOpen = entry.trigger.getAttribute('aria-expanded') === 'true';
      triggers.forEach((other) => setState(other, other === entry ? !isOpen : false));
    });
  });

  return {
    closeAll() { triggers.forEach((entry) => setState(entry, false)); },
  };
}
