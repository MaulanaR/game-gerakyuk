// Coordinates follow the mirrored preview. Use the torso as the unit of
// distance so a child near the lens and a distant adult can play together.
const visible=p=>p && (p.visibility??1)>.38
const point=p=>({x:1-p.x,y:p.y})
function pair(a,b){
 if(!visible(a)&&!visible(b))return null
 if(!visible(a)||!visible(b))return point(visible(a)?a:b)
 return {x:1-(a.x+b.x)/2,y:(a.y+b.y)/2}
}
export function torso(k,aspect){
 const shoulders=pair(k[11],k[12]),hips=pair(k[23],k[24])
 if(!shoulders)return null
 const breadth=Math.abs(k[11].x-k[12].x)
 const height=hips?hips.y-shoulders.y:breadth*aspect*1.45
 if(height<.055||breadth<.018||shoulders.x<0||shoulders.x>1)return null
 const h=Math.max(.07,Math.min(height,breadth*aspect*2.2))
 const w=Math.max(breadth,h/aspect*.6)
 // A single exposed shoulder is offset from the centre. Prefer the hip centre
 // when the other shoulder is occluded, and use both landmarks for vertical motion.
 const partial=!visible(k[11])||!visible(k[12])
 const x=partial&&hips?hips.x:shoulders.x
 const p={x,y:shoulders.y,w,h,kind:'body',hips}
 for(const [side,id] of [['right',16],['left',15]]){
  if(visible(k[id]))p[side]=point(k[id])
 }
 return p
}
export function command(p){
 const {right:r,left:l,x,y,w,h}=p
 if(r&&r.y<y-.56*h&&Math.abs(r.x-x)<1.14*w)return 'Kembali'
 if(l&&l.y<y-.35*h&&Math.abs(l.x-x)<1.14*w)return 'Pilih'
 if(r&&r.x>x+1.15*w&&Math.abs(r.y-y)<.62*h)return 'Kanan'
 if(l&&l.x<x-1.15*w&&Math.abs(l.y-y)<.62*h)return 'Kiri'
 return ''
}
export function motion(ref,p,state={},child=false){
 const body=p.kind==='body'
 const dx=(p.x-ref.x)/ref.w
 const dy=ref.hips&&p.hips
  ?(.62*(ref.y-p.y)+.38*(ref.hips.y-p.hips.y))/ref.h
  :(ref.y-p.y)/ref.h
 const lift=body?(child?.115:.155):(child?.23:.29)
 const up=dy>lift||state.up&&dy>lift*.46
 const raised=[p.left,p.right].some(q=>q&&q.y<p.y-p.h*(child?.09:.17))
 const lane=Math.abs(dx)>(state.lane?(child?.17:.21):body?(child?.27:.34):(child?.37:.46))?Math.sign(dx):0
 return {lane,jump:!!up&&!state.up,up:!!up,raised}
}
function cost(track,p,now){
 if(!track.last)return 0
 const a=track.last
 const pos=track.base&&now-track.seen>1500?track.base:a
 if(pos.kind!==p.kind)return Math.abs(pos.x-p.x)+.08
 const dx=Math.abs(pos.x-p.x),dy=Math.abs(pos.y-p.y)
 return dx+dy*.45+Math.min(.5,Math.abs(Math.log(p.h/pos.h))*.18)
}
export function players(n,child=-1){
 const tracks=Array.from({length:n},()=>({seen:-Infinity}))
 function match(candidates,now){
  const out=tracks.map(()=>null)
  // Compare both complete assignments. Never give the same body to two slots.
  if(n===2&&candidates.length>=2){
   const [a,b]=candidates.slice().sort((a,b)=>a.x-b.x)
   if(!tracks.some(t=>t.last))return [a,b]
   const total=(u,v)=>cost(tracks[0],u,now)+cost(tracks[1],v,now)
   return total(a,b)<=total(b,a)?[a,b]:[b,a]
  }
  if(!candidates.length)return out
  if(n===1){
   const score=p=>tracks[0].last?cost(tracks[0],p,now):Math.abs(p.x-.5)-p.h*.4
   return [candidates.slice().sort((a,b)=>score(a)-score(b))[0]]
  }
  const p=candidates[0]
  const scores=tracks.map((t,i)=>t.last?cost(t,p,now):Math.abs(p.x-(i+.5)/2)+.09)
  out[scores[0]<=scores[1]?0:1]=p
  return out
 }
 function read(detections,now,withHands){
  const slots=match(detections,now)
  if(!tracks[0].base&&n===2&&slots.every(Boolean)){
   slots.sort((a,b)=>a.x-b.x)
  }
  return tracks.map((t,i)=>{
   const p=slots[i]
   let input=null
   if(p){
    if(t.base){
     // A face and a torso have different vertical origins. Learn separate
     // references; changing detector or reacquiring a player must not jump.
     const changed=t.last.kind!==p.kind||now-t.seen>800
     if(!t.refs[p.kind])t.refs[p.kind]={...p,x:t.base.x}
     const s=motion(t.refs[p.kind],p,changed?{}:t.state,i===child)
     if(changed)s.jump=false
     if(withHands&&s.raised){
      if(!changed&&now-(t.lastHand??-Infinity)>360)s.jump=true
      t.lastHand=now
     }
     t.state=s;input=s
    }
    if(!t.base){
     // A moving player restarts only their own settling period.
     const first=t.history?.[0]?.p
     if(!first||first.kind!==p.kind||now-t.seen>650||
        Math.abs(first.x-p.x)>.24*first.w||Math.abs(first.y-p.y)>.18*first.h||
        Math.abs(p.h/first.h-1)>.28)t.history=[]
     t.history.push({p,now})
     while(t.history.length>1&&now-t.history[1].now>2200)t.history.shift()
    }
    t.last=p;t.seen=now
   }else if(t.base){
    // A missing observation is never a fresh jump, even when the previous one was.
    input={lane:now-t.seen<800?t.state?.lane||0:0,jump:false}
   }
   const stable=p&&!t.base&&t.history.length>=4?Math.min(1,(now-t.history[0].now)/1800):0
   return {p,input,last:t.last,age:now-t.seen,stable}
  })
 }
 function calibrate(){
  for(const t of tracks){
   t.base={...t.last}
   for(const key of ['x','y','h','w']){
    const samples=t.history.map(q=>q.p[key]).sort((a,b)=>a-b)
    t.base[key]=samples[Math.floor(samples.length/2)]
   }
   const hips=t.history.map(q=>q.p.hips?.y).filter(Number.isFinite).sort((a,b)=>a-b)
   if(hips.length)t.base.hips={y:hips[Math.floor(hips.length/2)]}
   t.history=[]
   t.refs={[t.base.kind]:t.base};t.state={};t.lastHand=undefined
  }
 }
 return {read,calibrate}
}
