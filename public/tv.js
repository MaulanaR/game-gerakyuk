const $=id=>document.getElementById(id)
const dock=$('dock'),video=dock.querySelector('video'),dialog=document.querySelector('dialog')
let stream,detector,session=0,focus,previous,begin,locked=false,clearSince=0
export const tvStream=()=>stream
export function gesture(hand){
 if(!hand)return ''
 const raised=[8,12,16,20].filter(k=>hand[k].y<hand[k-2].y&&hand[k].y<hand[0].y).length
 if(raised<3)return ''
 const x=1-hand[9].x
 return x<.33?'Kiri':x>.67?'Kanan':'Pilih'
}
function targets(){
 const list=dialog.open?[...$('content').querySelectorAll('button'),$('close')]:[$('play'),$('help'),$('sound'),...document.querySelectorAll('button.card'),$('off')]
 return list.filter(b=>b.offsetWidth&&!b.disabled)
}
export function mark(el){
 if(dock.hidden&&el)return
 focus?.classList.remove('highlight');focus=el
 if(!el)return
 el.classList.add('highlight')
 el.scrollIntoView({block:'nearest'})
}
export function syncTV(){
 if(dock.hidden)return
 const playing=!$('race').hidden&&!dialog.open
 dock.classList.toggle('sleep',playing)
 if(playing){mark(null);return}
 const parent=dialog.open?dialog:document.body
 if(dock.parentNode!==parent)parent.append(dock)
 const list=targets()
 if(!list.includes(focus))mark(list.find(b=>b.classList.contains('primary'))||list[0])
}
export function disableTV(){
 session++;stream?.getTracks().forEach(t=>t.stop());stream=null
 video.srcObject=null;dock.hidden=true;document.body.append(dock);mark(null)
 $('tv').setAttribute('aria-pressed','false')
}
$('off').onclick=disableTV
export async function enableTV(fail,beep){
 if(!dock.hidden){disableTV();return}
 const id=++session
 dock.hidden=false;$('gesture').textContent='Menyiapkan kamera…';$('tv').setAttribute('aria-pressed','true')
 syncTV()
 try{
  const source=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:'user',width:{ideal:640},height:{ideal:480}}})
  if(id!==session){source.getTracks().forEach(t=>t.stop());return}
  stream=source;video.srcObject=source;await video.play()
  if(id!==session)return
  if(!detector){
   const {HandLandmarker,FilesetResolver}=await import('./vision_bundle.mjs')
   const files=await FilesetResolver.forVisionTasks('./wasm')
   detector=await HandLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:'./hand.task'},numHands:1,runningMode:'VIDEO',minHandDetectionConfidence:.45})
  }
  const canvas=document.createElement('canvas');canvas.width=320;canvas.height=Math.round(320*video.videoHeight/video.videoWidth)
  const ctx=canvas.getContext('2d')
  previous='';locked=false
  function tick(){
   if(id!==session)return
   try{
    if(!stream.active)throw Error()
    if(document.hidden||dock.classList.contains('sleep')){setTimeout(tick,220);return}
    syncTV()
    ctx.drawImage(video,0,0,canvas.width,canvas.height)
    const now=performance.now()
    const action=gesture(detector.detectForVideo(canvas,now).landmarks[0])
    if(action!==previous){begin=now;previous=action}
    if(!action){
     if(!clearSince)clearSince=now
     if(now-clearSince>230)locked=false
    }else clearSince=0
    const amount=action&&!locked?(now-begin)/(action==='Pilih'?920:520):0
    $('hold').value=amount
    $('gesture').textContent=locked?'Turunkan tangan':action?'Tahan • '+action:'Angkat telapak terbuka'
    if(amount>=1){
     const list=targets()
     if(action==='Pilih'){
      locked=true;focus?.click();syncTV();beep(530,760)
     }else{
      mark(list[(list.indexOf(focus)+(action==='Kiri'?-1:1)+list.length)%list.length])
      begin=now+140;beep(430,510)
     }
    }
    setTimeout(tick,90)
   }catch(e){disableTV();fail(e)}
  }
  tick()
 }catch(e){if(id===session){disableTV();fail(e)}}
}


