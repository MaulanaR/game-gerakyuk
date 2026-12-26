import {court} from './court.js?v=4'

export function rules(kind,level){
 const turns=10+Math.floor(level/3)
 const period=(kind==='rope'?2.18:3.1)-level*(kind==='rope'?.055:.077)
 const goal=Math.ceil(turns*(.45+level*.016))
 const window=.16-level*.003
 return {turns,period,goal,window}
}
export function target(kind,level,n){
 if(kind==='rope')return 0
 return n===0?0:Math.floor((Math.sin(n*76+level*39)+1)*1.49)-1
}
export function sports(kind,level,num,sfx,finish,child=-1){
 const {period,turns,goal,window:radius}=rules(kind,level)
 const lanes=document.getElementById('lanes'),count=document.getElementById('count'),progress=document.querySelector('#race progress')
 lanes.replaceChildren()
 const label={rope:'Lompat',badminton:'Pukul',basket:'Lempar'}[kind]
 let time=-3,cue=-1,prevCount,frame,last=performance.now(),paused=false,done=false
 const players=Array.from({length:num},(_,i)=>{
  const pane=document.createElement('div');pane.className='pane'
  const pad=kind==='rope'?[0]:[-1,0,1]
  pane.innerHTML='<canvas></canvas><div class="hud"></div><div class="pad">'+pad.map(d=>'<button data-d="'+d+'">'+(d<0?'←':d>0?'→':label)+'</button>').join('')+'</div>'
  lanes.append(pane)
  for(const b of pane.querySelectorAll('button')){
   if(b.dataset.d==='0'){b.style.fontSize='18px';b.style.width='auto';b.style.padding='0 16px'}
   b.onpointerdown=e=>{e.preventDefault();move(i,+b.dataset.d)}
  }
  return {canvas:pane.firstChild,hud:pane.children[1],lane:0,x:0,coins:0,lives:1,goal:i===child?Math.ceil(goal*.65):goal,radius:i===child?radius+.075:radius,attempt:-1,hit:-1,action:-100,shot:0,trip:-100,stumble:-1,landed:true}
 })
 function resize(){players.forEach((p,i)=>p.view=court(p.canvas,kind,i))}
 resize()
 function move(i,d,absolute=false){
  const p=players[i]
  if(!p||paused||done)return
  if(absolute||d){
   if(kind!=='rope')p.lane=absolute?d:Math.max(-1,Math.min(1,p.lane+d))
   return
  }
  if(time<0)return
  const turn=Math.floor(time/period),phase=time/period-turn
  if(turn>=turns||p.attempt===turn||phase<.15||phase>.93||p.stumble===turn)return
  if(kind==='rope'&&time-p.trip<.54)return
  p.attempt=turn;p.action=time;p.shot=p.lane
  if(p.lane===target(kind,level,turn)&&Math.abs(phase-.64)<=p.radius){
   p.hit=turn;p.coins++;sfx(kind==='rope'?'jump':kind==='basket'?'basket':'racket')
  }else sfx(kind==='rope'?'jump':'miss')
 }
 function key(e){
  if(e.repeat)return
  const k=['a','w','d','arrowleft','arrowup','arrowright'].indexOf(e.key.toLowerCase())
  if(k>=0){e.preventDefault();move(num===2&&k>2?1:0,k%3-1)}
  if(e.code==='Space'){e.preventDefault();move(0,0)}
 }
 addEventListener('keydown',key);addEventListener('resize',resize)
 function stop(){done=true;cancelAnimationFrame(frame);removeEventListener('keydown',key);removeEventListener('resize',resize)}
 function tick(now){
  if(paused||done)return
  const dt=Math.max(0,Math.min(.1,(now-last)/1000));last=now;time+=dt
  count.textContent=time<0?Math.ceil(-time):''
  if(prevCount!==count.textContent){prevCount=count.textContent;sfx(prevCount?'knock':'move')}
  const pos=Math.max(0,Math.min(turns-.00001,time/period)),turn=Math.floor(pos)
  progress.value=pos/turns
  if(kind==='rope'&&turn!==cue&&pos-turn>.71){cue=turn;sfx('rope')}
  players.forEach((p,i)=>{
   if(kind==='rope'){
    if(pos-turn>=Math.max(.83,.65+p.radius)&&p.hit!==turn&&p.stumble!==turn){
     p.trip=time;p.stumble=turn;p.landed=false;sfx('move')
    }
    if(!p.landed&&time-p.trip>=.29){p.landed=true;sfx('fall')}
   }
   p.x+=Math.sign(p.lane-p.x)*Math.min(dt*7,Math.abs(p.lane-p.x))
   const status='P'+(i+1)+'  •  '+p.coins+'/'+p.goal+' poin  •  '+(turn+1)+'/'+turns
   if(p.hud.textContent!==status)p.hud.textContent=status
   p.view(p,turn,pos-turn,target(kind,level,turn),p.radius,label,time,period)
  })
  if(time>=period*turns&&players.every(p=>time-p.trip>.64)){
   stop();players.forEach(p=>p.lives=Number(p.coins>=p.goal));finish(players)
  }else frame=requestAnimationFrame(tick)
 }
 frame=requestAnimationFrame(tick)
 return {move,stop,pause(){paused=true;cancelAnimationFrame(frame)},resume(){paused=false;last=performance.now();frame=requestAnimationFrame(tick)}}
}
