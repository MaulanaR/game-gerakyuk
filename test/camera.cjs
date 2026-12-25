const {chromium}=require('playwright')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage({viewport:{width:1280,height:720}})
 p.on('pageerror',console.error);p.on('console',e=>console.log(e.text().slice(0,180)))
 await p.route('**/faces.png',route=>route.fulfill({path:'test/faces.png'}))
 await p.addInitScript(()=>{
 navigator.mediaDevices.getUserMedia=async()=>{
 const img=new Image();img.src='/faces.png';await img.decode()
 const el=document.createElement('canvas');el.width=640;el.height=480
 const c=el.getContext('2d')
 setInterval(()=>{c.fillStyle='#888';c.fillRect(0,0,640,480);c.drawImage(img,window.dx||0,window.dy||0,640,480)},50)
 return el.captureStream(20)
 }
 })
 await p.goto('http://127.0.0.1:4173')
 p.setDefaultTimeout(6000)
 await p.click('#play');await p.click('#num button:last-child');await p.click('#go')
 await p.waitForTimeout(1800)
 console.log(await p.locator('dialog').innerText())
 await p.click('#go');await p.waitForTimeout(5500)
 await p.evaluate(()=>{window.dx=64;window.dy=-58});await p.waitForTimeout(350)
 await p.screenshot({path:'test/lean.jpg'})
 await p.click('#pause');await p.click('#quit')
 }finally{await b.close()}
})()

