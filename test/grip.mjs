import assert from 'node:assert/strict'
import {handControl} from '../public/grip.js'
function slot(now,left,right,size=1){
 const p={kind:'body',x:.4,y:.4,w:.16*size,h:.24*size}
 for(const [side,q] of [['left',left],['right',right]]){
  if(q)p[side]={x:p.x+p.w*q[0],y:p.y-p.h*q[1]}
 }
 return {now,p}
}
for(const scale of [.5,1,1.6]){
 const rac=handControl(false,false),ball=handControl(true,true)
 const low=[-.55,-.82],rest=[.53,-.8]
 rac.read(slot(0,low,rest,scale))
 assert(rac.read(slot(90,[-.72,.32],rest,scale)),'left hand lift')
 assert.equal(rac.step(91,.1).side,-1)
 assert(!rac.read(slot(160,[-.72,.33],rest,scale)))
 rac.read(slot(500,[-.72,.33],rest,scale))
 assert(rac.read(slot(600,[.31,.17],rest,scale)),'cross-body swing')
 const two=y=>[[-.3,y],[.3,y]]
 ball.read(slot(0,...two(-.55),scale))
 assert(!ball.read(slot(90,...two(-.46),scale)))
 assert(ball.read(slot(175,...two(.15),scale)))
 const pose=ball.step(190,.09)
 assert(pose.both&&Math.abs(pose.x)<.01)
 for(let n=2;n<=10;n++)assert(!ball.read(slot(n*100,...two(.35),scale)))
 assert(!ball.read(slot(1100,low,rest,scale)))
 assert(!ball.read(slot(1700,...two(.5),scale)),'reacquisition must not score')
 assert.equal(ball.step(2500,.05),null)
}
console.log('Grip input: left/right, paired lift, scale, occlusion and hold OK')
