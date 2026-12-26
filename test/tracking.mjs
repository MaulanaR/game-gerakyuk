import {players,command} from '../public/body.js'
import assert from 'node:assert/strict'
const a={kind:'body',x:.29,y:.41,w:.15,h:.22}
const b={kind:'body',x:.74,y:.32,w:.08,h:.12}
const t=players(2)
t.read([b,a],0);t.calibrate()
let s=t.read([b,{...a,x:.45}],100)
assert.equal(s[0].input.lane,1)
s=t.read([{...a,x:.55},b],200)
assert.equal(s[0].p.h,a.h)
s=t.read([b],600)
assert.equal(s[0].input.lane,1)
assert.equal(s[0].input.jump,false)
s=t.read([b],1400)
assert.equal(s[0].input.lane,0)
s=t.read([b,{kind:'face',x:.29,y:.15,h:.1,w:.08}],1500)
assert.equal(s[0].input.jump,false)
assert.equal(t.read([a,b],1600)[0].input.jump,false)
s=t.read([a,{...b,y:.29}],1720)
assert.equal(s[1].input.jump,true)
assert.equal(t.read([a,{...b,y:.29}],1780)[1].input.jump,false)
assert.equal(command({...a,right:{x:.32,y:.1}}),'Kembali')
assert.equal(command({...b,left:{x:.68,y:.1}}),'Pilih')
console.log('Tracking, body scale, lost player, source switch and gestures OK')
const pair=players(2,1)
for(let now=0;now<=2000;now+=200){
 const slots=pair.read([a,now<1200?{...b,x:.61}:b],now)
 if(now===2000){
  assert.equal(slots[0].stable,1)
  assert(slots[1].stable<1)
 }
}
for(let now=2200;now<=3400;now+=200)s=pair.read([a,b],now)
assert(s.every(x=>x.stable===1))
pair.calibrate()
s=pair.read([a,b].map(p=>({...p,x:p.x+p.w*.3,y:p.y-p.h*.13})),3600)
assert.equal(s[0].input.jump,false)
assert.equal(s[1].input.jump,true)
assert.deepEqual(s.map(x=>x.input.lane),[0,1])
console.log('Separate settling periods and child motion thresholds OK')
