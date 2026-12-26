const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
 const p=await browser.newPage({viewport:{width:1280,height:720}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='warning'&&!m.text().includes('landmark'))console.log(m.text().slice(0,160))})
 for(const fixture of ['body','poses'])await p.route('**/'+fixture+'.webp',r=>r.fulfill({path:'test/'+fixture+'.webp',contentType:'image/webp'}))
 await p.addInitScript(()=>{
 window.mode='blocked';window.opened=0
 navigator.mediaDevices.getUserMedia=async()=>{
 window.opened++
 const [body,poses]=await Promise.all(['body','poses'].map(async name=>{const im=new Image();im.src='/'+name+'.webp';await im.decode();return im}))
 const el=document.createElement('canvas');el.width=640;el.height=480
 const c=el.getContext('2d')
 setInterval(()=>{
 const m=window.mode
 c.fillStyle='#ccc';c.fillRect(0,0,640,480)
 const i=['back','choose','right','left'].indexOf(m)
 if(i>=0){
 c.save()
 if(i===3){c.translate(640,0);c.scale(-1,1)}
 c.drawImage(poses,Math.min(i,2)*480,0,480,480,80,0,480,480)
 c.restore()
 }else if(m!=='none'){
 c.drawImage(body,0,0,640,480)
 if(m==='blocked'||m==='one'){c.fillRect(0,0,320,128);c.fillRect(320,0,320,146)}
 if(m==='one')c.fillRect(320,0,320,480)
 }
 },40)
 return el.captureStream(20)
 }
 })
 await p.goto(process.env.GAME_URL||'http://127.0.0.1:4173')
 p.setDefaultTimeout(17000)
 const mode=m=>p.evaluate(m=>window.mode=m,m)
 const wait=s=>p.waitForSelector(s)
 const rest=async()=>{await mode('blocked');await p.waitForTimeout(850)}
 try{
 await p.click('#tv')
 await wait('.card.highlight')
 await rest()
 await mode('right');await wait('.card:nth-child(2).highlight')
 await rest()
 await mode('left');await wait('.card:first-child.highlight')
 await rest()
 await mode('choose');await wait('#num')
 await rest()
 console.log('Body left, right and select OK')
 await p.click('#num button:last-child');await p.click('#go')
 await wait('#go:enabled')
 await p.screenshot({path:'test/calibration.jpg'})
 await p.click('#go');await wait('.pane:nth-child(2)')
 await mode('one');await p.waitForTimeout(2900)
 assert.equal(await p.locator('dialog').isVisible(),false)
 await mode('none');await p.waitForTimeout(2300)
 assert.equal(await p.locator('dialog').isVisible(),false)
 await rest()
 console.log('Two obscured faces calibrated. No pause after loss of either or both.')
 await mode('back');await wait('#resume')
 await rest();await mode('back');await wait('.card.highlight')
 await rest();await mode('right');await wait('.card:nth-child(2).highlight')
 await rest();await mode('choose');await wait('#num')
 assert.equal(await p.locator('dialog h2').innerText(),'Badminton')
 assert.equal(await p.evaluate(()=>window.opened),1)
 console.log('Pause, exit, switch game without clicks OK')
 assert.deepEqual(errors,[])
 }catch(e){
 console.log(await p.locator('#gesture').innerText(),await p.locator('.highlight').allTextContents(),errors)
 await p.screenshot({path:'test/debug.jpg'});throw e
 }
 }finally{await browser.close()}
})()
