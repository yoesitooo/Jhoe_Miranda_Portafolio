// Private build only. Never copy a study into public/ or dist/.
import {pack} from './pack.mjs'
import {build,preview} from 'vite'
import {realpathSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {resolve,relative} from 'node:path'

const root=realpathSync('.')
const vault=realpathSync('../PortfolioAssets/mask-film')
const release=process.argv.includes('--candidate')
const port=release?5187:5186
const outDir=relative(root,vault)+(release?'/candidate':'/journey')
if(!outDir.startsWith('..'))throw Error('Expected an external directory')
const options={build:{outDir,emptyOutDir:false}}
if(process.argv.includes('--build')){
  await build({...options,plugins:[{
    name:'private-identity',enforce:'pre',
    transformIndexHtml(html){
      return html.replace(/<link[^>]*href="https:[^>]+>/g,'')
    },
    transform(code,id){
      if(id.endsWith('/src/experience/portrait.ts')){
        return "export {portrait} from '../../tools/fragmented/scroll.js'"
      }
      if(!id.endsWith('/src/experience/Stage.tsx'))return
      return code.replace('Escultura provisional','Máscara · Desplázate').replace('Provisional sculpture','Mask · Scroll')
        .replace("name === 'identity' && active","false && active")
        .replace('src={`/studies/${name}.jpg`}',"src={name==='identity'?'/still.jpg':'/studies/'+name+'.jpg'}")
    }
  }]})
  for(const file of ['study14.glb','study21.glb']){
    await pack(resolve(vault,file),resolve(outDir,file))
  }
  const ffmpeg=process.env.FFMPEG||resolve('node_modules/.phaseqa/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe')
  execFileSync(ffmpeg,['-loglevel','error','-y','-i',resolve(vault,'../mask-01/front.png'),
    '-frames:v','1','-vf','scale=720:720','-q:v','4',resolve(outDir,'still.jpg')])
}else{
  const server=await preview({...options,preview:{
    host:'127.0.0.1',port,strictPort:true,cors:false,
    headers:{'Cache-Control':'no-store','Cross-Origin-Resource-Policy':'same-origin',
      'Referrer-Policy':'no-referrer','X-Robots-Tag':'noindex, nofollow',
      'Content-Security-Policy':"default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; frame-ancestors 'none'; form-action 'none'; base-uri 'none'"}
  },plugins:[{name:'local-only',configurePreviewServer(s){
    s.middlewares.use((req,res,next)=>{
      if(req.headers.host!=='127.0.0.1:'+port||req.headers['sec-fetch-site']==='cross-site'){
        res.statusCode=403;res.end();return
      }
      next()
    })
  }}]})
  server.printUrls()
}
