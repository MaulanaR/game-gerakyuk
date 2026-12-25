const {chromium}=require('playwright')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage({viewport:{width:1280,height:720}})
 p.on('pageerror',console.error);p.on('console',e=>console.log(e.text().slice(0,180)))
 await p.route('**/faces.png',route=>route.fulfill({path:'test/faces.png'}))
 await p.route('**/hand.png',r=>r.fulfill({path:'test/hand.png'}))
 await p.addInitScript(()=>{
 navigator.mediaDevices.getUserMedia=async()=>{
 const hand=new Image();hand.src='/hand.png';await hand.decode()
 const img=new Image();img.src='/faces.png';await img.decode()
 const el=document.createElement('canvas');el.width=640;el.height=480
 const c=el.getContext('2d')
 setInterval(()=>{c.fillStyle='#888';c.fillRect(0,0,640,480);c.drawImage(img,window.dx||0,window.dy||0,640,480);if(window.handX)c.drawImage(hand,window.handX-90,150,180,180)},50)
 return el.captureStream(20)
 }
 })
 await p.goto(process.env.GAME_URL||'http://127.0.0.1:4173')
 p.setDefaultTimeout(16000)
 await p.click('#tv')
 const move=async x=>p.evaluate(v=>window.handX=v,x)
 await p.waitForFunction(()=>document.querySelector('#gesture').textContent.includes('Angkat'))
 await move(100);await p.waitForSelector('#help.highlight')
 await move(530);await p.waitForSelector('#play.highlight')
 await move(320);await p.waitForSelector('dialog[open]')
 await move(0);await p.waitForTimeout(600)
 await p.screenshot({path:'test/tv.jpg'})
 console.log('TV left/right/select OK')
 await move(100);await p.waitForSelector('#num button:last-child.highlight')
 await move(320);await p.waitForSelector('#num button:last-child.chosen')
 await move(0);await p.waitForTimeout(600)
 await move(320);await p.waitForSelector('#preview')
 await move(0)
 await p.waitForTimeout(1800)
 console.log(await p.locator('dialog').innerText())
 await p.waitForSelector('#go.highlight');await move(320)
 await p.waitForSelector('#go:disabled');await move(0)
 await p.waitForSelector('.pane:nth-child(2)');await p.waitForTimeout(3300)
 await p.evaluate(()=>{window.dx=64;window.dy=-58});await p.waitForTimeout(350)
 await p.screenshot({path:'test/lean.jpg'})
 await p.evaluate(()=>{window.dx=0;window.dy=98})
 await p.waitForSelector('#resume');await p.evaluate(()=>window.dy=0)
 await p.waitForTimeout(500);await move(320);await p.waitForSelector('dialog',{state:'hidden'})
 console.log('TV two players, calibration, pause and resume OK')
 }finally{await b.close()}
})()





