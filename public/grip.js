// Coordinates are relative to this player's shoulders, in the mirrored camera.
const limit=(x,a,b)=>Math.max(a,Math.min(b,x))
export function handControl(basket,child){
 let selected=1,source,seen=-Infinity,trigger=-Infinity
 let active=false,held=false
 const history=[]
 const target={x:.7,y:.93,side:1,both:false,tilt:.24}
 const pose={...target}
 function read({p,palm,now}){
  if(!p)return
  let l=p.left,r=p.right
  const wrists=!!(l||r)
  if(!wrists&&palm){
   if(palm.x<p.x)l=palm
   else r=palm
  }
  if(!l&&!r)return
  const face=p.kind==='face'
  const width=Math.max(.035,p.w*(face?2.2:1)),height=Math.max(.06,p.h*(face?2:1))
  const base=p.y+(face?p.h*.85:0)
  // Hysteresis keeps the racket on the same hand during a cross-body swing.
  const gap=(l&&r)?(l.y-r.y)/height:0
  if(!l||gap>.27)selected=1
  else if(!r||gap<-.27)selected=-1
  const both=!!(basket&&l&&r&&Math.abs(gap)<.42&&Math.abs(l.x-r.x)<1.3*width)
  const hand=selected===1?r:l
  const dx=((both?(l.x+r.x)/2:hand.x)-p.x)/width
  const dy=(base-(both?(l.y+r.y)/2:hand.y))/height
  const id=(wrists?'pose':'palm')+p.kind
  const fresh=now-seen>320||source!==id
  if(fresh){history.length=0;held=false}
  source=id;seen=now
  const reach=child?1.14:1
  target.x=limit(dx*.82*reach,-1.24,1.24)
  target.y=limit(1.27+dy*.94*reach,.34,2.43)
  target.side=selected;target.both=both
  target.tilt=limit(dx*.56,-.95,.95)
  if(!active)Object.assign(pose,target)
  active=true
  while(history.length&&now-history[0].now>280)history.shift()
  // Compare the same wrist across frames, even when the lead hand changes.
  const sample=q=>q&&{x:(q.x-p.x)/width,y:(base-q.y)/height}
  const side=both?'pair':selected===1?'right':'left'
  const first=history.find(frame=>frame[side])
  const old=first?.[side]
  history.push({left:sample(l),right:sample(r),pair:l&&r?{
   x:((l.x+r.x)/2-p.x)/width,y:(base-(l.y+r.y)/2)/height
  }:null,now})
  const palmUp=!wrists&&palm?.up
  if(dy<-.16&&!palmUp)held=false
  const threshold=child ? .7 : 1
  let fire=false,vx=0,vy=0
  if(old){
   const sec=Math.max(.05,(now-first.now)/1000)
   vx=(dx-old.x)/sec;vy=(dy-old.y)/sec
   const rise=dy-old.y
   const lift=dy>=(child?-.06:.015)&&rise>.20*threshold&&vy>.95*threshold
   const swing=Math.max(dy,old.y)>-.32&&
    (Math.abs(dx-old.x)>.43*threshold&&Math.abs(vx)>2.05*threshold||
     rise<-.35*threshold&&vy< -1.65*threshold)
   fire=basket?lift&&!held:lift||swing
  }
  // The existing close-up palm detector may first see the hand already raised.
  if(palmUp&&!held)fire=true
  if(!fire||now-trigger<320)return
  trigger=now;held=true;history.length=0
  return {...target,power:limit(Math.hypot(vx,vy)/5,.25,1),direction:limit(vx/5,-1,1)}
 }
 function step(now,dt){
  if(!active)return null
  const stale=now-seen>260
  if(stale)Object.assign(target,{x:.69,y:.93,tilt:.24,side:1,both:false})
  const blend=1-Math.exp(-dt*(stale?10:29))
  for(const key of ['x','y','tilt'])pose[key]+=(target[key]-pose[key])*blend
  pose.side=target.side;pose.both=target.both
  if(now-seen>750){active=false;return null}
  return pose
 }
 return {read,step}
}
