const fs=require('node:fs')
const assert=require('node:assert/strict')
const {projects}=require('../src/content/data.ts')
const pages=['/','/proyectos','/experiencia','/certificados','/educacion','/investigacion','/contacto',
  ...projects.map(p=>'/proyectos/'+p.id)]
const site=process.env.SITE_URL
assert.ok(site,'Build with SITE_URL first')
const map=fs.readFileSync('dist/sitemap.xml','utf8')
const titles=new Set()
for(const page of pages){
  const url=site+page
  const html=fs.readFileSync('dist'+page+(page==='/'?'':'/')+'index.html','utf8')
  titles.add(html.match(/<title>([^<]+)<\/title>/)[1])
  assert.match(html,/<meta name="description" content="[^"]+"/)
  assert.ok(html.includes('rel="canonical" href="'+url+'"'),page)
  assert.ok(html.includes('property="og:url" content="'+url+'"'))
  const image=html.match(/property="og:image" content="([^"]+)"/)[1]
  assert.ok(fs.existsSync('dist'+new URL(image).pathname),image)
  assert.ok(map.includes('<loc>'+url+'</loc>'))
}
assert.equal(titles.size,20)
assert.equal(map.match(/<loc>/g).length,20)
console.log('PASS 20 titles, descriptions, canonical, OG, sitemap')
