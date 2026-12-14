import { build } from 'esbuild'
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
process.chdir(fileURLToPath(new URL('.', import.meta.url)))
const { outputFiles } = await build({
  entryPoints: ['src/main.ts'],
  bundle: true,
  minify: true,
  write: false,
  target: 'es2020',
  legalComments: 'none',
  charset: 'utf8',
})
const html = readFileSync('src/page.html', 'utf8')
  .replace('/*CSS*/', () => readFileSync('src/site.css', 'utf8'))
  .replace('/*APP*/', () => outputFiles[0].text.replace(/<\/script/gi, '<\\/script'))
const license = readFileSync('node_modules/three/LICENSE', 'utf8')
writeFileSync('../松溪山居.html', html + '\n<!-- Three.js\n' + license + '-->\n')
console.log('松溪山居.html', Math.round(Buffer.byteLength(html) / 1024), 'KiB')
