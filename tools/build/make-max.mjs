// Generates max.html — the "all effects" variant of index.html:
// classic layout + sailing TOC rail + the day/night WebGL wave section.
// index.html stays the classic baseline; sail.html is the rail-only variant.
import { readFile, writeFile } from 'node:fs/promises';

const source = await readFile('../../index.html', 'utf8');
const daynight = await readFile('./daynight-section.html', 'utf8');
const bridge = await readFile('./bridge-section.html', 'utf8');
const keepsakes = await readFile('./keepsakes-section.html', 'utf8');
let html = source;

html = html.replace('<body>', '<body class="sail-mode" data-page-transition>');
html = html.replace('</main>', keepsakes + '</main>');

html = html.replace(
  '<a class="skip" href="#main">跳到主要内容</a>',
  `<a class="skip" href="#main">跳到主要内容</a>

<!-- 帆船目录（LeiBox sailing-toc 适配）：船沿虚线随滚动航行，点击跳转章节 -->
<nav class="sail-toc" data-sail-toc aria-label="帆船目录">
  <div class="sail-toc__rail" data-sail-rail></div>
  <ul class="sail-links" data-sail-links></ul>
</nav>`,
);

html = html.replace(
  '  <!-- ============ 6 · GUIDE ============ -->',
  daynight + bridge + '  <!-- ============ 6 · GUIDE ============ -->',
);

html = html.replace(
  '<a class="nav__text-link" href="#practical">实用信息</a>',
  '<a class="nav__text-link" href="#daynight">日与夜</a>\n      <a class="nav__text-link" href="#practical">实用信息</a>',
);

html = html.replace(
  '<span class="version-links">经典版 · <a href="sail.html">帆船版</a> · <a href="max.html">全效版</a></span>',
  '<span class="version-links"><a href="index.html">经典版</a> · <a href="sail.html">帆船版</a> · 全效版</span>',
);

html = html.replace(
  '<script type="module" src="src/main.js"></script>',
  '<script type="module" src="src/main.js"></script>\n<script type="module" src="src/sail-toc.js"></script>',
);

await writeFile('../../max.html', html);
console.log('max.html written');
