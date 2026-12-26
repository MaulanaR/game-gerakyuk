const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const fs=require('node:fs')
fs.mkdirSync('dist',{recursive:true})
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
 const p=await browser.newPage({viewport:{width:1000,height:620}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(['warning','error'].includes(m.type()))console.log(m.text().slice(0,140))})
 await p.goto(process.env.GAME_URL||'http://127.0.0.1:4173')
 await p.evaluate(()=>{
  const raf=window.requestAnimationFrame
  window.requestAnimationFrame=f=>{if(f.name==='tick'){window.step=f;return -1}return raf(f)}
 })
 for(const [id,name,dual,w,h] of [[1,'runner',false,1000,620],[5,'drive',false,1000,620],[1,'pair',true,844,390],[5,'tall',true,390,844],[1,'narrow',false,360,740]]){
  await p.setViewportSize({width:w,height:h})
  await p.click('.card:nth-child('+id+')')
  await p.click(dual?'#family':'#num button:first-child')
  await p.click('#control button:last-child')
  await p.click('.levels button:nth-child(6)')
  await p.click('#go')
  await p.waitForSelector('canvas[data-world="glb"]')
  assert.equal(await p.locator('canvas[data-world="glb"]').count(),dual?2:1)
  await p.evaluate(()=>{
   window.now=performance.now()
   for(let k=0;k<135;k++)step(now+=40)
  })
  await p.screenshot({path:'dist/'+name+'.jpg',quality:90})
  await p.evaluate(()=>{
   window.dispatchEvent(new KeyboardEvent('keydown',{key:'w'}))
   for(let k=0;k<10;k++)step(now+=40)
  })
  if(!dual)await p.screenshot({path:'dist/'+name+'-action.jpg',quality:90})
  await p.click('#pause');await p.click('#resume')
  await p.click('#leave')
  console.log(name,'OK')
 }
 await p.addInitScript(()=>{
  const original=HTMLCanvasElement.prototype.getContext
  HTMLCanvasElement.prototype.getContext=function(name,...args){
   return name==='webgl'?null:original.call(this,name,...args)
  }
 })
 await p.reload()
 await p.click('#play');await p.click('#control button:last-child');await p.click('#go')
 await p.waitForFunction(()=>document.querySelector('.pane canvas')?.width>300)
 assert.equal(await p.locator('canvas[data-world="glb"]').count(),0)
 await p.keyboard.press('ArrowRight')
 await p.click('#pause');await p.click('#resume')
 console.log('WebGL unavailable fallback OK')
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
