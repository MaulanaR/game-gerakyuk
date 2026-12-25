import {loadHands,swing} from './hands.js'
let model
async function load(){
 const {FaceDetector,FilesetResolver}=await import('./vision_bundle.mjs')
 const files=await FilesetResolver.forVisionTasks('./wasm')
 return FaceDetector.createFromOptions(files,{baseOptions:{modelAssetPath:'./face.tflite'},runningMode:'VIDEO',minDetectionConfidence:.48})
}
export function motion(ref,pos,state){
 const dx=(pos.x-ref.x)/ref.w,dy=(ref.y-pos.y)/ref.h
 const lane=Math.abs(dx)>(state.lane? .29:.48)?Math.sign(dx):0
 const jump=dy>.29 && !state.up
 return {lane,jump,duck:dy<-.68,up:dy>.12&&(state.up||jump)}
}
export function camera(count,update,error,shared,withHands=false){
 const box=document.querySelector('#cam'),video=box.querySelector('video'),canvas=box.querySelector('canvas'),ctx=canvas.getContext('2d')
 let stream,closed=false,timer,base,states=[],lastSeen=0
 const stop=()=>{closed=true;clearTimeout(timer);stream?.getTracks().forEach(t=>t.stop());video.srcObject=null;box.hidden=true;document.body.append(box)}
 async function start(){
  try{
   if(!navigator.mediaDevices?.getUserMedia)throw Error()
   stream=shared?.clone()??await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:'user',width:{ideal:640},height:{ideal:480}}})
   if(closed){stream.getTracks().forEach(t=>t.stop());return}
   video.srcObject=stream
   await video.play()
   if(closed)return
   model??=load().catch(e=>{model=null;throw e})
   const detector=await model
   const hands=withHands?await loadHands().catch(()=>null):null
   const lastUp=Array(count).fill(-Infinity)
   if(closed)return
   const w=canvas.width=video.videoWidth,h=canvas.height=video.videoHeight
   const work=document.createElement('canvas')
   work.width=256;work.height=Math.round(256*h/w)
   const c=work.getContext('2d')
   function tick(){
    if(closed)return
    try{
     if(!stream.active)throw Error('Kamera terputus')
     c.drawImage(video,0,0,work.width,work.height)
     const faces=Array(count).fill(null)
     for(const {boundingBox:b} of detector.detectForVideo(work,performance.now()).detections){
      const x=1-(b.originX+b.width/2)/work.width,y=(b.originY+b.height/2)/work.height
      const idx=Math.floor(x*count)
      if(idx>=0&&idx<count&&!faces[idx])faces[idx]={x,y,w:b.width/work.width,h:b.height/work.height}
     }
     ctx.clearRect(0,0,w,h);ctx.lineWidth=4;ctx.strokeStyle='white'
     if(count===2)ctx.strokeRect(-3,-3,w/2+3,h+6)
     faces.forEach((p,i)=>{
      ctx.fillStyle='#163366';ctx.fillRect(i*w/count,0,60,40);ctx.fillStyle='white';ctx.font='bold 24px sans-serif';ctx.fillText('P'+(i+1),i*w/count+10,29)
      if(!p)return
      ctx.strokeStyle='#42ffaf';ctx.strokeRect((p.x-p.w/2)*w,(p.y-p.h/2)*h,p.w*w,p.h*h)
      if(base)states[i]=motion(base[i],p,states[i]||{})
     })
     if(hands&&base){
      const now=performance.now()
      for(const hand of hands.detectForVideo(work,now).landmarks){
       const x=1-hand[9].x,i=Math.floor(x*count)
       if(faces[i]&&states[i]&&swing(hand,faces[i])){
        if(now-lastUp[i]>260)states[i].jump=true
        lastUp[i]=now
        ctx.fillStyle='#ffdb35';ctx.beginPath();ctx.arc(x*w,hand[9].y*h,13,0,Math.PI*2);ctx.fill()
       }
      }
     }
     if(faces.every(Boolean))lastSeen=performance.now()
     update(faces,states.map((s,i)=>faces[i]?s:null),performance.now()-lastSeen)
     timer=setTimeout(tick,65)
    }catch(e){if(!closed)error(e)}
   }
   tick()
  }catch(e){if(!closed)error(e)}
 }
 start()
 return {stop,calibrate(faces){base=faces;states=[]}}
}
