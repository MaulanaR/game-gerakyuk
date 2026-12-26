import {renderer} from './valley.js?v=14'
export function course(level,car=false){
 const speed=8+level*.45,interval=2.35-level*.062,items=[]
 let seed=level*7231
 const random=()=>((seed=seed*16807%2147483647)/2147483647)
 let safe=0
 const rows=9+level
 for(let i=0;i<rows;i++){
  const t=4+i*interval
  const prev=safe
  safe=Math.max(-1,Math.min(1,safe+(random()<.5?-1:1)))
  if(prev===safe)safe=0
  const jump=!car&&(i%5===3||level>=10&&i%4===1)
  for(let l=-1;l<=1;l++){
   if(jump)items.push({t,l,type:'bar'})
   else if(l===prev||level>=5&&l!==safe)items.push({t,l,type:level>=3&&random()<.55?'wall':'bar'})
  }
  for(let k=0;k<3;k++)items.push({t:t-interval*(.73-k*.22),l:safe,type:'coin'})
 }
 items.sort((a,b)=>a.t-b.t)
 return {speed,items,duration:4+rows*interval}
}
export function race(level,num,sfx,finish,car=false,child=-1){
 const {items,speed,duration}=course(level,car)
 const lanes=document.querySelector('#lanes'),progress=document.querySelector('progress'),count=document.querySelector('#count')
 lanes.replaceChildren()
 let time=-3,paused=false,done=false,frame,last=performance.now(),prevCount
 const players=Array.from({length:num},(_,i)=>{
  const el=document.createElement('div');el.className='pane'
  el.innerHTML='<canvas></canvas><div class="hud"></div><div class="pad"><button aria-label="Kiri">←</button><button aria-label="Lompat">↑</button><button aria-label="Kanan">→</button></div>'
  if(car){
   const b=el.querySelectorAll('button')[1];b.textContent='Turbo';b.style.fontSize='16px';b.ariaLabel='Turbo'
  }
  lanes.append(el)
  let cue
  if(!car){
   cue=document.createElement('div')
   cue.className='timing'
   cue.hidden=true
   cue.innerHTML='<strong></strong><div><b></b><i></i></div>'
   // Match the actual jump parabola and the 0.39 clearance threshold.
   const half=.42*Math.sqrt(1-.39)
   cue.querySelector('b').style.cssText='left:'+100*(1-(.42+half)/1.3)+'%;width:'+200*half/1.3+'%'
   el.append(cue)
  }
  let obstacle=0
  const p={cue,view:renderer(el.firstChild,car,duration,i),hud:el.children[1],items:items.filter(a=>i!==child||a.type==='coin'||++obstacle%3!==0).map(a=>({...a})),x:0,lane:0,height:0,jump:0,coins:0,lives:i===child?5:3,hit:0,boost:0,cool:0,clock:0,step:0}
  el.querySelectorAll('button').forEach((b,k)=>b.onpointerdown=e=>{e.preventDefault();move(i,k-1)})
  return p
 })
 function move(i,d,absolute=false){
  const p=players[i]
  if(paused||done||!p?.lives||p.finishTime)return
  const old=p.lane
  if(absolute)p.lane=d
  else if(d)p.lane=Math.min(1,Math.max(-1,p.lane+d))
  else if(car){
   if(time>=0&&p.cool<=0){p.boost=1.35;p.cool=4;sfx('turbo')}
  }else if(!p.jump&&time>=-.2){p.jump=.84;sfx('jump')}
  if(old!==p.lane&&time>0)sfx(car?'tire':'move')
 }
 function key(e){
  if(e.repeat)return
  const keys=['a','w','d','arrowleft','arrowup','arrowright']
  const k=keys.indexOf(e.key.toLowerCase())
  if(k!==-1){e.preventDefault();move(num===2&&k>2?1:0,k%3-1)}
  if(e.code==='Space'){e.preventDefault();move(0,0)}
 }
 function resize(){players.forEach(p=>p.view.resize())}
 addEventListener('keydown',key);addEventListener('resize',resize)
 resize();function stop(){done=true;players.forEach(p=>p.view.stop());cancelAnimationFrame(frame);removeEventListener('keydown',key);removeEventListener('resize',resize)}
 function tick(now){
  const dt=Math.min(.1,(now-last)/1000);last=now
  if(done||paused)return
  time+=dt
  progress.value=Math.max(0,time/duration)
  const n=time<0?Math.ceil(-time):''
  if(prevCount!==n){count.textContent=n;prevCount=n;sfx(n?'knock':'jump')}
  players.forEach((p,i)=>{
   if(p.lives&&!p.finishTime){
    if(car&&time>0){
     p.boost=Math.max(0,p.boost-dt);p.cool=Math.max(0,p.cool-dt)
     p.clock+=dt*(p.hit>0?.48:p.boost>0?1.45:1)
     if(p.clock>=duration)p.finishTime=time
    }else if(!car)p.clock=time
    if(!car&&time>0&&!p.jump&&time>=p.step){sfx('step');p.step=time+.31-level*.004}
    p.x+=Math.sign(p.lane-p.x)*Math.min(Math.abs(p.lane-p.x),dt*7)
    p.hit=Math.max(0,p.hit-dt)
    p.jump=Math.max(0,p.jump-dt)
    p.height=4*(p.jump/.84)*(1-p.jump/.84)
    for(const a of p.items){
     if(a.t>p.clock)break
     if(a.checked)continue
     a.checked=true
     if(Math.abs(a.l-p.x)>.5)continue
     if(a.type==='coin'){p.coins++;a.taken=true;sfx('pop')}
     else if(!p.hit&&(a.type==='wall'||p.height<.39)){a.collided=true;p.lives--;p.hit=i===child?1.65:1;sfx('fall')}
    }
   }
   let label='P'+(i+1)+'  '+(p.lives?'♥'.repeat(p.lives):'Selesai')+'  🪙 '+p.coins
   if(car)label+=' • '+(p.finishTime?p.finishTime.toFixed(1)+' dtk':p.cool>0?'Turbo '+Math.ceil(p.cool):'Turbo siap')
   if(p.hud.textContent!==label)p.hud.textContent=label
   if(p.cue){
    const bar=p.lives&&p.items.find(a=>!a.checked&&a.l===p.lane&&a.type==='bar'&&a.t-p.clock<=1.3)
    p.cue.hidden=!bar
    if(bar){
     const left=bar.t-p.clock
     const clear=4*(left/.84)*(1-left/.84)>=.39
     const state=p.jump?'wait':clear?'go':left<.42?'miss':'wait'
     if(p.cue.dataset.state!==state)p.cue.dataset.state=state
     const text=p.jump?'Melompat':clear?'LOMPAT SEKARANG!':left<.42?'Terlambat':'Siap lompat'
     if(p.cue.firstChild.textContent!==text)p.cue.firstChild.textContent=text
     p.cue.querySelector('i').style.left=(1-left/1.3)*100+'%'
    }
   }
   p.view.paint(p,p.items,Math.max(p.clock,0),speed,i,now)
  })
  if(car)progress.value=Math.min(1,Math.max(...players.map(p=>p.clock))/duration)
  if(!players.some(p=>p.lives&&!p.finishTime)||(!car&&time>=duration)){
   stop();finish(players);return
  }
  frame=requestAnimationFrame(tick)
 }
 frame=requestAnimationFrame(tick)
 return {move,stop,pause(){paused=true;cancelAnimationFrame(frame)},resume(){paused=false;last=performance.now();frame=requestAnimationFrame(tick)}}
}

