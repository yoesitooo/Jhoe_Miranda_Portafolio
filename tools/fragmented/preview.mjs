// Private build only. Never copy a study into public/ or dist/.
import {build,preview} from 'vite'
import {copyFileSync,realpathSync} from 'node:fs'
import {resolve,relative} from 'node:path'

const root=realpathSync('.')
const vault=realpathSync('../PortfolioAssets/mask-film')
const outDir=relative(root,vault)+'/site'
if(!outDir.startsWith('..'))throw Error('Expected an external directory')
const options={build:{outDir,emptyOutDir:false}}
if(process.argv.includes('--build')){
  await build({...options,plugins:[{
    name:'private-identity',enforce:'pre',
    transform(code,id){
      if(!id.endsWith('/src/experience/Stage.tsx'))return
      const source=code.replace('export function Stage(', 'function PublicStage(')
      if(source===code)throw Error('Stage interface changed')
      return source+`
        import {Film} from '../../tools/fragmented/Film.jsx'
        export function Stage({name='identity'}){
          return name==='identity'?<Film/>:<PublicStage name={name}/>
        }`
    }
  }]})
  for(const file of ['study14.glb','study21.glb']){
    copyFileSync(resolve(vault,file),resolve(outDir,file))
  }
  copyFileSync(resolve(vault,'../mask-01/front.png'),resolve(outDir,'still.png'))
}else{
  const server=await preview({...options,preview:{
    host:'127.0.0.1',port:5185,strictPort:true,cors:false,
    headers:{'Cache-Control':'no-store','Cross-Origin-Resource-Policy':'same-origin',
      'Referrer-Policy':'no-referrer','X-Robots-Tag':'noindex, nofollow',
      'Content-Security-Policy':"default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; frame-ancestors 'none'; form-action 'none'; base-uri 'none'"}
  },plugins:[{name:'local-only',configurePreviewServer(s){
    s.middlewares.use((req,res,next)=>{
      if(req.headers.host!=='127.0.0.1:5185'||req.headers['sec-fetch-site']==='cross-site'){
        res.statusCode=403;res.end();return
      }
      next()
    })
  }}]})
  server.printUrls()
}
