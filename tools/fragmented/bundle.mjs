import { build } from 'vite'
import { readFileSync, writeFileSync, realpathSync } from 'node:fs'
import { resolve, relative, isAbsolute } from 'node:path'

const out = realpathSync('../PortfolioAssets/fragmented')
if (process.argv[2] && realpathSync(process.argv[2]) !== out) {
  throw Error('Only the dedicated external study directory is supported')
}
const rel = relative(realpathSync('.'), out)
if (!isAbsolute(rel) && !rel.startsWith('..\\') && !rel.startsWith('../')) {
  throw Error('Choose a private directory outside this project')
}
const result = await build({
  configFile: false, publicDir: false, logLevel: 'error',
  plugins: [{
    name: 'offline',
    resolveId(id) { if (id === 'private-data') return id },
    load(id) {
      if (id === 'private-data') return "export const payload=JSON.parse(document.querySelector('#models').textContent)"
    }
  }],
  build: { write: false, lib: {
    entry: resolve('tools/fragmented/viewer.js'), name: 'Study', formats: ['iife']
  }}
})
const js = result[0].output[0].code
const models = Object.fromEntries(['A','B','C'].map(key =>
  [key,readFileSync(resolve(out,key+'.glb')).toString('base64')]))
writeFileSync(resolve(out,'index.html'),`<!doctype html><html lang="es"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src file: data:; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'none'">
<body><script type="application/json" id="models">${JSON.stringify(models)}</script>
<script>${js.replaceAll('</script','<\\/script')}</script></body></html>`)
