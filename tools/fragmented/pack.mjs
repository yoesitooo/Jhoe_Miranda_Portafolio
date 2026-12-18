// Only for the tightly packed position/normal/index streams exported by stone.py.
import {readFileSync,writeFileSync} from 'node:fs'
import {MeshoptEncoder as encoder} from 'meshoptimizer'

export async function pack(source,destination){
  await encoder.ready
  const bin=readFileSync(source)
  const end=20+bin.readUInt32LE(12)
  const doc=JSON.parse(bin.toString('utf8',20,end))
  const chunks=[]
  const ext='EXT_meshopt_compression'
  let bytes=0,raw=0
  const positions=new Set(doc.meshes.map(m=>m.primitives[0].attributes.POSITION))
  // Reorder vertex fetches and triangle strips together without changing topology.
  for(const mesh of doc.meshes){
    const {indices,attributes}=mesh.primitives[0]
    const view=i=>doc.bufferViews[doc.accessors[i].bufferView]
    const offset=i=>bin.byteOffset+end+8+(view(i).byteOffset||0)
    const ids=new Uint16Array(bin.buffer,offset(indices),doc.accessors[indices].count)
    const order=Uint32Array.from(ids)
    const [remap,unique]=encoder.reorderMesh(order,true,true)
    ids.set(order)
    for(const i of [attributes.POSITION,attributes.NORMAL]){
      if(unique!==doc.accessors[i].count)throw Error('Unexpected unused vertices')
      const values=new Float32Array(bin.buffer,offset(i),3*unique)
      const original=values.slice()
      for(let k=0;k<unique;k++)values.set(original.subarray(3*k,3*k+3),3*remap[k])
    }
  }
  doc.accessors.forEach((a,i)=>{
    const v=doc.bufferViews[a.bufferView]
    const offset=end+8+(v.byteOffset||0)
    const index=a.type==='SCALAR',position=positions.has(i)
    if(v.buffer!==0||v.byteStride||a.byteOffset||a.componentType!==(index?5123:5126))throw Error('Unexpected layout')
    let stream=bin.subarray(offset,offset+v.byteLength)
    const stride=index?2:position?8:4
    if(!index){
      const scale=position?32767:127
      const values=new Float32Array(bin.buffer,bin.byteOffset+offset,3*a.count)
      const out=position?new Int16Array(4*a.count):new Int8Array(4*a.count)
      for(let j=0;j<values.length;j++){
        if(Math.abs(values[j])>1.00001)throw Error('Value outside normalized range')
        out[j+Math.floor(j/3)]=Math.round(scale*values[j])
      }
      stream=new Uint8Array(out.buffer)
      a.normalized=true
      a.componentType=position?5122:5120
      for(const key of ['min','max'])if(a[key])a[key]=a[key].map(x=>Math.round(scale*x))
      v.byteStride=stride
    }
    const mode=index?'TRIANGLES':'ATTRIBUTES'
    const part=encoder.encodeGltfBuffer(stream,a.count,stride,mode)
    v.extensions={[ext]:{mode,buffer:0,byteOffset:bytes,byteLength:part.length,byteStride:stride,count:a.count}}
    v.buffer=1;v.byteOffset=raw;v.byteLength=stream.length
    raw+=stream.length+(4-stream.length%4)%4
    const pad=Buffer.alloc((4-part.length%4)%4)
    chunks.push(part,pad)
    bytes+=part.length+pad.length
  })
  doc.buffers=[{byteLength:bytes},{byteLength:raw,extensions:{[ext]:{fallback:true}}}]
  doc.extensionsUsed=doc.extensionsRequired=[ext,'KHR_mesh_quantization']
  const json=Buffer.from(JSON.stringify(doc))
  const size=json.length+(4-json.length%4)%4
  const header=Buffer.alloc(28+size,32)
  header.write('glTF');header.writeUInt32LE(2,4);header.writeUInt32LE(header.length+bytes,8)
  header.writeUInt32LE(size,12);header.write('JSON',16);json.copy(header,20)
  header.writeUInt32LE(bytes,size+20);header.write('BIN\0',size+24)
  writeFileSync(destination,Buffer.concat([header,...chunks]))
  console.log(bin.length,'->',header.length+bytes)
}
