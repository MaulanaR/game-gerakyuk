const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
 const p=await browser.newPage({viewport:{width:1280,height:780}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 const url=process.env.GAME_URL||'http://127.0.0.1:4173'
 await p.goto(url)
 await p.waitForSelector('#cards button:nth-child(4)',{timeout:8000})
 await p.evaluate(()=>document.fonts.ready)
 await p.screenshot({path:'test/home.jpg',fullPage:true})
 for(let i=2;i<=4;i++){
  await p.click('#cards button:nth-child('+i+')')
  await p.click('#control button:last-child')
  await p.click('#go')
  await p.waitForTimeout(4120)
  await p.screenshot({path:'test/sport'+i+'.jpg'})
  await p.click('#pause');await p.click('#quit')
 }
 await p.setViewportSize({width:360,height:720})
 await p.click('#cards button:nth-child(2)');await p.click('#num button:last-child');await p.click('#go')
 await p.waitForTimeout(3400);await p.screenshot({path:'test/small.jpg'})
 await p.click('#pause');await p.click('#quit')
 assert.deepEqual(errors,[])
 const scores=await p.evaluate(async()=>{
 const {sports,target,rules}=await import(new URL('sports.js',document.querySelector('script[type=module]').src))
 let frame
 window.requestAnimationFrame=cb=>{frame=cb;return 1}
 document.querySelector('#race').hidden=false
 document.querySelector('#race').style.cssText='width:180px;height:180px'
 const results=[]
 for(const kind of ['badminton','rope','basket'])for(let lvl=1;lvl<=20;lvl++){
  let done=false
  const {period,turns}=rules(kind,lvl)
  const game=sports(kind,lvl,2,()=>{},ps=>{done=true;results.push(ps[0].coins===turns&&ps[1].coins===0)})
  const start=performance.now()
  for(let ms=0;!done&&ms<70000;ms+=95){
   frame(start+ms)
   const t=(ms/1000-3)/period
   if(t<0)continue
   const i=Math.floor(t)
   game.move(0,target(kind,lvl,i),true)
   if(t-i>.58)game.move(0,0)
  }
 }
 return results
 })
 assert.deepEqual(scores,Array(60).fill(true))
 console.log('60/60 courts passed. P1 perfect, P2 zero.')
 }finally{await browser.close()}
})()
