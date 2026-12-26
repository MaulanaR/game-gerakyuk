import {players} from './body.js?v=7'
import {swing} from './hands.js'
import {subscribe} from './tv.js?v=9'
export function camera(count,update,withHands,child=-1){
 const box=document.getElementById('cam'),video=box.querySelector('video'),canvas=box.querySelector('canvas'),ctx=canvas.getContext('2d')
 const tracking=players(count,child),lastUp=Array(count).fill(-Infinity)
 let calibrated=false
 let aspect=4/3
 function preview(stream){
  video.onresize=()=>{
   if(!video.videoHeight)return
   aspect=video.videoWidth/video.videoHeight
   box.style.setProperty('--aspect',aspect)
  }
  video.srcObject=stream
  video.play().catch(()=>{})
 }
 const unsubscribe=subscribe({count,withHands,preview,update({found,palms,now}){
  const w=calibrated?320:640,h=Math.round(w/aspect)
  if(canvas.width!==w||canvas.height!==h){
   canvas.width=w;canvas.height=h
  }
  const slots=tracking.read(found,now,withHands)
  ctx.clearRect(0,0,w,h);ctx.lineWidth=calibrated?2:4
  if(count===2&&!calibrated){ctx.strokeStyle='white';ctx.strokeRect(-3,-3,w/2+3,h+6)}
  slots.forEach(({p,age},i)=>{
   if(!calibrated){
    ctx.fillStyle=p?'#123661':'#8b4914';ctx.fillRect(i*w/count,0,110,36)
    ctx.fillStyle='white';ctx.font='bold 19px sans-serif'
    ctx.fillText('P'+(i+1)+' '+(p?p.kind==='body'?'Badan':'Wajah':age<1100?'Tahan':'Cari'),i*w/count+6,24)
   }
   if(!p)return
   ctx.strokeStyle=i?'#ffda33':'#42ffaf'
   ctx.strokeRect((p.x-p.w/2)*w,(p.y-(p.kind==='body'?.06:.5)*p.h)*h,p.w*w,p.h*h)
   for(const wrist of [p.left,p.right])if(wrist){
    ctx.beginPath();ctx.arc(wrist.x*w,wrist.y*h,calibrated?4:8,0,Math.PI*2);ctx.stroke()
   }
  })
  if(calibrated&&withHands){
   for(const hand of palms){
    const x=1-hand[9].x
    const nearest=slots.map(({p},i)=>({i,d:p?Math.abs(x-p.x):Infinity})).sort((a,b)=>a.d-b.d)[0]
    const i=nearest.i,{p,input}=slots[i]
    if(p&&input&&nearest.d<.38&&swing(hand,p)){
     if(now-lastUp[i]>350)input.jump=true
     lastUp[i]=now
    }
   }
  }
  update(slots)
 }})
 return {
  stop(){unsubscribe();video.onresize=null;video.srcObject=null;box.hidden=true;document.body.append(box)},
  calibrate(){tracking.calibrate();calibrated=true}
 }
}
