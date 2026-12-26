const {chromium}=require('playwright')
const assert=require('node:assert/strict')
require('node:fs').mkdirSync('dist',{recursive:true})
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage({isMobile:true,hasTouch:true,viewport:{width:390,height:844}})
 await p.addInitScript(()=>navigator.mediaDevices.getUserMedia=()=>new Promise(()=>{}))
 await p.goto(process.env.GAME_URL||'http://127.0.0.1:4173')
 await p.evaluate(()=>document.fonts.ready)
 const failures=[]
 for(const [width,height] of [[844,390],[915,412],[768,360],[667,375],[568,320],[812,310],[844,280],[640,280],[896,414]]){
  await p.setViewportSize({width,height})
  async function check(stage){
   await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
   const stats=await p.evaluate(()=>{
    const root=document.scrollingElement,d=document.querySelector('dialog[open]'),race=document.querySelector('#race:not([hidden])')
    const controls=[...document.querySelectorAll(d?'dialog button':race?'#race button,#race canvas,#race .feedback':'#cards button,#cards .info')]
    const outside=controls.filter(el=>{
     const r=el.getBoundingClientRect()
     return r.width&&(r.left< -1||r.right>visualViewport.width+1||r.top< -1||r.bottom>visualViewport.height+1)
    }).map(e=>e.id||e.className||e.innerText)
    return [innerWidth,innerHeight,root.scrollWidth,root.scrollHeight,d?d.scrollHeight-d.clientHeight:0,d?d.scrollWidth-d.clientWidth:0,...outside]
   })
   if(stats[0]!==width||stats[1]!==height||stats[2]>width+1||stats[3]>height+1||stats[4]>1||stats[5]>1||stats.length>6)failures.push({width,stage,stats})
   if([844,568].includes(width)&&height>=320)await p.screenshot({path:'dist/l'+width+stage+'.jpg',quality:90})
  }
  await check('home')
  await p.click('.card:nth-child(5)');await p.click('#family');await check('setup')
  await p.click('#control button:last-child');await p.click('#go')
  await p.waitForSelector('[data-world="glb"]')
  if(width===844&&height===390){
   await p.setViewportSize({width:390,height:844})
   await p.waitForTimeout(250)
   await p.setViewportSize({width,height})
   await p.waitForTimeout(250)
  }
  await check('race')
  await p.click('#pause');await check('pause');await p.click('#quit')
  await p.click('.card:nth-child(6)');await p.click('#go')
  await check('quiz');await p.click('#leave')
  await p.click('#tv');await check('tv')
  await p.click('.card:nth-child(2)');await p.click('#control button:first-child')
  await check('familyTV');await p.click('#go');await check('camera')
  await p.click('#close');await p.click('#close');await p.click('#off')
 }
 console.log(JSON.stringify(failures))
 assert.equal(failures.length,0)
 }finally{await b.close()}
})()
