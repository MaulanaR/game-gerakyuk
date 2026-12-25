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

 await p.click('#cards button:nth-child(2)');await p.click('#num button:last-child');await p.click('#go')
 await p.click('#go:enabled')
 await p.waitForSelector('.pane:nth-child(2)')
 await p.waitForFunction(()=>document.querySelector('#count').textContent==='1')
 await p.waitForFunction(()=>document.querySelector('#count').textContent==='')
 await p.waitForTimeout(1640)
 await p.evaluate(()=>window.handX=555)
 await p.waitForTimeout(800)
 const scores=await p.locator('.hud').allTextContents()
 console.log(scores)
 if(!scores[0].includes('1/5')||!scores[1].includes('0/5'))throw Error('Incorrect player attribution')
 }finally{await b.close()}
})()
