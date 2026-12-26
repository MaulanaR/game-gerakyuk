const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
 const p=await browser.newPage({viewport:{width:740,height:570}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.route('**/body.webp',r=>r.fulfill({path:'test/body.webp',contentType:'image/webp'}))
 await p.addInitScript(()=>{
  window.opened=0
  navigator.mediaDevices.getUserMedia=async()=>{
   window.opened++
   const img=new Image();img.src='/body.webp';await img.decode()
   const el=document.createElement('canvas');el.width=640;el.height=480
   const c=el.getContext('2d')
   setInterval(()=>c.drawImage(img,0,0,640,480),60)
   return el.captureStream(15)
  }
 })
 await p.goto(process.env.GAME_URL||'http://127.0.0.1:4173')
 await p.click('.card:nth-child(3)')
 await p.click('#go')
 await p.waitForSelector('#go:enabled')
 await p.evaluate(()=>{
  const original=window.requestAnimationFrame.bind(window)
  window.requestAnimationFrame=cb=>{
   if(cb.name!=='tick')return original(cb)
   window.step=cb;return -1
  }
  document.getElementById('go').click()
 })
 await p.waitForFunction(()=>window.step!==undefined)
 const complete=level=>p.evaluate(async level=>{
  const {rules}=await import('./sports.js')
  const {period,turns}=rules('rope',level)
  const now=performance.now()
  for(let ms=0;ms<(turns*period+3.5)*1000;ms+=80){
   window.step(now+ms)
   const t=(ms/1000-3)/period
   if(t>=0&&t%1>.57&&t%1<.72)window.dispatchEvent(new KeyboardEvent('keydown',{key:'w'}))
   if(document.querySelector('dialog[open]'))break
  }
 },level)
 await complete(1)
 await p.waitForSelector('#auto')
 await p.waitForFunction(()=>document.querySelector('#stage').innerText==='Level 2',null,{timeout:8500})
 assert.equal(await p.evaluate(()=>window.opened),1)
 await complete(2)
 await p.waitForSelector('#auto')
 await p.evaluate(()=>document.dispatchEvent(new Event('menu-navigation')))
 await p.waitForTimeout(5500)
 assert.equal(await p.locator('#stage').textContent(),'Level 2')
 assert.match(await p.locator('#auto').innerText(),/dibatalkan/)
 assert.deepEqual(errors,[])
 console.log('Level 1 to 2 automatic without reopening camera. Navigation cancels next timer.')
 }finally{await browser.close()}
})()
