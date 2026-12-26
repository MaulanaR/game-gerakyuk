import {create,load} from './valley.js?v=14'
import {court} from './court.js?v=14'

let assets
const pool=[]
const clamp=x=>Math.max(0,Math.min(1,x))
export function arena(canvas,kind,i){
 const bad=kind==='badminton',mobile=matchMedia('(pointer:coarse)').matches||navigator.hardwareConcurrency<=4
 let view,flat,done=false,last=-Infinity,scale=1,slow=0
 function resize(){
  if(!view){flat=court(canvas,kind,i);return}
  last=-Infinity
  const c=view.canvas,w=c.clientWidth||1,h=c.clientHeight||1
  const ratio=scale*Math.min(mobile?1:1.3,Math.sqrt((mobile?360000:880000)/(w*h)))
  c.width=Math.max(1,w*ratio);c.height=Math.max(1,h*ratio)
 }
 function fallback(){
  if(done)return
  if(view){
   view.canvas.removeEventListener('webglcontextlost',fallback)
   view.canvas.replaceWith(canvas)
   pool[i]=view=null
  }
  resize()
 }
 function stop(){
  done=true
  view?.canvas.removeEventListener('webglcontextlost',fallback)
 }
 if(kind!=='rope'){
  assets??=load('./arena.glb?v=13').catch(e=>{assets=null;throw e})
  assets.then(data=>{
   if(done)return
   view=pool[i]??=create(data)
   if(view.gl.isContextLost())return fallback()
   canvas.replaceWith(view.canvas)
   view.canvas.addEventListener('webglcontextlost',fallback)
   flat=null;resize()
  }).catch(fallback)
 }
 function paint(p,n,t,lane,radius,label,time,period){
  if(!view)return flat(p,n,t,lane,radius,label,time,period)
  const dt=time-last
  if(dt<(mobile ? .031 : .014))return
  if(dt>.05&&dt<=.101)slow++
  else slow=Math.max(0,slow-1)
  if(slow>=15){
   slow=0
   if(scale<.7){fallback();return}
   scale*=.8;resize()
  }
  last=time
  const {canvas:c,draw:d}=view
  const f=Math.min(c.height*1.28,c.width*.95),height=4.82*c.height/f
  view.start(f,height)
  d(bad?'grass':'wood',0,0,-1)
  for(let k=-5;k<=5;k++){
   d('hill',k*7,-1,-23,7,10+3*Math.cos(k*4),5)
   d('tree',k*4,0,-16,1.17+.28*Math.sin(k*5))
  }
  for(const s of [-1,1])for(let k=0;k<4;k++)d('tree',s*(6.7+k*.7),0,-3*k,.92+k*.16)
  const x=p.x*2.7,a=lane*2.7,hit=p.hit===n,played=p.attempt===n
  const u=clamp((time-p.action)/.55),pulse=Math.sin(Math.PI*u)
  const y=.08+.42*pulse+.045*Math.abs(Math.sin(time*6))
  const swing=played?Math.sin(Math.PI*Math.min(1,u*1.5)):0
  if(bad)d('net',0,0,-4.3)
  else d('hoop',a,0,-4)
  d('target',a,.05,0,1+.06*Math.sin(time*11))
  d('shadow',x,.07,0)
  if(bad||lane!==p.lane)d('arrow',a,2.91+.09*Math.cos(time*8),-.75)
  const name=bad?'panda':'bear'
  // The net and hoop are along negative Z. Rotate the entire player.
  const facing=Math.PI-.14*(p.lane-p.x)
  d(i?'rose':bad?'jade':'sky',x,y,0,1,1,1,facing)
  d(i?'two':'one',x,y+.695,.345)
  d(name,x,y+Math.max(.12,(height-y-1)*.69/9),-.05,1,1,1,facing)
  const hand=p.grip,release=p.release
  // Anchor the equipment to the wrist and stretch the forearm from the shoulder.
  const hx=hand?.x??.72,hy=hand?.y??1.04
  const hz=hand ? .58 : -.29
  const tilt=hand?.tilt??0
  for(const s of [-1,1]){
   d('shoe',x+s*.218,y,0,1,1,1,facing,s*(p.lane-p.x)*.75)
   if(hand&&(s===hand.side||hand.both)){
    const ax=s*.34,ay=.82
    const dx=hx-ax+(bad?0:s*.18),dy=hy-ay,dz=hz-.18
    const planar=Math.hypot(dx,dy)
    d(bad?'paw':'arm',x+ax+dx/2,y+ay+dy/2,.18+dz/2,
     .92,Math.hypot(planar,dz)/.54,.92,0,Math.atan2(dz,planar),-Math.atan2(dx,dy))
   }else d(bad?'paw':'arm',x+s*.52,y+.79+swing*.2,-.13,1,1,1,facing,.48+swing*.58)
  }
  if(bad){
   d('racket',x+hx,y+hy,hz,1,1,1,Math.PI,hand ? .14+swing*.6 : .24+swing*1.13,-tilt)
   const approach=clamp(t/.64)
   const grip=played?release:hand
   const plane=grip ? .55 : -.82
   const contactX=grip?grip.x+.83*Math.sin(grip.tilt):.62
   const contactY=grip?grip.y+.83*Math.cos(grip.tilt)+.08:1.62
   const arc=1.5+(release?.power??.5)
   const outgoing=((release?.origin??p.shot)*2.7+contactX)*(1-u)+(release?.direction??0)*u*3
   d('birdie',played?outgoing:a+contactX*approach,
    played?contactY+(hit?Math.sin(u*2.9)*arc:-u*1.46):2.7*(1-approach)+contactY*approach+Math.sin(approach*3.14),
    played?plane-u*12:-10+(10+plane)*approach,1,1,1,0,-.5)
  }else if(played&&(!release||u>=.16)){
   // Let the visible grip catch up to the sample before releasing the shot.
   const flight=release?(u-.16)/.84:u
   const dest=hit?a:a+1.14
   const bx=(release?.origin??p.shot)*2.7+(release?.x??.58),by=release?release.y+.31:1.05
   const arc=1.83+(release?.power??.5)*.64
   d('ball',bx*(1-flight)+dest*flight,by*(1-flight)+2.29*flight+arc*Math.sin(flight*Math.PI),
    (release ? .8 : -.33)*(1-flight)-4*flight,1,1,1,flight*6)
  }else if(hand)d('ball',x+hx,y+hy,.8,1,1,1,tilt)
  else d('ball',x+.68,.53+.48*Math.abs(Math.sin(time*6)),-.27)
 }
 return {resize,stop,paint}
}
