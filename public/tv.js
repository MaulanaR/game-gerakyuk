import {openStream,sensor} from './sensor.js?v=9'
import {pipeline} from './pipeline.js?v=9'
import {command} from './body.js'
const $=id=>document.getElementById(id)
const dock=$('dock'),video=dock.querySelector('video'),dialog=document.querySelector('dialog')
let reader,stream,session=0,focus,previous='',begin=0,locked=false,clearSince=0,listener,timer
export const tvStream=()=>stream
export function subscribe(sub){
 listener=sub
 if(stream)sub.preview(stream)
 return ()=>{if(listener===sub)listener=null}
}
export function gesture(hand){
 if(!hand)return ''
 const raised=[8,12,16,20].filter(k=>hand[k].y<hand[k-2].y&&hand[k].y<hand[0].y).length
 if(raised<3)return ''
 const x=1-hand[9].x
 return x<.33?'Kiri':x>.67?'Kanan':'Pilih'
}
function targets(){
 const list=dialog.open?[...$('content').querySelectorAll('button'),$('close')]:[...document.querySelectorAll('button.card'),$('help'),$('sound'),$('off')]
 return list.filter(b=>b.offsetWidth&&!b.disabled)
}
export function mark(el){
 if(dock.hidden&&el)return
 focus?.classList.remove('highlight');focus=el
 if(!el)return
 el.classList.add('highlight')
 el.scrollIntoView({block:el.classList.contains('card')?'center':'nearest'})
}
export function syncTV(){
 if(dock.hidden)return
 const playing=!$('race').hidden&&!dialog.open
 if(playing!==dock.classList.contains('sleep')){
  previous='';locked=true;clearSince=0;$('backHint').hidden=true
 }
 dock.classList.toggle('sleep',playing)
 if(playing){mark(null);return}
 const parent=dialog.open?dialog:document.body
 if(dock.parentNode!==parent)parent.append(dock)
 const list=targets()
 if(!list.includes(focus))mark(list.find(b=>b.classList.contains('primary'))||list[0])
}
export function disableTV(){
 session++;clearTimeout(timer);reader?.close();reader=null;delete document.body.dataset.tracking;stream?.getTracks().forEach(t=>t.stop());stream=null
 video.srcObject=null;dock.hidden=true;document.body.append(dock);mark(null)
 $('backHint').hidden=true;$('tv').setAttribute('aria-pressed','false')
}
function navigate(frame,playing,sfx){
 const {found,palms,now}=frame
 const poses=found.filter(p=>p.kind==='body')
 let action=poses.map(command).find(Boolean)||''
 if(playing){
  // Short sports swings never leave a game.
  action=poses.some(p=>command(p)==='Kembali')?'Kembali':''
 }else if(!action&&!poses.some(p=>p.left||p.right)){
  action=palms.map(gesture).find(Boolean)||''
 }
 if(action!==previous){
  if(action&&!locked&&!playing)document.dispatchEvent(new Event('menu-navigation'))
  begin=now;previous=action
 }
 if(!action){
  if(!clearSince)clearSince=now
  if(now-clearSince>240)locked=false
 }else clearSince=0
 const delay=playing?1700:action==='Kembali'?1100:action==='Pilih'?900:500
 const amount=action&&!locked?Math.max(0,(now-begin)/delay):0
 if(playing&&!action&&$('backHint').hidden)return
 $('hold').value=amount
 $('gesture').textContent=locked?'Turunkan tangan':action?'Tahan • '+action:'Angkat atau rentangkan tangan'
 $('backHint').hidden=!playing||amount<.24
 if(playing&&amount>=.24)$('backHint').textContent='Tahan untuk jeda • '+Math.round(amount*100)+'%'
 if(amount<1)return
 const list=targets()
 if(action==='Kembali'){
  locked=true
  if(playing)$('pause').click()
  else if($('quit'))$('quit').click()
  else if(dialog.open)$('close').click()
  else mark(list[0])
 }else if(action==='Pilih'){
  locked=true;focus?.click()
 }else{
  const next=list[(list.indexOf(focus)+(action==='Kiri'?-1:1)+list.length)%list.length]
  mark(next);begin=now+180
 }
 syncTV();sfx('click')
}
export async function enableTV(fail,sfx){
 if(!dock.hidden)return
 const id=++session
 dock.hidden=false;$('gesture').textContent='Menyiapkan kamera…';$('tv').setAttribute('aria-pressed','true')
 syncTV()
 function abort(e){if(id===session){disableTV();fail(e)}}
 try{
  const source=await openStream()
  if(id!==session){source.getTracks().forEach(t=>t.stop());return}
  stream=source;video.srcObject=source;listener?.preview(source);await video.play()
  if(id!==session)return
  const read=reader=pipeline(video,sensor)
  previous='';locked=false
  let lastFrame=-1
  async function tick(){
   if(id!==session)return
   try{
    if(!stream.active)throw Error('Kamera terputus')
    const playing=!$('race').hidden&&!dialog.open
    if(document.hidden||(playing&&!listener)){timer=setTimeout(tick,180);return}
    const start=performance.now()
    if(video.readyState>=2&&video.currentTime!==lastFrame){
     lastFrame=video.currentTime
     const current=listener
     const frame=await read.next(!playing,current?.count||1,current?.withHands)
     if(id!==session)return
     if(performance.now()-start<1200&&current===listener&&!document.hidden&&playing===(!$('race').hidden&&!dialog.open)){
      current?.update(frame)
      if(!playing)syncTV()
      if(playing===(!$('race').hidden&&!dialog.open))navigate(frame,playing,sfx)
     }
    }
    // Allow the browser to draw between inferences, even on slow phones.
    const spent=performance.now()-start
    timer=setTimeout(tick,Math.max(12,spent*(read.offThread ? .13 : .65),(playing?74:115)-spent))
   }catch(e){abort(e)}
  }
  tick()
 }catch(e){abort(e)}
}
