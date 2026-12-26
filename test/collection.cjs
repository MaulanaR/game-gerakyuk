const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
 const p=await browser.newPage({viewport:{width:1120,height:760}})
 const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+r.url())})
 await p.goto(process.env.GAME_URL||'http://127.0.0.1:4173')
 await p.waitForSelector('.card:nth-child(8)')
 await p.evaluate(()=>document.fonts.ready)
 await p.screenshot({path:'test/catalog.jpg',fullPage:true})
 await p.click('#sound')
 await p.click('#mute');assert.equal(await p.evaluate(()=>localStorage.gerakSound),'off')
 await p.click('#mute');await p.click('#done')
 await p.evaluate(()=>{
  const raf=window.requestAnimationFrame.bind(window)
  window.requestAnimationFrame=f=>{if(f.name==='tick'){window.advance=f;return -1}return raf(f)}
  window.run=ms=>{const start=window.now||performance.now();for(let i=0;i<ms;i+=40)window.advance(start+i);window.now=start+ms}
 })
 for(const i of [3,5,6,7,8,1,2,4]){
  if(i===7)await p.setViewportSize({width:390,height:780})
  if(i===8)await p.setViewportSize({width:1180,height:710})
  await p.click('.card:nth-child('+i+')')
  await p.click('#control button:last-child')
  await p.click(i===7?'#num button:last-child':'#num button:first-child')
  await p.click('#go')
  await p.evaluate(()=>{window.now=0;window.run(4410)})
  await p.screenshot({path:'test/check'+i+'.jpg'})
  if(i===3){
   await p.evaluate(()=>window.run(730))
   await p.screenshot({path:'test/fell.jpg'})
   await p.evaluate(()=>window.run(560))
   await p.screenshot({path:'test/up.jpg'})
  }
  if(i===5){await p.keyboard.press('ArrowUp');await p.evaluate(()=>run(250));assert.match(await p.locator('.hud').innerText(),/Turbo [1-4]/)}
  if(i>5){await p.click('.answers button:first-child');if(i===7)await p.click('.pane:last-child .answers button:nth-child(2)');await p.evaluate(()=>run(80));assert.equal(await p.locator('.correct').count(),i===7?2:1)}
  await p.click('#pause');await p.click('#quit')
 }
 assert.deepEqual(errors,[])
 console.log('8 games, audio controls, turbo and quiz answers OK')
 }finally{await browser.close()}
})()
