// Wind, occasional birds and short bursts of filtered noise. No oscillators or score.
let context,fx,ambient,master,scene='home',enabled=true,volume=68,nature=34
const buffers=new Map(),playing=new Map(),last=new Map(),effects=new Set()
const mix={home:.26,race:.33,badminton:.32,rope:.25,basket:.34,car:.48,number:.22,fruit:.24,color:.22}
try{
 enabled=localStorage.gerakSound!=='off'
 volume=Number(localStorage.gyFx??68);nature=Number(localStorage.gyNature??34)
}catch{}
const clamp=v=>Number.isFinite(v)?Math.min(100,Math.max(0,v)):50
volume=clamp(volume);nature=clamp(nature)
export function settings(){return {enabled,volume,nature}}
function adjust(){
 if(!context)return
 const t=context.currentTime
 master.gain.setTargetAtTime(enabled&&!document.hidden?1:0,t,.009)
 fx.gain.setTargetAtTime(volume*.01,t,.01)
 ambient.gain.setTargetAtTime(nature*.01,t,.03)
}
export function configure(on,v=volume,n=nature){
 enabled=on;volume=clamp(v);nature=clamp(n)
 try{localStorage.gerakSound=on?'on':'off';localStorage.gyFx=volume;localStorage.gyNature=nature}catch{}
 adjust();if(on)unlock();else stopBird()
}
function unlock(){
 if(!enabled||document.hidden)return
 try{
  if(!context){
   const Audio=window.AudioContext||window.webkitAudioContext
   if(!Audio)return
   context=new Audio()
   master=context.createGain();fx=context.createGain();ambient=context.createGain()
   fx.connect(master);ambient.connect(master);master.connect(context.destination)
   adjust()
  }
  if(context.state!=='running')context.resume().catch(()=>{})
  atmosphere()
 }catch{}
}
for(const type of ['pointerdown','keydown','click'])document.addEventListener(type,e=>{
 if(e.isTrusted&&(!context||context.state!=='running'))unlock()
},true)
document.addEventListener('visibilitychange',()=>{
 adjust()
 if(document.hidden){stopBird();context?.suspend().catch(()=>{})}
 else if(context)unlock()
})
let bird,chirp
function stopBird(){
 if(!chirp)return
 chirp.onended=null
 chirp.stop()
 chirp=null
}
function scheduleBird(first=false){
 if(chirp||!bird||!enabled||!nature||document.hidden||!mix[scene])return
 const src=context.createBufferSource(),gain=context.createGain()
 src.buffer=bird
 src.playbackRate.value=.93+Math.random()*.14
 gain.gain.value=.18+Math.random()*.06
 src.connect(gain).connect(ambient)
 chirp=src
 src.onended=()=>{
  if(chirp!==src)return
  chirp=null
  scheduleBird()
 }
 src.start(context.currentTime+(first?4+Math.random()*4:20+Math.random()*25))
}
async function load(name){
 const r=await fetch(name+'.mp3')
 if(!r.ok)throw Error('Audio unavailable')
 const b=await context.decodeAudioData(await r.arrayBuffer())
 if(name==='bird'){
  bird=b
  scheduleBird(true)
  return
 }
 const n=Math.floor(b.sampleRate*.46),end=b.length-n
 // Overlap the end of the recording with its beginning to conceal the seam.
 for(let i=0;i<b.numberOfChannels;i++){
  const a=b.getChannelData(i)
  for(let k=0;k<n;k++){
   const angle=k/n*Math.PI/2
   a[k]=a[end+k]*Math.cos(angle)+a[k]*Math.sin(angle)
  }
 }
 const src=context.createBufferSource(),gain=context.createGain()
 gain.gain.value=0;src.buffer=b;src.loop=true;src.loopEnd=end/b.sampleRate
 src.connect(gain).connect(ambient);src.start()
 playing.set(name,gain);atmosphere()
}
function atmosphere(){
 if(!context)return
 const level=mix[scene]??0
 if(level&&nature&&enabled&&!document.hidden){
  for(const name of ['wind','bird']){
   if(!buffers.has(name))buffers.set(name,load(name).catch(()=>buffers.delete(name)))
  }
  scheduleBird(true)
 }else stopBird()
 playing.get('wind')?.gain.setTargetAtTime(level,context.currentTime,.25)
}
export function background(kind){
 scene=kind;atmosphere()
 if(kind==='pause'||kind==='home')for(const node of effects)node.stop()
}
function burst(delay,duration,from,to,strength,attack=.003,q=.72){
 const start=context.currentTime+delay,end=start+duration
 const src=context.createBufferSource(),filter=context.createBiquadFilter(),gain=context.createGain()
 src.buffer=buffers.get('noise')
 filter.type='bandpass';filter.Q.value=q
 filter.frequency.setValueAtTime(from,start);filter.frequency.exponentialRampToValueAtTime(to,end)
 gain.gain.setValueAtTime(0,start);gain.gain.linearRampToValueAtTime(strength,start+attack)
 gain.gain.exponentialRampToValueAtTime(.0001,end)
 src.connect(filter).connect(gain).connect(fx)
 src.start(start,Math.random());src.stop(end);effects.add(src);src.onended=()=>effects.delete(src)
}
export function sfx(name){
 if(!enabled||!volume||!context||document.hidden||effects.size>24)return
 const t=context.currentTime
 if(t-(last.get(name)??-1)<.055)return
 last.set(name,t)
 if(!buffers.has('noise')){
  const b=context.createBuffer(1,context.sampleRate*2,context.sampleRate),a=b.getChannelData(0)
  for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
  buffers.set('noise',b)
 }
 const k=.91+Math.random()*.18
 switch(name){
  case 'click':burst(0,.058,3200,1080,.24);burst(.018,.045,1220,420,.16);break
  case 'knock':burst(0,.18,560*k,270,.55,.002,2.6);burst(0,.05,1750,600,.22);break
  case 'step':burst(0,.12,265*k,95,.32);burst(.018,.096,1400*k,600,.056,.01);break
  case 'move':burst(0,.15,710,2450,.085,.04);break
  case 'jump':burst(0,.36,420,3650,.21,.09);break
  case 'rope':burst(0,.23,2900,560,.14,.06);break
  case 'racket':burst(0,.16,760,4300,.22,.05);burst(.062,.1,2300,570,.56,.001);break
  case 'basket':burst(0,.2,340,120,.65,.002,2);burst(.015,.09,2100,970,.11);break
  case 'fall':burst(0,.38,245,70,.92,.006);burst(.014,.28,1670,340,.24,.034);burst(.14,.2,310,128,.34);break
  case 'miss':burst(0,.21,750,140,.5,.004);break
  case 'pop':burst(0,.105,1740*k,320,.54,.003,2.8);break
  case 'finish':for(let i=0;i<7;i++)burst(Math.random()*.46,.18,1200+Math.random()*2000,510,.19,.004,1.7);break
 }
}
