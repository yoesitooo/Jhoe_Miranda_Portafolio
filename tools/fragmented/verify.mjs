import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
const read=async file=>{
 const b=readFileSync('../PortfolioAssets/mask-film/'+file)
 return (await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')).scene
}
function faces(mesh){
 const g=mesh.geometry, p=g.attributes.position
 const vertex=i=>[p.getX(i),p.getY(i),p.getZ(i)].map(x=>Math.round(x*32767)).join()
 const list=[]
 for(let i=0;i<g.index.count;i+=3){
 const ids=[0,1,2].map(k=>vertex(g.index.getX(i+k)))
 list.push([0,1,2].map(k=>[...ids.slice(k),...ids.slice(0,k)].join('/')).sort((a,b)=>a.localeCompare(b))[0])
 }
 return list.sort((a,b)=>a.localeCompare(b))
}
for(const file of ['study14.glb','study21.glb']){
 const a=await read(file),b=await read((process.argv.includes('--candidate')?'candidate/':'journey/')+file)
 assert.equal(a.children.length,b.children.length)
 for(const [i,m] of a.children.entries()){
 const n=b.children[i]
 assert.ok(m.matrix.equals(n.matrix))
 const x=faces(m),y=faces(n)
 assert.ok(x.length===y.length&&x.every((v,i)=>v===y[i]))
 }
 console.log(file,'poses and oriented triangles match after quantization')
}
