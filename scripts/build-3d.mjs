// Rebuild the split 3D bundles (shared Three.js chunk + tiny lazy entry modules).
// Run from the repository root:
//   npm install --no-save --no-package-lock esbuild three@0.173.0
//   node scripts/build-3d.mjs
import { build } from 'esbuild';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

await build({
  entryPoints: {
    island: path.join(root, 'island/main.js'),
    jelly: path.join(root, 'jelly/main.js'),
    gummy: path.join(root, 'gummy/main.js')
  },
  bundle: true,
  outdir: path.join(root, 'assets/3d'),
  entryNames: '[name]',
  chunkNames: 'three-shared',
  splitting: true,
  format: 'esm',
  minify: true,
  target: ['es2020'],
  nodePaths: process.env.ESBUILD_NODE_PATHS ? [process.env.ESBUILD_NODE_PATHS] : [],
  legalComments: 'eof'
});

console.log('Built assets/3d/{three-shared,island,jelly,gummy}.js');
