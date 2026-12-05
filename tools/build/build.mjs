// Bundles the LeiBox vanilla packages (TypeScript entries + shared motion runtime)
// into browser ESM files used by the site. Run: npm install && npm run build
import { build } from 'esbuild';
import { mkdir } from 'node:fs/promises';

await mkdir('../../src/vendor/leibox', { recursive: true });

const entries = [
  ['../../src/components/leibox/card-swap/CardSwap.ts', '../../src/vendor/leibox/card-swap.js'],
  ['../../src/components/leibox/thinking-orb/ThinkingOrb.ts', '../../src/vendor/leibox/thinking-orb.js'],
  ['../../src/components/leibox/distortion-waves/DistortionWaves.ts', '../../src/vendor/leibox/distortion-waves.js'],
];

for (const [entry, outfile] of entries) {
  await build({
    entryPoints: [entry],
    outfile,
    bundle: true,
    format: 'esm',
    target: ['chrome100', 'safari15', 'firefox100'],
    legalComments: 'inline',
    logLevel: 'info',
  });
}
console.log('LeiBox bundles written to src/vendor/leibox');
