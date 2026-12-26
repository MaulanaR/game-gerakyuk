// Birds, leaves, driving sounds and short bursts of filtered noise. No oscillators or score.
let context,fx,ambient,master,scene='home',enabled=true,volume=68,nature=34
const buffers=new Map(),playing=new Map(),last=new Map(),effects=new Set()
const mix={home:.085,race:.075,badminton:.06,rope:.08,basket:.05,car:.035,number:.05,fruit:.085,color:.055}
let gust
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
 adjust();if(on)unlock();else atmosphere()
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
 if(document.hidden){atmosphere();context?.suspend().catch(()=>{})}
 else if(context)unlock()
})
async function load(name){
 const r=await fetch(name+'.mp3')
 if(!r.ok)throw Error('Audio unavailable')
 const b=await context.decodeAudioData(await r.arrayBuffer())
 if(name==='leaves'||name==='clap')return b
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
 src.connect(gain).connect(name==='motor'?fx:ambient);src.start()
 playing.set(name,{src,gain:gain.gain})
 atmosphere()
 return b
}
function sample(name){
 if(!buffers.has(name))buffers.set(name,load(name).catch(()=>{buffers.delete(name);return null}))
 return buffers.get(name)
}
function clip(buffer,channel,level){
 const src=context.createBufferSource(),gain=context.createGain()
 src.buffer=buffer;gain.gain.value=level
 src.connect(gain).connect(channel)
 return src
}
const outdoors=()=>['home','race','rope','fruit'].includes(scene)
function breeze(){
 if(!enabled||!nature||document.hidden||!outdoors()){
  if(gust){gust.onended=null;gust.stop();gust=null}
  return
 }
 if(gust||!buffers.has('leaves'))return
 sample('leaves').then(b=>{
  if(!b||gust||!enabled||!nature||document.hidden||!outdoors())return
  const src=gust=clip(b,ambient,.09)
  src.playbackRate.value=.9+Math.random()*.2
  src.onended=()=>{if(gust===src){gust=null;breeze()}}
  src.start(context.currentTime+6+Math.random()*14)
 })
}
function atmosphere(){
 if(!context)return
 const active=enabled&&!document.hidden&&mix[scene]
 if(active&&nature){
  sample('birds')
  if(outdoors())sample('leaves')
 }
 if(active&&volume&&scene!=='home')sample('clap')
 if(active&&volume&&scene==='car')sample('motor')
 playing.get('birds')?.gain.setTargetAtTime(active||0,context.currentTime,.08)
 playing.get('motor')?.gain.setTargetAtTime(active&&scene==='car'?.14:0,context.currentTime,.05)
 breeze()
}
export function background(kind){
 if(scene==='car'&&kind!=='car'){
  const rate=playing.get('motor')?.src.playbackRate
  if(rate){rate.cancelScheduledValues(context.currentTime);rate.value=1}
 }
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
  case 'knock':
   if(scene==='fruit'){burst(0,.15,650,180,.49,.005,1.8);break}
   if(scene==='color'){burst(0,.22,2300,840,.17,.02);break}
   burst(0,.18,560*k,270,.55,.002,2.6);burst(0,.05,1750,600,.22);break
  case 'step':burst(0,.12,265*k,95,.32);burst(.018,.096,1400*k,600,.056,.01);break
  case 'move':burst(0,.15,710,2450,.085,.04);break
  case 'jump':burst(0,.36,420,3650,.21,.09);break
  case 'rope':burst(0,.23,2900,560,.14,.06);break
  case 'racket':burst(0,.16,760,4300,.22,.05);burst(.062,.1,2300,570,.56,.001);break
  case 'basket':burst(0,.2,340,120,.65,.002,2);burst(.015,.09,2100,970,.11);break
  case 'fall':burst(0,.38,245,70,.92,.006);burst(.014,.28,1670,340,.24,.034);burst(.14,.2,310,128,.34);break
  case 'miss':burst(0,.21,750,140,.5,.004);break
  case 'pop':burst(0,.105,1740*k,320,.54,.003,2.8);break
  case 'finish':
   sample('clap').then(b=>{
    if(!b||scene!=='home'||!enabled||document.hidden)return
    const src=clip(b,fx,.68)
    effects.add(src);src.onended=()=>effects.delete(src);src.start()
   })
   break
  case 'turbo':{
   const rate=playing.get('motor')?.src.playbackRate
   if(rate){
    rate.cancelScheduledValues(t);rate.setTargetAtTime(1.36,t,.15)
    rate.setTargetAtTime(1,t+1.28,.22)
   }
   burst(0,.55,280,1800,.18,.08)
   break
  }
  case 'tire':burst(0,.22,2100,630,.095,.035);break
 }
}
