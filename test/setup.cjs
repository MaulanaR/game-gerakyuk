const {chromium}=require('playwright')
const assert=require('node:assert/strict')
require('node:fs').mkdirSync('dist',{recursive:true})
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage()
 await p.addInitScript(()=>navigator.mediaDevices.getUserMedia=()=>new Promise(()=>{}))
 await p.goto(process.env.GAME_URL||'http://127.0.0.1:4173')
 await p.click('#play');await p.click('#family');await p.click('#go')
 for(const [width,height] of [[1280,720],[844,390],[667,375],[390,844],[360,640],[568,320],[1920,1080]]){
  await p.setViewportSize({width,height})
  const stats=await p.evaluate(()=>{
   const d=document.querySelector('dialog'),v=document.querySelector('#cam').getBoundingClientRect()
   return [d.scrollWidth-d.clientWidth,d.scrollHeight-d.clientHeight,v.width,v.height,v.y,v.bottom]
  })
  console.log(width,stats.map(Math.round))
  await p.screenshot({path:'dist/setup'+width+'.jpg'})
  assert(stats[0]<2&&stats[1]<2&&stats[4]>=0&&stats[5]<=height)
 }
 }finally{await b.close()}
})()
