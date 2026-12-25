const {chromium}=require('playwright')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']})
 try{
 const p=await b.newPage({viewport:{width:1366,height:900}})
 p.on('pageerror',e=>console.log(e));p.on('console',e=>console.log(e.text().slice(0,200)))
 p.on('response',r=>{if(r.status()>=400)console.log(r.url())});await p.goto('http://127.0.0.1:4173');await p.evaluate(()=>document.fonts.ready)
 await p.screenshot({path:'desk.jpg'})
 await p.setViewportSize({width:390,height:844});await p.screenshot({path:'phone.jpg'})
 const click=s=>p.click(s,{timeout:3000})
 await click('#play');await click('#go');await p.waitForTimeout(2500)
 console.log(await p.locator('dialog').innerText())
 await click('#fallback,#keys');await click('#num button:last-child');await click('#go')
 await p.waitForTimeout(4200);await p.screenshot({path:'mobilegame.jpg'})
 await p.setViewportSize({width:1280,height:720});await p.waitForTimeout(1000);await p.screenshot({path:'game.jpg'})
 await click('#pause');await click('#change');await click('#num button:first-child');await click('#go')
 await p.waitForTimeout(5700);await p.screenshot({path:'solo.jpg'})
 }finally{await b.close()}
})()


