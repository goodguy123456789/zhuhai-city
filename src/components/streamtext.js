/**
 * Streaming text — adapted from Transitions.dev "Streaming text"
 * Source: ref/components/transitions-streaming-text.html
 * Kept: JS wraps each word in .t-stream-w, then reveals one word every
 * --stream-gap so it resolves through opacity + blur over --stream-fade.
 */

export function splitStreamWords(text) {
  // Chinese has no spaces: keep 2-character groups, punctuation and latin words intact.
  const tokens = text.match(/[A-Za-z0-9°¥:.\-]+|[\u4e00-\u9fa5]{1,3}|[，。：、—·→“”（）!?…]|\s+/g) || [text];
  return tokens;
}

export function streamText(el, text, { onDone } = {}) {
  el.textContent = '';
  const words = splitStreamWords(text);
  const spans = words.map((word, i) => {
    const span = document.createElement('span');
    span.className = 't-stream-w';
    span.textContent = word;
    if (i > 0 && /^[A-Za-z0-9]/.test(word)) span.style.marginLeft = '4px';
    el.appendChild(span);
    return span;
  });
  const gap = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--stream-gap')) || 26;
  const timers = [];
  spans.forEach((span, i) => {
    timers.push(window.setTimeout(() => span.classList.add('is-in'), 40 + i * gap));
  });
  if (onDone) timers.push(window.setTimeout(onDone, 40 + spans.length * gap + 200));
  return () => timers.forEach(clearTimeout);
}
