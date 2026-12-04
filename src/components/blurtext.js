/**
 * BlurText — adapted from React Bits (MIT + Commons Clause)
 * Source: ref/components/reactbits-blurtext.jsx
 * Mechanism kept: split the heading into segments, each segment enters through
 * three keyframe stages (blur -> near-blur -> sharp) with a stagger.
 */

export function initBlurText(root = document) {
  const headings = [...root.querySelectorAll('.blur-text')];
  for (const heading of headings) {
    if (heading.dataset.blurReady === 'true') continue;
    let index = 0;
    const walk = (node, parent) => {
      for (const child of [...node.childNodes]) {
        if (child.nodeType === Node.TEXT_NODE) {
          const text = child.textContent;
          if (!text.trim()) continue;
          const frag = document.createDocumentFragment();
          for (const ch of text) {
            if (/\s/.test(ch)) { frag.appendChild(document.createTextNode(ch)); continue; }
            const span = document.createElement('span');
            span.className = 'bt-seg';
            span.style.setProperty('--i', String(index++));
            span.textContent = ch;
            frag.appendChild(span);
          }
          child.replaceWith(frag);
        } else if (child.nodeType === Node.ELEMENT_NODE && child.tagName !== 'BR') {
          walk(child, parent);
        }
      }
    };
    walk(heading, heading);
    heading.dataset.blurReady = 'true';
  }
}

export function revealBlurText(heading) {
  heading.classList.add('is-in');
}
