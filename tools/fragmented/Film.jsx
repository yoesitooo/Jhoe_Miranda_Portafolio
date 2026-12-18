import {useEffect,useRef,useState} from 'react'
import {useI18n} from '../../src/i18n/LangProvider'
import {useReducedMotion} from '../../src/lib/hooks'

export function Film(){
  const es=useI18n().lang==='es'
  const reduced=useReducedMotion()
  const canvas=useRef(), slider=useRef(), player=useRef()
  const [status,set]=useState('poster')
  const [playing,play]=useState(false)
  const [count,choose]=useState(14)
  useEffect(()=>{
    const controller=new AbortController()
    set('poster')
    if(!reduced) import('./film.js').then(async ({start})=>{
      const result=await start(canvas.current,slider.current,count,controller.signal,play)
      if(controller.signal.aborted)return
      player.current=result
      set('ready')
    }).catch(()=>{if(!controller.signal.aborted)set('lost')})
    return ()=>{controller.abort();player.current=null}
  },[count,reduced])
  return <figure className="study" data-scene="identity" data-status={status}>
    <div className="stage-surface">
      <img alt="" src="/still.png"/>
      {!reduced && <canvas key={count} ref={canvas} aria-hidden="true"/>}
    </div>
    <figcaption>
      <span>Fragmented Identity / {es?'Privado':'Private'}</span>
      {!reduced && <span className="forms">
        <button onClick={()=>player.current?.toggle()}>{playing?(es?'Pausa':'Pause'):(es?'Reproducir':'Play')}</button>
        <button onClick={()=>player.current?.reverse()}>{es?'Reversa':'Reverse'}</button>
        <button onClick={()=>player.current?.seek(.55)}>{es?'Rostro':'Face'}</button>
        <button onClick={()=>choose(count===14?21:14)}>{es?'Probar':'Try'} {count===14?21:14}</button>
      </span>}
      {!reduced && <input style={{width:'100%',accentColor:'#b8c1a3'}} type="range" min="0" max="1" step=".0001" defaultValue="0" ref={slider}
        aria-label={es?'Secuencia':'Sequence'} onInput={e=>player.current?.seek(e.target.valueAsNumber)}/>}
    </figcaption>
  </figure>
}
