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
   for(const slot of slots)slot.now=now
   for(const hand of palms){
    const x=1-hand[9].x
    const ranked=slots.map(({p,last,age},i)=>{
     const body=p||(age<650?last:null)
     return {i,d:body?Math.abs(x-body.x):Infinity}
    }).sort((a,b)=>a.d-b.d)
    const {i,d}=ranked[0],slot=slots[i],{p,input}=slot
    if(!p||!input||d>=.38||ranked[1]?.d-d<.035)continue
    const up=swing(hand,p)
    if(!slot.palm||slot.palm.y>hand[9].y)slot.palm={x,y:hand[9].y,up}
    if(up){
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
